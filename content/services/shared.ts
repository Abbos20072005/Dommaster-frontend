import type { TrustBlock } from '@/content/trust/types';

import {
  CONTACT_PHONE,
  CONTACT_PHONE_HREF,
  CONTACT_TELEGRAM_CHAT
} from '@/utils/constants/contacts';

type Cta = Extract<TrustBlock, { type: 'cta' }>['buttons'];

/**
 * The buttons of the contact block of the service pages: the phone, the Telegram chat and one
 * more link. `event` tells the analytics which page the click came from.
 */
export const contactButtons = (
  event: string,
  labels: { call: string; write: string },
  extra?: { text: string; href: string }
): Cta => [
  {
    text: `${labels.call}: ${CONTACT_PHONE}`,
    href: CONTACT_PHONE_HREF,
    event,
    variant: 'primary'
  },
  { text: labels.write, href: CONTACT_TELEGRAM_CHAT, event, variant: 'outline' },
  ...(extra ? [{ ...extra, variant: 'outline' as const }] : [])
];
