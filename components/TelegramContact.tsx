'use client';

import { useTranslations } from 'next-intl';
import React from 'react';

import {
  HEADER_FOCUS,
  HeaderTooltip
} from '@/components/layout/AppHeader/components/HeaderTooltip';
import { cn } from '@/lib/utils';
import { useOperatorInfo } from '@/modules/assistant/info';

/** the blue of Telegram is the colour of its logo only */
const TelegramLogo = ({ className }: { className: string }) => (
  <svg aria-hidden className={cn('shrink-0', className)} viewBox='0 0 24 24'>
    <circle cx='12' cy='12' fill='#229ED9' r='12' />
    <path
      d='m5.4 11.9 11.2-4.3c.5-.2 1 .1.8.9l-1.9 9c-.1.6-.5.8-1 .5l-2.9-2.1-1.4 1.3c-.2.2-.3.3-.6.3l.2-3 5.4-4.9c.2-.2 0-.3-.4-.1l-6.6 4.2-2.9-.9c-.6-.2-.6-.6.1-.9Z'
      fill='#fff'
    />
  </svg>
);

const FILL = 'bg-[#E9F5FB] transition-colors hover:bg-[#D6EDF8] active:bg-[#C2E3F4]';
const ICON_ONLY = cn(HEADER_FOCUS, FILL, 'flex shrink-0 items-center justify-center rounded-full');

const STYLES = {
  pill: {
    link: cn(
      HEADER_FOCUS,
      FILL,
      'flex h-7 items-center gap-1.5 rounded-full pr-2.5 pl-1.5 text-[13px] leading-4 font-medium text-[#17699A]'
    ),
    logo: 'size-4'
  },
  sticky: { link: cn(ICON_ONLY, 'size-8'), logo: 'size-[18px]' },
  mobile: { link: cn(ICON_ONLY, 'size-10'), logo: 'size-5' },
  panel: {
    link: cn(
      HEADER_FOCUS,
      'text-primary flex items-center justify-center gap-1.5 text-sm leading-5 font-medium'
    ),
    logo: 'size-4'
  }
};

interface Props {
  variant: keyof typeof STYLES;
  /** where the button is: goes to GA4 with `contact_click` (see `components/Analytics`) */
  location: 'top_bar' | 'sticky' | 'mobile_header' | 'callback_panel';
}

/**
 * The link to the Telegram chat of the company (BLD-619). The username is `telegram_support` of
 * `/base/info/`; while it is empty there is no button, since the channel of the footer is not a chat.
 */
export const TelegramContact = ({ variant, location }: Props) => {
  const t = useTranslations();
  const href = useOperatorInfo().telegramChat;
  if (!href) return null;

  const iconOnly = variant === 'sticky' || variant === 'mobile';
  const link = (
    <a
      aria-label={iconOnly ? t('Write to Telegram') : undefined}
      className={STYLES[variant].link}
      data-contact='telegram'
      data-contact-location={location}
      href={href}
      rel='noopener noreferrer'
      target='_blank'
    >
      <TelegramLogo className={STYLES[variant].logo} />
      {variant === 'pill' && 'Telegram'}
      {variant === 'panel' && t('Or write to us in Telegram')}
    </a>
  );

  // a phone has no hover, and the line of the form says it all itself
  if (variant === 'mobile' || variant === 'panel') return link;
  return <HeaderTooltip label={t('Write to Telegram hint')}>{link}</HeaderTooltip>;
};
