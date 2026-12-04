import { MessageSquareTextIcon, PhoneCallIcon, PhoneIncomingIcon, SearchIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import React from 'react';

import { LocaleSwitcher } from '@/components/layout/AppHeader/components/HeaderTop/components';
import { TelegramContact } from '@/components/TelegramContact';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { CallbackDialog } from '@/modules/callback';
import { ChatDialog } from '@/modules/chat';
import { MobileSearch } from '@/modules/search';
import { CONTACT_PHONE, CONTACT_PHONE_HREF } from '@/utils/constants';

export const MobileHeader = () => {
  const t = useTranslations();

  return (
    <header className='bg-background sticky inset-x-0 -top-12 z-50 gap-3 md:hidden'>
      <div className='flex h-12 items-center justify-between px-4 pt-2'>
        <Link href='/'>
          <div className='flex items-center justify-center gap-1.5'>
            <Image
              alt='buildex'
              className='animate-spin-y size-7 duration-[5s]'
              height={28}
              src='/logo.png'
              width={28}
              priority
            />
            <Image
              alt='buildex'
              className='h-auto w-[94px] max-[359px]:hidden'
              height={22}
              src='/logo-text.png'
              width={94}
              priority
            />
          </div>
        </Link>
        <div className='flex items-center gap-1 min-[400px]:gap-3'>
          <TelegramContact location='mobile_header' variant='mobile' />
          <ChatDialog asChild>
            <Button aria-label={t('Chat')} size='iconSm' variant='muted'>
              <MessageSquareTextIcon className='size-4' />
            </Button>
          </ChatDialog>
          <CallbackDialog location='header'>
            <Button
              aria-label={t('Order a call')}
              data-contact='callback'
              data-contact-location='mobile_header'
              size='iconSm'
              variant='muted'
            >
              <PhoneIncomingIcon className='size-4' />
            </Button>
          </CallbackDialog>
          <Button asChild size='iconSm' variant='muted'>
            <a
              aria-label={CONTACT_PHONE}
              className='p-1.5'
              data-contact='phone'
              data-contact-location='mobile_header'
              href={CONTACT_PHONE_HREF}
            >
              <PhoneCallIcon className='size-4' />
            </a>
          </Button>
          {/* a narrow phone has no room for the globe: the 40px Telegram button is there */}
          <LocaleSwitcher className='h-8 px-1 max-[399px]:[&>svg:first-child]:hidden' />
        </div>
      </div>
      <div className='bg-background px-4 py-2'>
        <MobileSearch>
          <Button
            aria-label={t('Search placeholder')}
            className='bg-background text-muted-foreground w-full justify-start'
            variant='outline'
          >
            <SearchIcon />
            {/* drawn by CSS from the attribute: a hint of the search box is not the text of the
                page, and as text it was read by the search engines on every page (BLD-426) */}
            <span
              aria-hidden
              className='before:content-[attr(data-placeholder)]'
              data-placeholder={t('Search placeholder')}
            />
          </Button>
        </MobileSearch>
      </div>
    </header>
  );
};
