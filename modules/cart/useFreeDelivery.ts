'use client';

import { useQuery } from '@tanstack/react-query';

import { publicApi } from '@/utils/api/instance';

/**
 * Free delivery from a sum of the cart (BLD-699): `free_delivery_from` of `base/info/`, set in the
 * admin panel. `total` is the `total_price` of the cart (the checked goods, before a promo code):
 * the server takes the same one and saves the delivery price as 0 by itself. Without the setting,
 * or without an answer, nothing is free.
 */
export const useFreeDelivery = (total: number | undefined) => {
  const { data } = useQuery({
    queryKey: ['baseInfo'],
    queryFn: () =>
      publicApi.get<{ result?: { free_delivery_from?: string | null } }>('/base/info/'),
    staleTime: 5 * 60 * 1000
  });

  const from = Number(data?.data.result?.free_delivery_from) || null;

  return {
    isFree: from !== null && !!total && total >= from,
    /** how much more the cart needs for a free delivery; `null` when there is nothing to say */
    left: from !== null && !!total && total < from ? from - total : null
  };
};
