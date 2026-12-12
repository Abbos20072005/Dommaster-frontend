import { useLocale, useTranslations } from 'next-intl';
import { Suspense } from 'react';

import { BaseLayout, MobileHeader } from '@/components/layout';

import {
  AddsBrandsSection,
  BannerCarousel,
  BannerCarouselLoading,
  // BenefitsCards, // vaqtincha o'chirilgan
  BrandsSection,
  BrandsSectionLoading,
  DiscountProducts,
  DiscountProductsSkeleton,
  MobileCategories,
  MobileCategoriesLoading,
  MostSoldProducts,
  MostSoldProductsSkeleton,
  SiteJsonLd,
  UsefulContentSection,
  UsefulContentSectionLoading
} from './_components';

const Home = () => {
  const t = useTranslations();
  const locale = useLocale();

  return (
    <>
      <Suspense>
        <SiteJsonLd />
      </Suspense>
      {/* the only H1 of the home page: the page has no visible title of its own */}
      <h1 className='sr-only'>{t('Home h1')}</h1>
      <MobileHeader />
      <div className='mt-2 space-y-6 md:mt-4 lg:space-y-8 xl:space-y-10'>
        {/* the short text of the home page, approved on 12.12 (BLD-707): word for word, in the HTML
            of the server, never folded */}
        <BaseLayout>
          <p className='text-muted-foreground text-sm md:text-base'>{t('Home intro')}</p>
        </BaseLayout>
        <div className='space-y-4 md:space-y-6'>
          {/* Vaqtincha o'chirilgan (afzalliklar kartalari):
          <BenefitsCards />
          */}
          <Suspense fallback={<BannerCarouselLoading />}>
            <BannerCarousel />
          </Suspense>
          <Suspense fallback={<MobileCategoriesLoading />}>
            <MobileCategories />
          </Suspense>
        </div>
        <Suspense fallback={<DiscountProductsSkeleton />}>
          <DiscountProducts />
        </Suspense>
        {/* the blocks below the first screen are not styled and painted until they are near it */}
        <div className='offscreen-auto'>
          <Suspense fallback={<BrandsSectionLoading />}>
            <BrandsSection />
          </Suspense>
        </div>
        <div className='offscreen-auto'>
          <Suspense fallback={<MostSoldProductsSkeleton />}>
            <MostSoldProducts />
          </Suspense>
        </div>
        <div className='offscreen-auto'>
          <Suspense fallback={<UsefulContentSectionLoading />}>
            <UsefulContentSection />
          </Suspense>
        </div>
        <div className='offscreen-auto'>
          <AddsBrandsSection />
        </div>
      </div>
    </>
  );
};
export default Home;
