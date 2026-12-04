'use client';

import { useQuery } from '@tanstack/react-query';
import { WheelGesturesPlugin } from 'embla-carousel-wheel-gestures';
import { ChevronRightIcon, MenuIcon, PercentIcon, XIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import React from 'react';

import { BaseLayout } from '@/components/layout/BaseLayout';
import { Button } from '@/components/ui/button';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious
} from '@/components/ui/carousel';
import { Skeleton } from '@/components/ui/skeleton';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useDebouncedValue } from '@/hooks';
import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { getAuthorizedProductById, getCategories } from '@/utils/api/requests';

import { HEADER_FOCUS } from '../HeaderTooltip';
import { SubCategories } from './components';
import { categoryHref, productIdFromParam } from '@/lib/urls';

const CAROUSEL_SKELETON_COUNT = 15;
const CATEGORY_LIST_SKELETON_COUNT = 10;
/** a text link of the bar: 14/20, icon 16px */
const BAR_ITEM =
  'flex h-8 shrink-0 items-center gap-1.5 px-2.5 text-sm leading-5 whitespace-nowrap';

const CategoryCarouselSkeleton = () => (
  <>
    {Array.from({ length: CAROUSEL_SKELETON_COUNT }).map((_, index) => (
      <CarouselItem key={index} className='flex h-[39px] max-w-fit items-center pl-0'>
        <Skeleton className='mx-2.5 h-5 w-28' />
      </CarouselItem>
    ))}
  </>
);

const CategoryListSkeleton = () => (
  <>
    {Array.from({ length: CATEGORY_LIST_SKELETON_COUNT }).map((_, index) => (
      <div key={index} className='flex items-center gap-3 px-3 py-2'>
        <Skeleton className='size-4 rounded' />
        <Skeleton className='h-4 flex-1' />
      </div>
    ))}
  </>
);

