'use client';

import React from 'react';

import { Link } from '@/i18n/navigation';
import { trackEvent } from '@/lib/analytics';
import { useOperatorInfo } from '@/modules/assistant/info';
import { CONTACT_TELEGRAM_CHAT } from '@/utils/constants/contacts';

type Props = Omit<React.ComponentProps<'a'>, 'onClick'> & {
  /** the event sent to the analytics when the link is pressed */
  event: string;
  eventParams?: Record<string, unknown>;
};

/** A link that tells the analytics it was pressed (the buttons of the service pages). */
export const TrackedLink = ({ event, eventParams, href = '', ...props }: Props) => {
  const onClick = () => trackEvent(event, eventParams);
  // the Telegram button of a service page follows the chat of the header (BLD-632)
  const { telegramChat } = useOperatorInfo();
  const address = href === CONTACT_TELEGRAM_CHAT ? telegramChat : href;
  // an address of the site keeps the language (`/uz/...`); tel:, mailto: and other sites stay as they are
  return href.startsWith('/') ? (
    <Link {...props} href={href} onClick={onClick} />
  ) : (
    <a {...props} href={address} onClick={onClick} />
  );
};
