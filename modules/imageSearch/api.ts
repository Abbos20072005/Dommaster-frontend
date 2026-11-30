import { isAxiosError } from 'axios';

import type { AssistantErrorKind, AssistantProduct } from '@/modules/assistant/types';

import { getClientLocale } from '@/utils/api/getClientLocale';
import { api } from '@/utils/api/instance';
import { ASSISTANT_MOCK } from '@/modules/assistant/config';
import { kindOfCode } from '@/modules/assistant/api';

/**
 * Search by a photo (BLD-587): `POST /assistant/image-search/` (multipart: `image`, `ui_language`,
 * `channel`, `session_id`, `note`, `limit`). The contract is in BLD-581 and BLD-585; the answer is
 * `{ request_id, status, recognized, products: [{ id, match, … }], reply, suggestions, handoff }`.
 */
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export const MAX_NOTE_LENGTH = 200;
/** the list of the search button shows up to 12 cards, the answer in the chat up to 5 */
export const LIST_LIMIT = 12;
export const CHAT_LIMIT = 5;

export type ImageMatch = 'exact' | 'similar';

/** Why there are no products, or `found`. The other three come from the server's own statuses. */
export type ImageSearchStatus = 'found' | 'low_quality' | 'no_match' | 'not_product';

/** Errors of the photo itself (the server's 400 / 413 / 415 and the same checks in the browser). */
export type ImageFileError = 'image_too_large' | 'invalid_image' | 'unsupported_type';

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
}

interface ImageSearchBody {
  request_id?: string;
  status?: string;
  recognized?: string | { name?: string; title?: string } | null;
  confidence?: string;
  products?: (AssistantProduct & { match?: string })[];
  reply?: string;
  suggestions?: string[];
  handoff?: boolean;
}

/** The checks that do not need the server: a photo over 10 MB is not sent (BLD-587). */
export const checkImageFile = (file: File): ImageFileError | null => {
  if (file.type && !file.type.startsWith('image/')) return 'unsupported_type';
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
  // a status that is not one of the three failures is a success; with no products it is `no_match`
  const status: ImageSearchStatus = KNOWN_STATUSES.includes(named as ImageSearchStatus)
    ? (named as ImageSearchStatus)
    : products.length
      ? 'found'
      : 'no_match';
  const recognized =
    typeof raw.recognized === 'string'
      ? raw.recognized
      : (raw.recognized?.name ?? raw.recognized?.title);

  return {
    requestId: raw.request_id,
    status,
    recognized: recognized || undefined,
    lowConfidence: raw.confidence === 'low',
    products,
    reply: raw.reply ?? '',
    suggestions: raw.suggestions ?? [],
    handoff: !!raw.handoff || status === 'no_match'
  };
};

const toImageSearchError = (error: unknown): ImageSearchError => {
  if (error instanceof ImageSearchError) return error;

  if (isAxiosError(error)) {
    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      return new ImageSearchError('timeout');
    }
    if (!error.response) return new ImageSearchError('offline');

    const { status, data } = error.response as {
      status: number;
      data?: { error_code?: number; code?: string; error?: string };
    };
    const code = data?.code ?? data?.error;
    if (status === 413 || code === 'image_too_large') return new ImageSearchError('image_too_large');
    if (status === 415 || code === 'unsupported_type') return new ImageSearchError('unsupported_type');
    if (status === 400) return new ImageSearchError('invalid_image');
    if (status === 504) return new ImageSearchError('timeout');
    return new ImageSearchError(kindOfCode(data?.error_code, status));
  }

  return new ImageSearchError('generic');
};

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** The made-up answers (`NEXT_PUBLIC_ASSISTANT_MOCK=1`): write `/no_match`, `/not_product`, `/low_quality`, `/low`, `/limit`, `/error` in the note. */
const mockImageSearch = async (note: string, limit: number): Promise<ImageSearchResult> => {
  await wait(1200);
  const text = note.toLowerCase();

  if (text.includes('/error')) throw new ImageSearchError('generic');
  if (text.includes('/limit')) throw new ImageSearchError('limit');
  if (text.includes('/rate')) throw new ImageSearchError('rate');
  if (text.includes('/timeout')) throw new ImageSearchError('timeout');
  if (text.includes('/no_match')) {
    return toImageSearchResult({ status: 'no_match', recognized: 'Перфоратор SDS-plus', products: [] });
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
    status: 'found',
    recognized: 'Gazoblok D500 600×300×200',
    confidence: text.includes('/low') ? 'low' : 'high',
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
  /** the id of the chat, when the answer goes into the chat */
  sessionId?: number;
  limit: number;
  signal?: AbortSignal;
}

export const searchByImage = async ({
  image,
  note = '',
  sessionId,
  limit,
  signal
}: ImageSearchRequest): Promise<ImageSearchResult> => {
  const fileError = checkImageFile(image);
  if (fileError) throw new ImageSearchError(fileError);

  if (ASSISTANT_MOCK) return mockImageSearch(note, limit);

  if (typeof navigator !== 'undefined' && !navigator.onLine) throw new ImageSearchError('offline');

  const form = new FormData();
  form.append('image', image);
  form.append('ui_language', getClientLocale());
  form.append('channel', isTelegramMiniApp() ? 'telegram' : 'site');
  form.append('limit', String(limit));
  if (sessionId) form.append('session_id', String(sessionId));
  if (note.trim()) form.append('note', note.trim().slice(0, MAX_NOTE_LENGTH));

  try {
    const { data } = await api.post<{ result?: ImageSearchBody } & ImageSearchBody>(
      '/assistant/image-search/',
      form,
      { signal, timeout: 45_000 }
    );
    return toImageSearchResult(data.result ?? data);
  } catch (error) {
    throw toImageSearchError(error);
  }
};
