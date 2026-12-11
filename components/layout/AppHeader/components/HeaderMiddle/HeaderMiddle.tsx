'use client';

import type { LucideIcon } from 'lucide-react';

import { HeartIcon, ShoppingCartIcon, UserIcon, WrenchIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Image from 'next/image';

import { BaseLayout } from '@/components/layout/BaseLayout';
import { TelegramContact } from '@/components/TelegramContact';
import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { AuthDialog, useAuth } from '@/modules/auth';
import { Search } from '@/modules/search';

import { HEADER_FOCUS, HeaderTooltip } from '../HeaderTooltip';
import { NavUser } from './components';
import { useHeaderMiddle } from './hooks';

/** after this much scrolling only this row stays on the screen */
const STICKY_OFFSET = 120;

// an icon button of 40px on a tablet, an icon with its label from 1280px
const ACTION = cn(
  HEADER_FOCUS,
  'hover:text-primary flex size-10 flex-col items-center justify-center text-[#0F1620] transition-colors xl:h-11 xl:w-auto xl:min-w-11'
);
// hidden from the eye on a tablet, but still the name of the button for a screen reader
const LABEL = 'sr-only text-xs leading-4 font-normal xl:not-sr-only';

const ActionIcon = ({ icon: Icon, count }: { icon: LucideIcon; count?: number }) => (
  <span className='relative'>
    <Icon className='size-6' strokeWidth={1.5} />
    {!!count && (
      <span className='bg-primary absolute -top-1 left-[18px] flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[11px] leading-4 font-semibold text-white'>
        {count}
      </span>
    )}
  </span>
);

export const HeaderMiddle = () => {
  const t = useTranslations();
  const { state } = useHeaderMiddle();
  const { user } = useAuth();
  const pathname = usePathname();

  const initial = user?.full_name?.trim().charAt(0).toUpperCase();
  const links = [
    { href: '/services', label: t('Services'), icon: WrenchIcon, count: 0 },
    {
      href: '/user/favorites',
      label: t('Favorites'),
      icon: HeartIcon,
      count: state.favoritesLength
    },
    { href: '/cart', label: t('Cart'), icon: ShoppingCartIcon, count: state.cartItemsLength }
  ];

  return (
    // the outer box keeps the height while the row is fixed, so the page does not jump
    <div className='h-15'>
      <div
        className={cn('bg-background relative z-40 h-15', {
          'fixed inset-x-0 top-0 z-50 shadow-[0_2px_6px_rgba(15,22,32,0.06)]':
            state.offset > STICKY_OFFSET
        })}
      >
        <BaseLayout className='flex h-full items-center gap-4 xl:gap-8'>
          <Link className={cn(HEADER_FOCUS, 'flex shrink-0 items-center gap-2')} href='/'>
            {/* no `priority`: this header is hidden on a phone, and a preload of its logo there
                competed with the photo of the product for the bandwidth (LCP, BLD-499) */}
            {/* the mark is decorative: the name of the shop is the alt of the lettering (BLD-697) */}
            <Image
              alt=''
              className='animate-spin-y size-9 duration-[5s]'
              height={36}
              src='/logo.png'
              width={36}
            />
            <Image
              alt={t('Logo alt')}
              className='h-auto w-30'
              height={28}
              src='/logo-text.png'
              width={120}
            />
          </Link>
          <div className='flex flex-1'>
            <Search />
          </div>
          {/* the top bar is gone with the scroll: the chat comes down to this row */}
          {state.offset > STICKY_OFFSET && <TelegramContact location='sticky' variant='sticky' />}
          <div className='flex shrink-0 items-center gap-1 xl:gap-3'>
            {links.map(({ href, label, icon, count }) => (
              <HeaderTooltip contentClassName='xl:hidden' key={href} label={label}>
                <Link
                  aria-current={pathname === href ? 'page' : undefined}
                  className={cn(ACTION, pathname.startsWith(href) && 'text-primary')}
                  href={href}
                >
                  <ActionIcon count={count} icon={icon} />
                  <span className={LABEL}>{label}</span>
                </Link>
              </HeaderTooltip>
            ))}
            <HeaderTooltip contentClassName='xl:hidden' label={user ? t('Profile') : t('Login')}>
              {user ? (
                <NavUser className={ACTION}>
                  {initial ? (
                    <span className='bg-primary/10 text-primary -my-0.5 flex size-7 items-center justify-center rounded-full text-sm font-medium'>
                      {initial}
                    </span>
                  ) : (
                    <ActionIcon icon={UserIcon} />
                  )}
                  <span className={LABEL}>{t('Profile')}</span>
                </NavUser>
              ) : (
                <AuthDialog className={ACTION}>
                  <ActionIcon icon={UserIcon} />
                  <span className={LABEL}>{t('Login')}</span>
                </AuthDialog>
              )}
            </HeaderTooltip>
          </div>
        </BaseLayout>
      </div>
    </div>
  );
};
