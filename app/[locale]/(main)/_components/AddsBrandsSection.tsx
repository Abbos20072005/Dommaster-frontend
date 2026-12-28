'use client';

import { useQuery } from '@tanstack/react-query';

import { BannerSlider } from '@/components/BannerSlider/BannerSlider';
import { BaseLayout } from '@/components/layout';
import { LazyMount } from '@/components/LazyMount';
import { ProductSection } from '@/modules/product';
import { useProfessionCode } from '@/modules/profession';
import { api } from '@/utils/api/instance';
import { getMain } from '@/utils/api/requests';

import { AddsBrandsSectionLoading } from './AddsBrandsSectionLoading';

export const AddsBrandsSection = () => {
  // with a trade the request carries the token: the blocks of the trade come first (BLD-793)
  const code = useProfessionCode();
  const getMainQuery = useQuery({
    queryKey: ['main', code],
    staleTime: 0,
    queryFn: () => (code ? api.get<MainResponse>('/main/') : getMain())
  });

  const main = getMainQuery.data?.data.result || [];

  if (getMainQuery.isLoading) return <AddsBrandsSectionLoading />;

  if (!main.length) return null;

  // Banner sarlavhasi backenddan bo'sh kelishi mumkin (masalan o'zbekcha to'ldirilmagan) — alt bo'sh qolmasin
  // the first two blocks are built at once; the rest when they are about to be seen
  const section = (item: (typeof main)[number]) => (
    <BaseLayout>
      {item.type === 'addsbrands' ? (
        <ProductSection
          href={`/collection/${item.data.id}`}
          products={item.data.products}
          title={
            item.data.name ? (
              <h2 className='text-lg font-bold md:text-2xl'>{item.data.name}</h2>
            ) : (
              <div />
            )
          }
        />
      ) : item.type === 'banners' ? (
        // air above and below: the banner must not touch the cards before it or the title after it
        <div className='overflow-hidden py-4 md:py-6'>
          <BannerSlider banners={item.data} />
        </div>
      ) : null}
    </BaseLayout>
  );

  return main.map((item, index) => (
    <section key={item.type === 'banners' ? `banners-${index}` : `${item.data.id}${item.type}`}>
      {index < 2 ? (
        section(item)
      ) : (
        <LazyMount placeholderHeight={item.type === 'banners' ? 200 : 460}>
          {section(item)}
        </LazyMount>
      )}
    </section>
  ));
};
