import type { Metadata } from 'next';

import { useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';

import { BaseLayout } from '@/components/layout';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from '@/components/ui/breadcrumb';

import {
  CartCalculation,
  CartCrossSell,
  ProductCartList,
  RecentlyViewedProducts
} from './_components';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  // a private page: out of the search index (BLD-579). robots.txt must NOT close it: Google reads
  // `noindex` only on a page it may open (BLD-665 follow-up); `?_rsc=` is closed there instead.
  return { title: t('Cart'), robots: { index: false, follow: false } };
}

const CartPage = () => {
  const t = useTranslations();

  return (
    <div>
      <div className='mb-4 flex h-12 items-center border-b md:hidden'>
        <h1 className='flex-1 text-center font-bold md:hidden'>{t('Cart')}</h1>
      </div>
      <BaseLayout className='mt-2 px-2 md:mt-4 md:px-4'>
        <Breadcrumb className='hidden md:mb-4 md:block'>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href='/'>{t('Home')}</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{t('Cart')}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <h1 className='mb-4 hidden text-lg leading-8 font-bold md:mb-8 md:block md:text-2xl lg:text-3xl'>
          {t('Cart')}
        </h1>
        <div className='flex flex-col gap-4 lg:flex-row'>
          <ProductCartList />
          <div className='lg:w-[360px]'>
            <CartCalculation />
          </div>
        </div>
        <div className='px-2 md:px-0'>
          <CartCrossSell />
          <RecentlyViewedProducts />
        </div>
      </BaseLayout>
    </div>
  );
};

export default CartPage;
