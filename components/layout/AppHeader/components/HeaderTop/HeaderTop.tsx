import { ChevronDownIcon, MapPinIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import React from 'react';

import { BaseLayout } from '@/components/layout/BaseLayout';
import { TelegramContact } from '@/components/TelegramContact';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { CallbackDialog } from '@/modules/callback';
import { CONTACT_PHONE, CONTACT_PHONE_HREF } from '@/utils/constants';

import { HEADER_FOCUS, HeaderTooltip } from '../HeaderTooltip';
import { LocaleSwitcher } from './components';

const ITEM = cn(HEADER_FOCUS, 'hover:text-primary flex items-center gap-1 transition-colors');

export const HeaderTop = () => {
  const t = useTranslations();
  return (
    <div className='h-9 border-b border-[#E5E8EC]'>
      <BaseLayout className='flex h-full items-center text-[13px] leading-[18px] text-[#6B7685]'>
        {/* a tablet keeps only the language and the contacts */}
        <div className='hidden items-center gap-6 xl:flex'>
          <div className='flex items-center gap-1'>
            <MapPinIcon className='size-[15px]' strokeWidth={1.5} />
            <span>{t('Tashkent')}</span>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger className={ITEM}>
              {t('Receiving and payment')}
              <ChevronDownIcon className='size-[15px]' strokeWidth={1.5} />
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuGroup>
                <Link href='/courier-delivery'>
                  <DropdownMenuItem>{t('Delivery by courier')}</DropdownMenuItem>
                </Link>
                <Link href='/payment-methods'>
                  <DropdownMenuItem>{t('Payment methods')}</DropdownMenuItem>
                </Link>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu>
            <DropdownMenuTrigger className={ITEM}>
              {t('About us')}
              <ChevronDownIcon className='size-[15px]' strokeWidth={1.5} />
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuGroup>
                <Link href='/about'>
                  <DropdownMenuItem>{t('About company')}</DropdownMenuItem>
                </Link>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div className='ml-auto flex items-center gap-6'>
          <LocaleSwitcher
            className={cn(
              HEADER_FOCUS,
              'text-[13px] leading-[18px] [&_span]:font-normal [&>svg:first-child]:hidden'
            )}
          />
          <CallbackDialog location='header'>
            <button
              className={cn(ITEM, 'hidden xl:flex')}
              data-contact='callback'
              data-contact-location='top_bar'
              type='button'
            >
              {t('Order a call')}
            </button>
          </CallbackDialog>
          {/* the contacts, one group: Telegram and the phone */}
          <div className='flex h-5 items-center gap-2.5 border-l border-[#E5E8EC] pl-4'>
            <TelegramContact location='top_bar' variant='pill' />
            <HeaderTooltip label={t('Call')}>
              <a
                className={cn(ITEM, 'text-sm leading-5 font-medium text-[#0F1620]')}
                data-contact='phone'
                data-contact-location='top_bar'
                href={CONTACT_PHONE_HREF}
              >
                {CONTACT_PHONE}
              </a>
            </HeaderTooltip>
          </div>
        </div>
      </BaseLayout>
    </div>
  );
};
