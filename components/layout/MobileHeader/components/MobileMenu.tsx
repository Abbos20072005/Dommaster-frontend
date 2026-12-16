'use client';

import {
  ChevronDownIcon,
  ChevronRightIcon,
  MenuIcon,
  MessageSquareTextIcon,
  PhoneIcon,
  PhoneIncomingIcon,
  XIcon
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import React from 'react';

import type { Locale } from '@/i18n/routing';

import {
  LocaleFlag,
  useLocaleChange
} from '@/components/layout/AppHeader/components/HeaderTop/components';
import { TelegramContact } from '@/components/TelegramContact';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog';
import { Link } from '@/i18n/navigation';
import { LOCALE_LABELS, routing } from '@/i18n/routing';
import { categoryHref } from '@/lib/urls';
import { cn } from '@/lib/utils';
import { CallbackDialog } from '@/modules/callback';
import { ChatDialog, ChatUnreadBadge } from '@/modules/chat';
import { CONTACT_PHONE, CONTACT_PHONE_HREF } from '@/utils/constants';

import { useMainCategories } from './CategoryChips';
import { MobileLogo } from './MobileLogo';

const ICON_BUTTON = '-ml-2 flex size-10 shrink-0 items-center justify-center';
const ROW = 'flex min-h-12 w-full items-center gap-3 border-b border-[#E5E8EC] text-left text-sm';

/** The menu of a phone (BLD-620): the contacts first, then the catalog and the information. */
export const MobileMenu = () => {
  const t = useTranslations();
  const currentLocale = useLocale() as Locale;
  const { changeLocale, isPending } = useLocaleChange();
  const categories = useMainCategories();
  const [open, setOpen] = React.useState(false);
  const close = () => setOpen(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button aria-label={t('Menu')} className={ICON_BUTTON} type='button'>
          <MenuIcon className='size-6' strokeWidth={1.5} />
        </button>
      </DialogTrigger>
      <DialogContent
        aria-describedby={undefined}
        className='flex h-dvh flex-col gap-0 p-0 sm:max-w-full'
        hideCloseButton
      >
        <div className='flex h-14 shrink-0 items-center gap-2 border-b border-[#E5E8EC] px-4'>
          <DialogClose asChild>
            <button aria-label={t('Close')} className={ICON_BUTTON} type='button'>
              <XIcon className='size-6' strokeWidth={1.5} />
            </button>
          </DialogClose>
          <MobileLogo onClick={close} />
          <DialogTitle className='sr-only'>{t('Menu')}</DialogTitle>
        </div>

        <div className='flex-1 overflow-y-auto px-4 py-4'>
          <div className='grid gap-2'>
            <TelegramContact location='mobile_menu' variant='menu' />
            <a
              className='flex h-14 items-center gap-3 rounded-lg border border-[#E5E8EC] px-3'
              data-contact='phone'
              data-contact-location='mobile_menu'
              href={CONTACT_PHONE_HREF}
            >
              <PhoneIcon className='text-primary mx-0.5 size-5' />
              <span className='flex flex-col'>
                <span className='text-sm leading-5 font-medium'>{CONTACT_PHONE}</span>
                <span className='text-xs leading-4 text-[#6B7685]'>{t('Call')}</span>
              </span>
            </a>
          </div>

          <p className='mt-4 text-xs leading-8 font-medium text-[#6B7685] uppercase'>
            {t('Catalog')}
          </p>
          {categories?.map((item) => (
            <Link
              className={ROW}
              href={categoryHref(item)}
              key={item.id}
              prefetch={false}
              onClick={close}
            >
              <Image alt='' className='size-4' height={16} src={item.icon} width={16} />
              <span className='min-w-0 flex-1'>{item.name}</span>
              <ChevronRightIcon className='size-4 text-[#6B7685]' />
            </Link>
          ))}

          <div className='mt-3'>
            <details className='group'>
              <summary className={cn(ROW, 'cursor-pointer list-none')}>
                <span className='flex-1'>{t('Receiving and payment')}</span>
                <ChevronDownIcon className='size-4 text-[#6B7685] group-open:rotate-180' />
              </summary>
              <Link className={cn(ROW, 'pl-4')} href='/courier-delivery' onClick={close}>
                {t('Delivery by courier')}
              </Link>
              <Link className={cn(ROW, 'pl-4')} href='/payment-methods' onClick={close}>
                {t('Payment methods')}
              </Link>
            </details>
            <Link className={ROW} href='/about' onClick={close}>
              {t('About us')}
            </Link>
            <ChatDialog asChild>
              <button className={ROW} type='button'>
                <MessageSquareTextIcon className='size-4 text-[#6B7685]' />
                {t('Chat')}
                <ChatUnreadBadge className='ml-auto' />
              </button>
            </ChatDialog>
            <CallbackDialog location='header'>
              <button
                className={ROW}
                data-contact='callback'
                data-contact-location='mobile_menu'
                type='button'
              >
                <PhoneIncomingIcon className='size-4 text-[#6B7685]' />
                {t('Order a call')}
              </button>
            </CallbackDialog>
          </div>

          <div
            aria-label={t('Language')}
            className='mt-4 grid grid-cols-2 rounded-lg bg-[#F5F6F8] p-1'
            role='group'
          >
            {routing.locales.map((locale) => (
              <button
                aria-pressed={locale === currentLocale}
                className={cn(
                  'flex h-10 items-center justify-center gap-2 rounded-md text-sm',
                  locale === currentLocale && 'bg-background font-medium shadow-sm'
                )}
                disabled={isPending}
                key={locale}
                type='button'
                onClick={() => changeLocale(locale)}
              >
                <LocaleFlag locale={locale} />
                {LOCALE_LABELS[locale].short}
              </button>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
