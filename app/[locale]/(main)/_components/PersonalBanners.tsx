'use client';

import { useQuery } from '@tanstack/react-query';
import { useLocale } from 'next-intl';
import React from 'react';

import { BannerSlider } from '@/components/BannerSlider/BannerSlider';
import { useProfessionCode } from '@/modules/profession';
import { api } from '@/utils/api/instance';

/** The top banners of the home page: those of the customer's trade come first (BLD-793). */
export const PersonalBanners = ({
  initial
}: {
  initial: React.ComponentProps<typeof BannerSlider>['banners'];
}) => {
  const locale = useLocale();
  const code = useProfessionCode();
  const query = useQuery({
    queryKey: ['banners', 'profession', code, locale],
    enabled: !!code,
    queryFn: () =>
      api.get<BannersResponse>('/base/banner/', {
        params: { placement: 'home_top', platform: 'site' }
      })
  });
  const own = code ? query.data?.data.result : undefined;
  // the readable addresses and names found by the server are kept for the same banners
  const banners = own
    ? own.map((banner) => initial.find((item) => item.id === banner.id) ?? banner)
    : initial;

  return <BannerSlider banners={banners} priority />;
};
