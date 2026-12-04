'use client';

import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import React from 'react';

import { Skeleton } from '@/components/ui/skeleton';
import { Link, usePathname } from '@/i18n/navigation';
import { categoryHref } from '@/lib/urls';
import { cn } from '@/lib/utils';
import { getCategories } from '@/utils/api/requests';

/** the same query as the category bar of a desktop: one request for both */
export const useMainCategories = () =>
  useQuery({
    queryKey: ['categories'],
    queryFn: () => getCategories({ config: { params: { is_main: true } } })
  }).data?.data.result;

/** The sections of the catalog as one row of chips that scrolls in itself (BLD-620). */
export const CategoryChips = () => {
  const t = useTranslations();
  const pathname = usePathname();
  const categories = useMainCategories();

  return (
    <nav aria-label={t('Catalog')} className='border-b border-[#E5E8EC] md:hidden'>
      {/* the row keeps its 48px while the sections load, so the page does not jump */}
      <ul className='flex h-12 items-center gap-2 overflow-x-auto px-4 [scrollbar-width:none]'>
        {categories
          ? categories.map((item) => {
              const href = categoryHref(item);
              const current = pathname === href || pathname.startsWith(`${href}/`);

              return (
                <li key={item.id} className='shrink-0'>
                  <Link
                    aria-current={current ? 'page' : undefined}
                    className={cn(
                      'flex h-8 items-center gap-1.5 rounded-full border border-[#E5E8EC] px-3 text-[13px] leading-4 font-normal whitespace-nowrap',
                      current && 'border-primary text-primary'
                    )}
                    href={href}
                    prefetch={false}
                  >
                    <Image alt='' className='size-4' height={16} src={item.icon} width={16} />
                    {item.name}
                  </Link>
                </li>
              );
            })
          : Array.from({ length: 4 }).map((_, index) => (
              <li key={index} className='shrink-0'>
                <Skeleton className='h-8 w-28 rounded-full' />
              </li>
            ))}
      </ul>
    </nav>
  );
};
