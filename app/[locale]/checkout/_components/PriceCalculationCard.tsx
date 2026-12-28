'use client';

import type { AxiosError } from 'axios';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import React from 'react';
import { toast } from 'sonner';

import { Badge } from '@/components/ui/badge';
import { TermsLinks } from '@/components/TermsLinks';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { Link, useRouter } from '@/i18n/navigation';
import {
  trackBeginCheckout,
  trackPaymentInfo,
  trackPurchaseOnce,
  trackShippingInfo
} from '@/lib/analytics';
import { formatPrice } from '@/lib/utils';
import { ORDERED_FLAG } from '@/modules/profession';
import { useAuth } from '@/modules/auth';
import { useCart } from '@/modules/cart';
import { useCheckoutProject } from '@/modules/pro';
import { useFreeDelivery } from '@/modules/cart/useFreeDelivery';
import {
  getCustomerAddresses,
  getCustomerCards,
  patchMe,
  postOrder,
  postPaymentHold,
  sendFunnelEvent
} from '@/utils/api/requests';
import { DELIVERY_TYPE } from '@/utils/constants';
import { getCheckoutPaymentMethod } from '@/utils/constants/checkoutPaymentMethods';
import { useCheckoutStore } from '@/utils/stores';

import {
  CUSTOMER_CARDS_QUERY_KEY,
  getSavedCards
} from './PaymentMethodSelector/components/SavedCardsList';
import { PromoCodeChecker } from './PromoCodeChecker';

