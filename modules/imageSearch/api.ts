import { isAxiosError } from 'axios';

import type { AssistantErrorKind, AssistantProduct } from '@/modules/assistant/types';

import { getClientLocale } from '@/utils/api/getClientLocale';
import { api } from '@/utils/api/instance';
import { ASSISTANT_MOCK } from '@/modules/assistant/config';
import { kindOfCode } from '@/modules/assistant/api';

/**
 * Search by a photo (BLD-587): `POST /assistant/image-search/`, multipart: `image`, `ui_language`
 * (`ru` / `uz-latn`), `channel` (`web` / `telegram`), `source` (`search` | `chat`), `conversation_id`
 * (with `source=chat`), `note`, `limit`. The answer is `{ request_id, status: ok | no_match |
 * not_product | low_quality, recognized: { title, confidence, … } | null, products: [{ …card,
 * match }], reply, suggestions, handoff, conversation_id, message_id }`; the errors come with an
 * `error_code`: 48 not a photo / too small, 49 too big, 50 a format that is not allowed, 51 the
 * photo limit of the day, 52 the AI did not answer in time (and the chat's 41-44).
 */
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export const MAX_NOTE_LENGTH = 200;
/** the list of the search button shows up to 12 cards, the answer in the chat up to 5 */
export const LIST_LIMIT = 12;
export const CHAT_LIMIT = 5;

export type ImageMatch = 'exact' | 'similar';

/** Why there are no products, or `found` (`ok` of the server). The other three are its own statuses. */
export type ImageSearchStatus = 'found' | 'low_quality' | 'no_match' | 'not_product';

/**
 * Errors told as the text of an answer, not as a notice with "try again": the photo itself (the
 * server's 48 / 49 / 50, and the same checks in the browser) and the photo limit of the day (51).
 */
export type ImageFileError =
  | 'image_limit'
  | 'image_too_large'
  | 'invalid_image'
  | 'unsupported_type';

export type ImageSearchErrorKind = AssistantErrorKind | 'timeout' | ImageFileError;

export class ImageSearchError extends Error {
  kind: ImageSearchErrorKind;

  constructor(kind: ImageSearchErrorKind) {
    super(kind);
    this.kind = kind;
  }
}

export type ImageSearchProduct = AssistantProduct & { match: ImageMatch };

export interface ImageSearchResult {
  requestId?: string;
  status: ImageSearchStatus;
  /** what the server saw on the photo (the name of the product) */
  recognized?: string;
  /** `low`: "not sure, check it" */
  lowConfidence: boolean;
  products: ImageSearchProduct[];
  reply: string;
  suggestions: string[];
  handoff: boolean;
  /** with `source=chat`: the chat and the answer message it was written into */
  conversationId?: number;
  messageId?: number;
}

interface ImageSearchBody {
  request_id?: string;
  status?: string;
  recognized?: { title?: string; confidence?: string } | null;
  products?: (AssistantProduct & { match?: string })[];
  reply?: string;
  suggestions?: string[];
  handoff?: boolean;
  conversation_id?: number | null;
  message_id?: number | null;
}

/** The formats the server takes (it reads the bytes, not the name); GIF, BMP, TIFF, AVIF are 415. */
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'];

/** The checks that do not need the server: a photo over 10 MB or of another format is not sent. */
export const checkImageFile = (file: File): ImageFileError | null => {
  // a phone may give no type for a HEIC photo: the server decides then
  if (file.type && !ALLOWED_TYPES.includes(file.type.toLowerCase())) return 'unsupported_type';
  if (file.size > MAX_IMAGE_BYTES) return 'image_too_large';
  if (file.size === 0) return 'invalid_image';
  return null;
};

const isTelegramMiniApp = () => {
  try {
    return (
      window.location.hash.includes('tgWebApp') ||
      window.sessionStorage.getItem('tapps/launchParams') !== null
    );
  } catch {
    return false;
  }
};

const KNOWN_STATUSES: ImageSearchStatus[] = ['low_quality', 'no_match', 'not_product'];

export const toImageSearchResult = (raw: ImageSearchBody): ImageSearchResult => {
  const products = (raw.products ?? []).map((product) => ({
    ...product,
    match: product.match === 'exact' ? ('exact' as const) : ('similar' as const)
  }));
  const named = raw.status as ImageSearchStatus | undefined;
  // `ok` is a success; with no products it is `no_match`
  const status: ImageSearchStatus = KNOWN_STATUSES.includes(named as ImageSearchStatus)
    ? (named as ImageSearchStatus)
    : products.length
      ? 'found'
      : 'no_match';

  return {
    requestId: raw.request_id,
    status,
    recognized: raw.recognized?.title || undefined,
    // `confidence: low`: "not sure, check it"
    lowConfidence: raw.recognized?.confidence === 'low',
    products,
    reply: raw.reply ?? '',
    suggestions: raw.suggestions ?? [],
    handoff: !!raw.handoff || status === 'no_match',
    conversationId: raw.conversation_id ?? undefined,
    messageId: raw.message_id ?? undefined
  };
};

