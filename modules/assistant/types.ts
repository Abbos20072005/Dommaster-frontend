/** What the server says about the stock of a product: the card shows its badge (never the number). */
export type StockStatus = 'check' | 'in_stock' | 'low' | 'out_of_stock';

/** What the assistant puts in an answer: a product, as the card shows it. */
export type AssistantProduct = Pick<
  Product,
  'discount_price' | 'id' | 'images' | 'name' | 'price' | 'slug' | 'unit'
> & {
  /** `check`: the number from 1C is not reliable, the badge says "check the stock" */
  stock_status?: StockStatus;
  /** the search by a photo: `exact` = the very product, `similar` = alike (BLD-587) */
  match?: 'exact' | 'similar';
};

/** The page of the site an answer about the terms rests on (delivery, payment, returns). */
export interface AssistantSource {
  title: string;
  href: string;
}

export interface AssistantMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  /** ISO time */
  time: string;
  /** the user's message that did not get an answer */
  failed?: boolean;
  /** a card number or an SMS code was found in the user's message and hidden */
  masked?: boolean;
  products?: AssistantProduct[];
  /** quick answers under the message */
  suggestions?: string[];
  /** the pages of the terms the answer rests on ("Source: Payment methods") */
  sources?: AssistantSource[];
  /** a human is needed (the order, payment, a complaint…): the operator card is shown */
  handoff?: boolean;
  /** nothing matched the question: "ask differently", "open the catalog" and the operator link */
  notFound?: boolean;
  /** more products matched than the answer shows: a link to all of them in the catalog */
  hasMore?: boolean;
  /** the question this answer is for (the link to all products searches for it) */
  query?: string;
  /** the customer's mark of the answer (optional) */
  rating?: 'down' | 'up';
  /** why the customer marked the answer as bad (one of the reason chips) */
  reason?: string;
  /** the answer is still coming in, piece by piece */
  streaming?: boolean;
  /** the customer's photo (an address of this browser only: it is not saved with the chat) */
  image?: string;
  /** a photo was sent with this message (kept with the chat, the photo itself is not) */
  hadImage?: boolean;
  /** the answer to a photo: the text of an empty reply is the hint of its status (BLD-587) */
  imageStatus?:
    | 'found'
    | 'image_limit'
    | 'image_too_large'
    | 'invalid_image'
    | 'low_quality'
    | 'no_match'
    | 'not_product'
    | 'unsupported_type';
  /** what the server saw on the photo */
  recognized?: string;
  /** "not sure, check it" */
  lowConfidence?: boolean;
}

export interface AssistantReply {
  conversationId?: number;
  messageId?: number;
  /** the customer's question as the server saved it (a card or a phone is hidden) */
  questionText?: string;
  /** the server hid a card number or a phone in the question */
  piiMasked: boolean;
  text: string;
  products: AssistantProduct[];
  handoff: boolean;
  suggestions?: string[];
  sources?: AssistantSource[];
  notFound?: boolean;
  hasMore?: boolean;
}

/** Why a question got no answer: it decides which notice the panel shows. */
export type AssistantErrorKind = 'disabled' | 'generic' | 'limit' | 'offline' | 'rate';

export class AssistantError extends Error {
  kind: AssistantErrorKind;

  constructor(kind: AssistantErrorKind) {
    super(kind);
    this.kind = kind;
  }
}

/** The contacts of the operator (`/base/info/`) for the contact window. */
export interface OperatorInfo {
  phone: string;
  phoneHref: string;
  telegram?: string;
  /** a chat only: `telegram_support` of the server, never the channel of the site (BLD-619) */
  telegramChat?: string;
  hours?: string;
}
