'use client';

import { useMutation } from '@tanstack/react-query';
import { Trash2Icon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useRef } from 'react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import { Link } from '@/i18n/navigation';
import { trackRemovedFromCart, trackViewCart } from '@/lib/analytics';
import { useCart } from '@/modules/cart';
import { patchCart, postCartBulk } from '@/utils/api/requests';
import { useCartStore } from '@/utils/stores';

import { ProductCartItem } from './ProductCartItem';
import { AddToEstimateDialog } from '@/modules/estimate';

export const ProductCartList = () => {
  const t = useTranslations();

  const { cart, isLoading, isFetching, refetch } = useCart();
  const { getIsCartItemsSynced } = useCartStore();

  useEffect(() => {
    if (cart && !getIsCartItemsSynced(cart.cart_items)) {
      refetch();
    }
  }, [cart]);

  // `view_cart`: once for every opening of the page, with the cart as the server has it now
  const cartViewed = useRef(false);
  useEffect(() => {
    if (cartViewed.current || !cart || isFetching || !getIsCartItemsSynced(cart.cart_items)) return;
    cartViewed.current = true;
    if (cart.cart_items.length) void trackViewCart(cart.cart_items);
  }, [cart, isFetching]);

  const isAllChecked = cart?.cart_items.every((item) => item.is_checked);

  const postCartBulkMutation = useMutation({
    mutationFn: postCartBulk,
    meta: {
      invalidatesQuery: ['products', 'cart']
    }
  });

  const onToggleAll = () => {
    postCartBulkMutation.mutate({
      data: { is_checked: !isAllChecked }
    });
  };

  const onDeleteSelected = () => {
    const selected = cart?.cart_items.filter((item) => item.is_checked) ?? [];
    postCartBulkMutation.mutateAsync({ data: { is_delete: true } }).then(
      () => void trackRemovedFromCart(selected),
      () => {}
    );
  };

  const patchCartMutation = useMutation({
    mutationFn: patchCart,
    meta: {
      invalidatesQuery: ['products', 'cart']
    }
  });

  const onToggleProduct = (product: number, is_checked: boolean) => {
    patchCartMutation.mutate({
      data: { is_checked, product }
    });
  };

  if (isLoading) {
    return (
      <Card className='flex-1' variant='outline'>
        <CardHeader className='p-4'>
          <Skeleton className='h-4 w-32' />
        </CardHeader>
        <CardContent className='p-4 pt-0'>
          {Array.from({ length: 2 }).map((_, index) => (
            <div key={index} className='border-t py-4'>
              <Skeleton className='h-26 w-full' />
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  if (!cart?.cart_items.length) {
    return (
      <Card className='flex-1' variant='outline'>
        <CardHeader>
          <CardTitle className='font-semibold'>{t('Your cart is currently empty')}</CardTitle>
          <CardDescription>
            {t(
              'Promotions, special offers and reviews of the most interesting products on the main page will help you make your choice!'
            )}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild>
            <Link href='/'>{t('Go to the main page')}</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className='flex-1' variant='outline'>
      <CardHeader className='flex-row justify-between p-4'>
        <div className='flex items-center gap-2'>
          <Checkbox checked={isAllChecked} id='select-all' onCheckedChange={onToggleAll} />
          <Label htmlFor='select-all'>{t('Select all')}</Label>
          {cart.cart_items.some((item) => item.is_checked) && (
            <button
              className='text-muted-foreground hover:text-secondary flex items-center gap-1 px-2 text-sm'
              onClick={onDeleteSelected}
            >
              <Trash2Icon className='size-4' />
              {t('Delete selected')}
            </button>
          )}
        </div>
        <div className='flex items-center gap-2'>
          <AddToEstimateDialog>
            <Button size='sm' variant='outline'>
              {t('Save all to estimate')}
            </Button>
          </AddToEstimateDialog>
          <Spinner
            className='text-primary size-4'
            show={postCartBulkMutation.isPending || patchCartMutation.isPending}
          />
        </div>
      </CardHeader>
      <CardContent className='p-4 pt-0'>
        {cart.cart_items.map((item) => (
          <div key={item.id} className='flex items-center gap-2 border-t'>
            <ProductCartItem
              checked={item.is_checked}
              onCheckedChange={(checked) => onToggleProduct(item.product.id, checked)}
              product={item.product}
            />
          </div>
        ))}
      </CardContent>
    </Card>
  );
};