/** The screen of an error follows its `error_code` (48-52 are of this endpoint, the rest of the chat's). */
const toImageSearchError = (error: unknown): ImageSearchError => {
  if (error instanceof ImageSearchError) return error;

  if (isAxiosError(error)) {
    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      return new ImageSearchError('timeout');
    }
    // no answer at all (a 502 / 504 of the proxy has no CORS headers) is "no internet" only when
    // the browser says it is offline
    if (!error.response) return new ImageSearchError(navigator.onLine ? 'generic' : 'offline');

    const { status, data } = error.response as { status: number; data?: { error_code?: number } };
    const code = data?.error_code;
    if (code === 48) return new ImageSearchError('invalid_image');
    if (code === 49 || status === 413) return new ImageSearchError('image_too_large');
    if (code === 50 || status === 415) return new ImageSearchError('unsupported_type');
    if (code === 51) return new ImageSearchError('image_limit');
    if (code === 52 || status === 504) return new ImageSearchError('timeout');
    // a bad request that is not one of the chat's (5): the photo was not accepted
    if (status === 400 && code !== 5) return new ImageSearchError('invalid_image');
    return new ImageSearchError(kindOfCode(code, status));
  }

  return new ImageSearchError('generic');
};

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * The made-up answers (`NEXT_PUBLIC_ASSISTANT_MOCK=1`): write `/no_match`, `/not_product`,
 * `/low_quality`, `/low`, `/photolimit`, `/limit`, `/rate`, `/timeout`, `/error` in the note.
 */
const mockImageSearch = async (note: string, limit: number): Promise<ImageSearchResult> => {
  await wait(1200);
  const text = note.toLowerCase();

  if (text.includes('/error')) throw new ImageSearchError('generic');
  if (text.includes('/photolimit')) throw new ImageSearchError('image_limit');
  if (text.includes('/limit')) throw new ImageSearchError('limit');
  if (text.includes('/rate')) throw new ImageSearchError('rate');
  if (text.includes('/timeout')) throw new ImageSearchError('timeout');
  if (text.includes('/no_match')) {
    return toImageSearchResult({
      status: 'no_match',
      recognized: { title: 'Перфоратор SDS-plus', confidence: 'high' },
      products: []
    });
  }
  if (text.includes('/not_product')) return toImageSearchResult({ status: 'not_product' });
  if (text.includes('/low_quality')) return toImageSearchResult({ status: 'low_quality' });

  const card = (id: number, name: string, price: number, match: ImageMatch) => ({
    id,
    name,
    price,
    unit: 'pcs' as ProductUnit,
    discount_price: null,
    images: [],
    slug: undefined,
    stock_status: 'check' as const,
    match
  });

  return toImageSearchResult({
    status: 'ok',
    recognized: {
      title: 'Gazoblok D500 600×300×200',
      confidence: text.includes('/low') ? 'low' : 'high'
    },
    reply: 'Rasmdagi tovarga mos variantlar:',
    products: [
      card(9101, 'Gazoblok D500, 600×300×200 mm', 14900, 'exact'),
      card(9102, 'Gazoblok D600, 600×300×200 mm', 16200, 'similar'),
      card(9103, 'Penoblok D600, 600×300×200 mm', 15500, 'similar')
    ].slice(0, limit)
  });
};

export interface ImageSearchRequest {
  image: File;
  /** the customer's comment on the photo, up to 200 characters */
  note?: string;
  /**
   * `chat`: the photo is attached to the chat, the answer is written into it (with the id of the
   * chat, if there is one; the server opens a new one otherwise). `search`: the camera button of
   * the search, nothing is written into a chat.
   */
  source?: 'chat' | 'search';
  conversationId?: number;
  limit: number;
  signal?: AbortSignal;
}

export const searchByImage = async ({
  image,
  note = '',
  source = 'search',
  conversationId,
  limit,
  signal
}: ImageSearchRequest): Promise<ImageSearchResult> => {
  const fileError = checkImageFile(image);
  if (fileError) throw new ImageSearchError(fileError);

  if (ASSISTANT_MOCK) return mockImageSearch(note, limit);

  if (typeof navigator !== 'undefined' && !navigator.onLine) throw new ImageSearchError('offline');

  const form = new FormData();
  form.append('image', image);
  // the site is in Latin Uzbek (`uz-cyrl` is not offered)
  form.append('ui_language', getClientLocale() === 'uz' ? 'uz-latn' : 'ru');
  form.append('channel', isTelegramMiniApp() ? 'telegram' : 'web');
  form.append('source', source);
  form.append('limit', String(limit));
  if (source === 'chat' && conversationId) form.append('conversation_id', String(conversationId));
  if (note.trim()) form.append('note', note.trim().slice(0, MAX_NOTE_LENGTH));

  try {
    const { data } = await api.post<{ result?: ImageSearchBody } & ImageSearchBody>(
      '/assistant/image-search/',
      form,
      // the server waits up to 30 s for the AI (then 52): the request waits a little longer
      { signal, timeout: 40_000 }
    );
    return toImageSearchResult(data.result ?? data);
  } catch (error) {
    throw toImageSearchError(error);
  }
};
