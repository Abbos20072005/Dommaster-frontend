import { useMutation } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import React from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { postPromoCodeChecker } from '@/utils/api/requests';

interface Props {
  value: (PromoCodeChecker & { code: string }) | undefined;
  /** `undefined`: the applied code stopped working */
  onSuccess: (code: (PromoCodeChecker & { code: string }) | undefined) => void;
  addressId?: number;
  cartTotal?: number;
}

export const PromoCodeChecker = ({ value, onSuccess, addressId, cartTotal }: Props) => {
  const t = useTranslations();
  const [promoCodeInput, setPromoCodeInput] = React.useState<string>('');

  const postPromoCodeCheckerMutation = useMutation({
    mutationFn: postPromoCodeChecker,
    onSuccess: ({ data }, variables) => {
      onSuccess({ ...data.result, code: data.result.promocode ?? variables.data!.promocode });
    },
    meta: {
      invalidatesQuery: ['products', 'cart']
    },
    onError: () => {
      setPromoCodeInput('');
      onSuccess(undefined);
    }
  });
  const check = (promocode: string) =>
    postPromoCodeCheckerMutation.mutate({ data: { promocode, address_id: addressId } });

  // the conditions of a code depend on the cart and the address: ask again when they change
  React.useEffect(() => {
    if (value) check(value.code);
  }, [addressId, cartTotal]);

  const onSubmit = () => {
    if (!promoCodeInput) return;
    check(promoCodeInput);
  };

  return (
    <form
      className='relative flex items-center justify-between gap-2'
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <Input
        value={promoCodeInput}
        onChange={(e) => setPromoCodeInput(e.target.value)}
        placeholder={t('Promo code')}
      />
      <Button
        disabled={!promoCodeInput || value?.code === promoCodeInput}
        type='submit'
        isLoading={postPromoCodeCheckerMutation.isPending}
      >
        {t('Apply')}
      </Button>
    </form>
  );
};
