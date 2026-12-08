'use client';

import React from 'react';

import { useOperatorInfo } from '@/modules/assistant/info';

type Props = Omit<React.ComponentProps<'a'>, 'href'> & {
  /** set where `contact_click` is wanted (see `components/Analytics`) */
  location?: 'footer' | 'floating';
};

/**
 * A link to the Telegram chat of the company, never the channel (BLD-632). The address is the one
 * of `useOperatorInfo`, as in the header: `telegram_support` of `/base/info/` or the phone chat.
 */
export const TelegramLink = ({ location, ...props }: Props) => (
  <a
    {...props}
    data-contact={location && 'telegram'}
    data-contact-location={location}
    href={useOperatorInfo().telegramChat}
    rel='noopener noreferrer'
    target='_blank'
  />
);
