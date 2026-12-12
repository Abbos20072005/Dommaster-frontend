'use client';

import { PhoneIncomingIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { TermsLinks } from '@/components/TermsLinks';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useRouter } from '@/i18n/navigation';
import { formatPrice } from '@/lib/utils';
import { AuthDialog, useAuth } from '@/modules/auth';
import { CallbackDialog } from '@/modules/callback';
import { useCart } from '@/modules/cart';
import { useFreeDelivery } from '@/modules/cart/useFreeDelivery';

export const CartCalculation = () => {
  const t = useTranslations();
  const { user } = useAuth();
  const { cart, availableCartItems, isFetching } = useCart();
  const router = useRouter();
  const { isFree, left } = useFreeDelivery(cart?.total_price);

  return (
    <Card className='sticky top-20' variant='outline'>
      <CardHeader className='p-4'>
        <CardTitle>{t('Your order')}</CardTitle>
      </CardHeader>
      <CardContent className='space-y-2 p-4 pt-0'>
        {!!cart?.cart_items.length && (
          <div className='align-center flex justify-between gap-1 text-sm'>
            <p>
              {t('Goods')} ({availableCartItems.length}):
            </p>
            <span>
              {formatPrice(cart.products_total_price)} {t('sum')}
            </span>
          </div>
        )}
        {!!cart?.saved_price && (
          <div className='align-center flex justify-between gap-1 text-sm'>
            <p>{t('Your benefit')}</p>
            <p className='text-secondary'>
              -{formatPrice(cart.saved_price)} {t('sum')}
            </p>
          </div>
        )}
        {isFree && (
          <div className='align-center flex justify-between gap-1 text-sm'>
            <p>{t('Delivery price')}</p>
            <p className='text-primary'>{t('Free')}</p>
          </div>
        )}
        {left !== null && (
          <p className='text-muted-foreground text-xs'>
            {t('Free delivery left', { amount: formatPrice(left) })}
          </p>
        )}
        <div className='align-center flex justify-between gap-1 text-xl font-bold'>
          <p>{t('Total')}</p>
          <p>
            {formatPrice(cart?.total_price ?? 0)} {t('sum')}
          </p>
        </div>
        <TermsLinks className='pt-1' />
      </CardContent>
      <CardFooter className='grid gap-2 p-4 pt-0'>
        {user ? (
          <Button
            className='w-full'
            disabled={!availableCartItems.length || isFetching}
            isLoading={isFetching}
            onClick={() => router.push('/checkout')}
          >
            {t('Proceed to checkout')}
          </Button>
        ) : (
          <AuthDialog asChild>
            <Button className='w-full' disabled={!availableCartItems.length} isLoading={isFetching}>
              {t('Proceed to checkout')}
            </Button>
          </AuthDialog>
        )}
        <CallbackDialog location='cart'>
          <Button className='w-full' variant='outline'>
            <PhoneIncomingIcon />
            {t('Order a call')}
          </Button>
        </CallbackDialog>
      </CardFooter>
    </Card>
  );
};
