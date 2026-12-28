'use client';

import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { RotateCwIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import React from 'react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { trackShippingInfo } from '@/lib/analytics';
import { cn, formatPrice, limitDecimalPlaces } from '@/lib/utils';
import { useCart } from '@/modules/cart';
import { useFreeDelivery } from '@/modules/cart/useFreeDelivery';
import { getCustomerAddresses, postDeliveryCheckPrice } from '@/utils/api/requests';
import { DELIVERY_TYPE, STORE_LOCATION } from '@/utils/constants';
import { useCheckoutStore } from '@/utils/stores';

import { DeliveryAddress } from './DeliveryCard';

const PRICE_REFRESH_INTERVAL = 20 * 1000;

const getErrorMessage = (error: unknown) => {
  if (error instanceof AxiosError && typeof error.response?.data?.detail === 'string') {
    return error.response.data.detail;
  }
};

// The delivery address + the price in one compact card. Delivery is the only way (BLD-698).
export const DeliveryTypeSelector = () => {
  const t = useTranslations();
  const { availableCartItems, cart } = useCart();
  const { deliveryType, freeByPromo, setDeliveryPrice } = useCheckoutStore();
  const { isFree: freeByTotal } = useFreeDelivery(cart?.total_price);
  const isFree = freeByTotal || freeByPromo;
  const getAddressesQuery = useQuery({
    queryKey: ['customerAddresses'],
    queryFn: () => getCustomerAddresses()
  });

  const defaultAddress = getAddressesQuery.data?.data.result.find((address) => address.is_default);
  const isDelivery = deliveryType === DELIVERY_TYPE.Delivery;
  const itemsKey = availableCartItems
    .map((item) => `${item.product.id}:${item.quantity}`)
    .join(',');

  const checkPriceQuery = useQuery({
    // the coordinates too: an address edited in place keeps its id, but its price changes
    queryKey: [
      'deliveryCheckPrice',
      defaultAddress?.id,
      defaultAddress?.latitude,
      defaultAddress?.longitude,
      itemsKey
    ],
    queryFn: () =>
      postDeliveryCheckPrice({
        data: {
          items: availableCartItems.map((item) => ({
            product_id: item.product.id,
            quantity: item.quantity
          })),
          route_points: [
            STORE_LOCATION,
            {
              id: defaultAddress!.id,
              fullname: defaultAddress!.location_name,
              coordinates: [defaultAddress!.longitude, defaultAddress!.latitude]
            }
          ]
        }
      }),
    enabled: isDelivery && !isFree && !!defaultAddress && !!availableCartItems.length,
    refetchInterval: (query) => (query.state.data ? PRICE_REFRESH_INTERVAL : false)
  });

  const checkPriceResult = checkPriceQuery.data?.data.result;
  const normalizedPrice = checkPriceResult ? limitDecimalPlaces(checkPriceResult.price) : null;

  // `add_shipping_info` was sent when the customer chose a delivery method; with one method left it
  // is sent once, when the checkout opens with the cart items
  const shippingTracked = React.useRef(false);
  React.useEffect(() => {
    if (shippingTracked.current || !availableCartItems.length) return;
    shippingTracked.current = true;
    void trackShippingInfo(DELIVERY_TYPE.Delivery, availableCartItems);
  }, [availableCartItems]);

  React.useEffect(() => {
    // a free delivery (BLD-699) is 0; the server saves 0 whatever is sent
    setDeliveryPrice(isDelivery ? (isFree ? '0' : normalizedPrice) : null);
  }, [isDelivery, isFree, normalizedPrice, setDeliveryPrice]);

  return (
    <Card variant='subtle'>
      <CardHeader className='pb-3'>
        <CardTitle className='md:text-xl'>{t('Delivery method')}</CardTitle>
      </CardHeader>
      <CardContent className='space-y-2'>
        {/* only delivery: the company sells online and delivers, there is no pickup (BLD-698) */}
        <DeliveryAddress />

        {/* Yetkazib berish narxi (manzil tanlangandan keyin) */}
        {isDelivery && defaultAddress && (
          <div className='bg-background flex items-center rounded-xl px-3 py-2.5'>
            {isFree ? (
              <div className='flex w-full items-center justify-between gap-2'>
                <div className='min-w-0'>
                  <p className='text-sm'>{t('Delivery price')}</p>
                  <p className='text-muted-foreground text-xs'>
                    {t('Delivery time operator will confirm')}
                  </p>
                </div>
                <p className='text-primary font-bold md:text-lg'>{t('Free')}</p>
              </div>
            ) : checkPriceResult ? (
              <div className='flex w-full items-center justify-between gap-2'>
                <div className='min-w-0'>
                  <p className='text-sm'>{t('Delivery price')}</p>
                  <p className='text-muted-foreground text-xs'>
                    {/* never the `eta` of check-price: it is the courier's arrival at our point, not the
                        delivery to the customer, and it changes on every request (BLD-553, 27.11) */}
                    {t('Delivery time operator will confirm')}
                  </p>
                </div>
                <div className='flex shrink-0 items-center gap-1'>
                  <Button
                    className='text-muted-foreground size-8'
                    disabled={checkPriceQuery.isFetching}
                    size='iconSm'
                    variant='ghost'
                    onClick={() => checkPriceQuery.refetch()}
                  >
                    <RotateCwIcon
                      className={cn('size-4', checkPriceQuery.isFetching && 'animate-spin')}
                    />
                  </Button>
                  <p className='font-bold md:text-lg'>
                    {formatPrice(normalizedPrice ?? 0)} {checkPriceResult.currency_rules.sign}
                  </p>
                </div>
              </div>
            ) : checkPriceQuery.isError ? (
              <div>
                <p className='text-destructive text-sm font-medium'>{t('Delivery unavailable')}</p>
                <p className='text-muted-foreground text-xs'>
                  {getErrorMessage(checkPriceQuery.error)}
                </p>
              </div>
            ) : (
              <div className='w-full space-y-1.5'>
                <Skeleton className='h-4 w-32' />
                <Skeleton className='h-3.5 w-48' />
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
