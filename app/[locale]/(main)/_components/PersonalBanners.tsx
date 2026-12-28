'use client';

import { useQuery } from '@tanstack/react-query';
import { useLocale } from 'next-intl';
import React from 'react';

import { BannerSlider } from '@/components/BannerSlider/BannerSlider';
import { BaseLayout } from '@/components/layout';
import { useProfessionCode } from '@/modules/profession';
import { api } from '@/utils/api/instance';

import { bannersOfCategory } from './bannersOfCategory';

interface Props {
  initial: React.ComponentProps<typeof BannerSlider>['banners'];
  placement: BannerPlacement;
  bare?: boolean;
  category?: string[];
}

/** The banners of a place: those of the customer's trade are added and come first (BLD-793). */
export const PersonalBanners = ({ initial, placement, bare, category }: Props) => {
  const locale = useLocale();
  const code = useProfessionCode();
  const query = useQuery({
    queryKey: ['banners', placement, code, locale],
    enabled: !!code,
    queryFn: () =>
      api.get<BannersResponse>('/base/banner/', { params: { placement, platform: 'site' } })
  });
  const own = code ? query.data?.data.result : undefined;
  // the readable addresses and names found by the server are kept for the same banners
  const banners = bannersOfCategory(
    own ? own.map((banner) => initial.find((item) => item.id === banner.id) ?? banner) : initial,
    category
  );

  // no banner — no place for it either
  if (!banners.length) return null;

  const slider = <BannerSlider banners={banners} priority={placement === 'home_top'} />;

  if (bare) return <div className='overflow-hidden'>{slider}</div>;

  return <BaseLayout className='overflow-hidden'>{slider}</BaseLayout>;
};