export const PriceCalculationCard = () => {
  const t = useTranslations();
  const { user } = useAuth();
  const { cart, availableCartItems, isSuccess, refetch, isFetching } = useCart();
  const {
    paymentMethod,
    recipientName,
    deliveryType,
    deliveryPrice,
    storeId,
    setFreeByPromo,
    setRecipientNameError,
    reset: resetCheckout
  } = useCheckoutStore();
  const { value: projectId, estimate: estimateId } = useCheckoutProject();
  const queryClient = useQueryClient();
  const router = useRouter();
  const [promo, setPromo] = React.useState<PromoCodeChecker & { code: string }>();
  const [orderId, setOrderId] = React.useState<number>();
  const [agreed, setAgreed] = React.useState(false);

  const getAddressesQuery = useQuery({
    queryKey: ['customerAddresses'],
    queryFn: () => getCustomerAddresses()
  });

  const addresses = getAddressesQuery.data?.data.result;
  const defaultAddress = addresses?.find((item) => item.is_default);
  const isDelivery = deliveryType === DELIVERY_TYPE.Delivery;
  const isAddressSelected = isDelivery ? !!defaultAddress : !!storeId;
  const isDeliveryPriceSelected = isDelivery ? !!deliveryPrice : true;
  const freeByPromo = !!promo?.free_delivery;
  const deliveryTotal = isDelivery && !freeByPromo && deliveryPrice ? Number(deliveryPrice) : 0;
  const totalPrice = (promo?.total_price ?? cart?.total_price ?? 0) + deliveryTotal;
  const { left } = useFreeDelivery(cart?.total_price);

  // the delivery block shows «free» too
  React.useEffect(() => {
    setFreeByPromo(freeByPromo);
    return () => setFreeByPromo(false);
  }, [freeByPromo, setFreeByPromo]);

  const selectedPaymentMethod = getCheckoutPaymentMethod(paymentMethod);
  const isAtmos = paymentMethod === 'atmos';

  // Atmos: to'lov asosiy (default) saqlangan kartadan yechiladi — karta bo'lmasa buyurtma berilmaydi
  const getCardsQuery = useQuery({
    queryKey: CUSTOMER_CARDS_QUERY_KEY,
    queryFn: () => getCustomerCards(),
    enabled: isAtmos
  });
  const hasDefaultCard = getSavedCards(getCardsQuery.data?.data.result).some(
    (card) => card.is_default
  );

  React.useEffect(() => {
    if (isSuccess && !availableCartItems.length && !orderId) router.push('/cart');
  }, [cart, user]);

  // `begin_checkout`: once, when the checkout opens with the cart items
  const checkoutTracked = React.useRef(false);
  React.useEffect(() => {
    if (checkoutTracked.current || !cart || !availableCartItems.length) return;
    checkoutTracked.current = true;
    void trackBeginCheckout(availableCartItems);
    // the backend funnel: the checked cart items are taken by the backend itself
    sendFunnelEvent({ type: 'checkout_start' });
  }, [cart, availableCartItems]);

  const goToOrder = (id: number) => {
    resetCheckout();
    router.replace(`/user/orders/active/${id}`);
  };

  const paymentHoldMutation = useMutation({
    mutationFn: postPaymentHold,
    // `purchase`: the order is paid (the hold went through) — once, with the order's own items
    onSuccess: (_data, variables) => void trackPurchaseOnce(variables.data.order_id),
    // Xato bo'lsa ham buyurtma yaratilgan — qayta "Tasdiqlash" bosib ikkinchi buyurtma
    // yaratilmasligi uchun buyurtma sahifasiga o'tamiz (u yerdan qayta to'lash mumkin)
    onSettled: (_data, _error, variables) => goToOrder(variables.data.order_id),
    meta: {
      invalidatesQuery: ['orders']
    }
  });

  const postOrderMutation = useMutation({
    mutationFn: postOrder,
    onSuccess: async ({ data }) => {
      sessionStorage.setItem(ORDERED_FLAG, '1');
      // after an order the server may ask «Siz kimsiz?» again
      void queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
      setOrderId(data.order_id);
      refetch();
      if (isAtmos) {
        paymentHoldMutation.mutate({ data: { order_id: data.order_id } });
        return;
      }
      // Boshqa onlayn to'lov: backend to'lov havolasini qaytarsa — o'sha sahifaga o'tamiz
      if (data.result) {
        resetCheckout();
        window.location.href = data.result;
        return;
      }
      // an order that needs no payment is a purchase at once
      void trackPurchaseOnce(data.order_id);
      goToOrder(data.order_id);
    },
    // the code does not fit this order any more: it is taken off, the order can be sent again
    onError: (error: AxiosError<{ error_code?: number }>) => {
      if ([19, 54, 55, 56].includes(error.response?.data?.error_code ?? 0)) setPromo(undefined);
    },
    meta: {
      invalidatesQuery: ['orders']
    }
  });

  // Profilda ism bo'lmasa — checkout'da kiritilgan ism buyurtmadan oldin profilga saqlanadi
  const patchNameMutation = useMutation({ mutationFn: patchMe });

  const isLoading =
    isFetching ||
    patchNameMutation.isPending ||
    postOrderMutation.isPending ||
    paymentHoldMutation.isPending;

  const onSubmit = async () => {
    if (!user) return;

    let receiverName = user.full_name?.trim();
    if (!receiverName) {
      const fullName = recipientName.trim();
      if (fullName.length < 2) {
        setRecipientNameError(true);
        return;
      }
      try {
        await patchNameMutation.mutateAsync({ data: { full_name: fullName } });
        await queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
        receiverName = fullName;
      } catch {
        toast.error(t('Failed to save your name'));
        return;
      }
    }

    const data: OrderRequest = {
      // pickup: the shop is `branch_id` (the ids of the stores list), no address, delivery costs 0
      address_id: isDelivery ? defaultAddress?.id : undefined,
      branch_id: isDelivery ? undefined : (storeId ?? undefined),
      channel: 'site',
      delivery_type: deliveryType,
      delivery_price: isDelivery ? (deliveryPrice ?? undefined) : undefined,
      is_web: true,
      payment_type: selectedPaymentMethod.paymentType,
      project_id: projectId ?? undefined,
      estimate_id: estimateId ?? undefined,
      promocode: promo?.code,
      receiver_name: receiverName,
      receiver_phone: user.phone_number
    };

    // a preselected method that was never clicked is chosen by confirming the order
    void trackShippingInfo(deliveryType, availableCartItems);
    void trackPaymentInfo(availableCartItems);
    postOrderMutation.mutate({ data });
  };

  return (
    <Card className='sticky top-20' variant='subtle'>
      <CardHeader className='p-4'>
        <CardTitle>{t('Your order')}</CardTitle>
      </CardHeader>
      <CardContent className='space-y-2 p-4 pt-0'>
        {!!cart?.cart_items.length && (
          <div className='align-center flex justify-between gap-1 text-sm'>
            <p>
              {t('Goods')} ({cart?.cart_items.length}):
            </p>
            <span>
              {formatPrice(cart.products_total_price)} {t('sum')}
            </span>
          </div>
        )}
        {!!cart?.saved_price && (
          <div className='align-center flex justify-between gap-1 text-sm'>
            <p>{t('Your benefit')}</p>
            <p className='text-primary'>
              -{formatPrice(cart.saved_price)} {t('sum')}
            </p>
          </div>
        )}
        {!!promo && (
          <div className='align-center flex justify-between gap-1 text-sm'>
            <div className='flex items-center gap-1'>
              <span className='font-bold uppercase'>{promo.code}</span>
              {!!promo.discount_precent && <Badge>-{promo.discount_precent}%</Badge>}
            </div>
            <p className='text-primary'>
              {freeByPromo ? t('Free delivery') : `-${formatPrice(promo.saved_price)} ${t('sum')}`}
            </p>
          </div>
        )}
        {isDelivery && !!deliveryPrice && (
          <div className='align-center flex justify-between gap-1 text-sm'>
            <p>{t('Delivery price')}</p>
            <span>
              {!freeByPromo && Number(deliveryPrice)
                ? `${formatPrice(Number(deliveryPrice))} ${t('sum')}`
                : t('Free')}
            </span>
          </div>
        )}
        {/* pickup costs nothing to deliver */}
        {!isDelivery && (
          <div className='align-center flex justify-between gap-1 text-sm'>
            <p>{t('Delivery price')}</p>
            <span>0 {t('sum')}</span>
          </div>
        )}
        {left !== null && !freeByPromo && (
          <p className='text-muted-foreground text-xs'>
            {t('Free delivery left', { amount: formatPrice(left) })}
          </p>
        )}
        <div className='align-center flex justify-between gap-1 text-xl font-bold'>
          <p>{t('Total')}</p>
          <p>
            {formatPrice(totalPrice)} {t('sum')}
          </p>
        </div>
        <TermsLinks className='pt-1' />
        {/* the order is not placed until the customer agrees (BLD-287); not checked in advance */}
        <label className='flex cursor-pointer items-start gap-2.5 py-2 text-[13px] leading-5'>
          <Checkbox
            checked={agreed}
            className='mt-0.5 size-[18px] shrink-0'
            onCheckedChange={(checked) => setAgreed(checked === true)}
          />
          <span>
            {t.rich('Checkout consent', {
              oferta: (chunks) => (
                <Link
                  className='text-primary underline'
                  href='/oferta'
                  rel='noreferrer'
                  target='_blank'
                >
                  {chunks}
                </Link>
              )
            })}
          </span>
        </label>
        <Button
          disabled={
            !agreed ||
            !cart?.cart_items.length ||
            isLoading ||
            !isAddressSelected ||
            !isDeliveryPriceSelected ||
            (isAtmos && !hasDefaultCard)
          }
          className='mb-0 w-full'
          isLoading={isLoading}
          onClick={onSubmit}
        >
          {t('Confirm')}
        </Button>
        {isAtmos && getCardsQuery.isSuccess && !hasDefaultCard && (
          <p className='text-muted-foreground text-center text-xs'>
            {t('Add a card to pay online')}
          </p>
        )}
        <Separator className='my-4' />
        <PromoCodeChecker
          addressId={isDelivery ? defaultAddress?.id : undefined}
          cartTotal={cart?.total_price}
          value={promo}
          onSuccess={setPromo}
        />
      </CardContent>
    </Card>
  );
};
