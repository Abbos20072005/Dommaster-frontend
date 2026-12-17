'use client';

import { SearchIcon, ShoppingCartIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import React from 'react';

import { TelegramContact } from '@/components/TelegramContact';
import { Button } from '@/components/ui/button';
import { Link, usePathname } from '@/i18n/navigation';
import { ImageSearchButton } from '@/modules/imageSearch';
import { MobileSearch } from '@/modules/search';
import { useCartStore } from '@/utils/stores';

import { CategoryChips } from './components/CategoryChips';
import { MobileLogo } from './components/MobileLogo';
import { MobileMenu } from './components/MobileMenu';

/** The header of a phone (BLD-620): the row and the search stay on the screen, the chips scroll away. */
export const MobileHeader = () => {
  const t = useTranslations();
  const pathname = usePathname();
  const { cartItemsLength } = useCartStore();

  return (
    <>
      <header className='bg-background sticky inset-x-0 top-[var(--app-banner,0px)] z-50 md:hidden'>
        <div className='flex h-14 items-center gap-2 px-4'>
          <MobileMenu />
          <MobileLogo />
          <div className='ml-auto flex items-center gap-1'>
            <TelegramContact location='mobile_header' variant='mobile' />
            <Link
              aria-label={t('Cart')}
              className='relative -mr-2 flex size-10 items-center justify-center'
              href='/cart'
            >
              <ShoppingCartIcon className='size-6' strokeWidth={1.5} />
              {!!cartItemsLength && (
                <span className='bg-primary absolute top-0.5 right-0 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[11px] leading-4 font-semibold text-white'>
                  {cartItemsLength}
                </span>
              )}
            </Link>
          </div>
        </div>
        <div className='relative px-4 pb-2'>
          <MobileSearch>
            <Button
              aria-label={t('Search placeholder')}
              className='bg-background text-muted-foreground h-11 w-full justify-start pr-12'
              variant='outline'
            >
              <SearchIcon />
              {/* drawn by CSS from the attribute: a hint of the search box is not the text of the
                  page, and as text it was read by the search engines on every page (BLD-426) */}
              <span
                aria-hidden
                className='truncate before:content-[attr(data-placeholder)]'
                data-placeholder={t('Search placeholder')}
              />
            </Button>
          </MobileSearch>
          {/* beside the button of the search, not inside it: a button cannot hold another one */}
          <ImageSearchButton className='absolute top-0 right-4 size-11' location='mobile' />
        </div>
      </header>
      {/* the page of a product starts with its photo: no chips there */}
      {!pathname.startsWith('/product/') && <CategoryChips />}
    </>
  );
};
