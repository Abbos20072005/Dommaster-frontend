import { StoreIcon } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Suspense } from 'react';

import { MobileHeader } from '@/components/layout';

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
  // the brand name before the dash is only painted, the text stays word for word
  const aboutText = t('Home about text');
  const aboutCut = Math.max(aboutText.indexOf(' — '), 0);

  return (
    <>
      <Suspense>
        <SiteJsonLd />
      </Suspense>
      {/* the only H1 of the home page: the page has no visible title of its own */}
      <h1 className='sr-only'>{t('Home h1')}</h1>
      <MobileHeader />
      <div className='mt-2 space-y-6 md:mt-4 lg:space-y-8 xl:space-y-10'>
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
        {/* the approved short text of the home page (BLD-707): word for word, in the HTML of the
            server, never folded; before the footer, not on top of the page */}
        <section className='border-primary/15 from-primary/[0.06] relative overflow-hidden rounded-3xl border bg-gradient-to-br to-transparent p-5 md:flex md:items-start md:gap-8 md:p-8 lg:p-10'>
          <div className='mb-4 flex items-center gap-3 md:mb-0 md:w-64 md:shrink-0 md:flex-col md:items-start md:gap-4'>
            <span className='bg-primary text-primary-foreground flex size-11 items-center justify-center rounded-2xl md:size-14'>
              <StoreIcon className='size-5 md:size-7' />
            </span>
            <h2 className='text-xl font-semibold md:text-2xl'>{t('Home about title')}</h2>
          </div>
          <p className='text-foreground/80 border-primary/30 max-w-[70ch] text-[15px] leading-relaxed md:border-l-2 md:pl-8 md:text-lg md:leading-8'>
            <span className='text-primary font-semibold'>{aboutText.slice(0, aboutCut)}</span>
            {aboutText.slice(aboutCut)}
          </p>
        </section>
      </div>
    </>
  );
};
export default Home;