export const HeaderBottom = () => {
  const t = useTranslations();
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);
  const [tab, setTab] = React.useState<number>(-1);
  const openDebounced = useDebouncedValue(open, 200);

  const getCategoriesQuery = useQuery({
    queryKey: ['categories'],
    queryFn: () => getCategories({ config: { params: { is_main: true } } })
  });

  const categories = getCategoriesQuery.data?.data.result;
  const isLoadingCategories = getCategoriesQuery.isLoading;

  const handleMouseLeave = React.useCallback(() => {
    setOpen(false);
    setTab(-1);
  }, []);

  const handleCategoryHover = React.useCallback((index: number) => {
    setOpen(true);
    setTab(index);
  }, []);

  const handleClose = React.useCallback(() => {
    setOpen(false);
  }, []);

  const selectedCategory = tab !== -1 && categories ? categories[tab] : null;

  // the section of an open product is read from the cache its page fills: nothing is requested here
  const productParam = pathname.startsWith('/product/') ? pathname.split('/')[2] : '';
  const productId = productIdFromParam(productParam) ?? productParam;
  const productQuery = useQuery({
    queryKey: ['product', productId],
    queryFn: () => getAuthorizedProductById({ id: productId }),
    enabled: false
  });
  const productSection = productQuery.data?.data.result.breadcrumbs?.[0];
  const currentPath = productSection ? categoryHref(productSection) : pathname;

  return (
    <div className='relative' onMouseLeave={handleMouseLeave}>
      <div className='h-10 border-b border-[#E5E8EC]'>
        <BaseLayout className='flex h-full items-center gap-0.5' onMouseEnter={() => setOpen(true)}>
          <Button
            className='mr-1 h-8 gap-1.5 rounded-lg px-3 hover:bg-[#0047CC]'
            size='sm'
            onClick={() => setOpen((prev) => !prev)}
          >
            {open ? <XIcon className='size-4' /> : <MenuIcon className='size-4' />}
            {t('Catalog')}
          </Button>
          <Tooltip delayDuration={0}>
            <TooltipTrigger asChild>
              <button className={cn(HEADER_FOCUS, BAR_ITEM, 'hover:bg-[#F5F6F8]')} type='button'>
                <span className='bg-secondary flex size-4 items-center justify-center rounded-full text-white'>
                  <PercentIcon className='size-2.5' strokeWidth={3} />
                </span>
                {t('Sale')}
              </button>
            </TooltipTrigger>
            <TooltipContent side='bottom'>{t('In the process of development')}</TooltipContent>
          </Tooltip>
          <span className='mx-1 h-5 w-px shrink-0 bg-[#E5E8EC]' />
          <Carousel
            className='min-w-0 flex-1'
            plugins={[WheelGesturesPlugin()]}
            opts={{ dragFree: true, slidesToScroll: 3 }}
          >
            <CarouselContent className='ml-0 gap-0.5'>
              {isLoadingCategories ? (
                <CategoryCarouselSkeleton />
              ) : (
                categories?.map((item, index) => {
                  const href = categoryHref(item);
                  const current = currentPath === href || currentPath.startsWith(`${href}/`);

                  return (
                    <CarouselItem key={item.id} className='max-w-fit pl-0'>
                      {/* as high as the bar: the line of the current section lies on its edge */}
                      <Link
                        aria-current={current ? 'page' : undefined}
                        className={cn(
                          'group/link flex h-[39px] items-center outline-none',
                          current && 'text-primary shadow-[inset_0_-2px_0_var(--primary)]'
                        )}
                        href={href}
                        onClick={handleClose}
                        onMouseEnter={() => handleCategoryHover(index)}
                      >
                        <span
                          className={cn(
                            BAR_ITEM,
                            'group-focus-visible/link:ring-primary rounded-lg group-hover/link:bg-[#F5F6F8] group-focus-visible/link:ring-2 group-focus-visible/link:ring-inset',
                            tab === index && 'bg-[#F5F6F8]'
                          )}
                        >
                          <Image alt='' className='size-4' height={16} src={item.icon} width={16} />
                          {item.name}
                        </span>
                      </Link>
                    </CarouselItem>
                  );
                })
              )}
            </CarouselContent>
            {/* the white shadow is the fade over the sections that do not fit */}
            <CarouselPrevious
              className='left-0 size-6 border-[#E5E8EC] shadow-[16px_0_16px_10px_#fff] [&_svg]:size-4'
              size='iconSm'
            />
            <CarouselNext
              className='right-0 size-6 border-[#E5E8EC] shadow-[-16px_0_16px_10px_#fff] [&_svg]:size-4'
              size='iconSm'
            />
          </Carousel>
        </BaseLayout>
      </div>
      <div
        className={cn(
          'bg-background invisible absolute inset-x-0 top-full z-20 h-[70vh] scale-96 opacity-0 shadow-[0_400px_1000px_rgba(0,0,0,0.3)] transition-all',
          { 'visible scale-100 opacity-100': openDebounced }
        )}
      >
        <BaseLayout className='flex h-full gap-10 py-6'>
          <div className='-ml-2 w-60 shrink-0 overflow-y-auto border-r pr-2 lg:w-72'>
            {isLoadingCategories ? (
              <CategoryListSkeleton />
            ) : (
              categories?.map((item, index) => (
                <Link
                  href={categoryHref(item)}
                  key={item.id}
                  prefetch={false}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2 transition-colors',
                    tab === index && 'text-secondary bg-secondary/8 cursor-pointer rounded-md'
                  )}
                  onClick={handleClose}
                  onMouseEnter={() => setTab(index)}
                >
                  <Image
                    alt={item.name || 'Buildex'}
                    className='size-4'
                    height={16}
                    src={item.icon}
                    width={16}
                  />
                  <span className='min-w-0 flex-1 truncate text-sm font-medium'>{item.name}</span>
                  {tab === index && <ChevronRightIcon className='size-4' />}
                </Link>
              ))
            )}
          </div>
          <div className='flex-1 overflow-y-auto'>
            {selectedCategory && (
              <SubCategories categoryId={selectedCategory.id} onClose={handleClose} />
            )}
          </div>
        </BaseLayout>
      </div>
    </div>
  );
};
