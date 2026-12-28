'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeftIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useParams } from 'next/navigation';
import React from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Link, useRouter } from '@/i18n/navigation';
import { trackEvent } from '@/lib/analytics';
import { cn } from '@/lib/utils';
import {
  deleteEstimate,
  deleteEstimateItem,
  deleteEstimateUsage,
  getEstimate,
  patchEstimate,
  patchEstimateItem,
  postEstimateToCart,
  postEstimateUsage,
  restoreEstimateItem,
  useRequestId
} from '@/modules/estimate';
import { useCheckoutStore } from '@/utils/stores';

import { EstimateItemCard, type ItemAction } from './EstimateItemCard';
import { EstimateTotalsList } from './EstimateTotals';

const FILTERS = {
  All: () => true,
  'Need to buy': (item: EstimateItem) => item.need > 0,
  'On site': (item: EstimateItem) => item.on_site > 0,
  'Used up': (item: EstimateItem) => item.used > 0 && item.on_site === 0
};

export const EstimateDetails = () => {
  const t = useTranslations();
  const router = useRouter();
  const queryClient = useQueryClient();
  const withRequestId = useRequestId();
  const { id: projectId, estimateId } = useParams<{ id: string; estimateId: string }>();
  const [filter, setFilter] = React.useState<keyof typeof FILTERS>('All');
  const [checked, setChecked] = React.useState<number[]>([]);
  const [ask, setAsk] = React.useState<{ item: EstimateItem; action: ItemAction } | null>(null);
  const [value, setValue] = React.useState('');
  const [result, setResult] = React.useState<EstimateToCart | null>(null);
  const checkout = useCheckoutStore();

  const query = useQuery({
    queryKey: ['pro', 'estimate', estimateId],
    staleTime: 0,
    queryFn: () => getEstimate(estimateId)
  });
  const estimate = query.data?.data.result;
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['pro'] });

  const undoUsage = useMutation({ mutationFn: deleteEstimateUsage, onSuccess: refresh });
  const restore = useMutation({
    mutationFn: (productId: number) => restoreEstimateItem(estimateId, productId),
    onSuccess: refresh
  });

  const toCart = useMutation({
    mutationFn: (ids?: number[]) => postEstimateToCart(estimateId, ids),
    onSuccess: ({ data }) => {
      trackEvent('estimate_to_cart');
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      // the checkout starts with this project and estimate
      checkout.setProjectId(Number(projectId));
      checkout.setEstimateId(Number(estimateId));
      setChecked([]);
      setResult(data.result);
    }
  });

  const usage = useMutation({
    mutationFn: ({
      productId,
      mode,
      quantity
    }: {
      productId: number;
      mode: EstimateUsage['mode'];
      quantity?: number;
    }) =>
      withRequestId([productId, mode, quantity], (request_id) =>
        postEstimateUsage(estimateId, productId, { mode, quantity, request_id })
      ),
    onSuccess: ({ data }, { productId, mode }) => {
      const { item, usage: mark } = data.result;
      trackEvent('estimate_mark_used', { mode });
      setAsk(null);
      refresh();
      const undo = mark
        ? { label: t('Undo'), onClick: () => undoUsage.mutate(mark.id) }
        : undefined;
      // «Tugadi» with something still to buy offers the cart
      if (mode === 'finished' && item && item.need > 0)
        toast.success(t('Marked'), {
          action: { label: t('To cart'), onClick: () => toCart.mutate([productId]) },
          cancel: undo
        });
      else toast.success(t('Marked'), { action: undo });
    }
  });

  const edit = useMutation({
    mutationFn: ({ productId, quantity }: { productId: number; quantity: number }) =>
      patchEstimateItem(estimateId, productId, quantity),
    onSuccess: () => {
      setAsk(null);
      refresh();
    }
  });

  const remove = useMutation({
    mutationFn: (productId: number) => deleteEstimateItem(estimateId, productId),
    onSuccess: (_, productId) => {
      refresh();
      toast.success(t('Removed from plan'), {
        action: { label: t('Restore'), onClick: () => restore.mutate(productId) }
      });
    }
  });

  const patch = useMutation({
    mutationFn: (data: { name?: string; status?: EstimateStatus }) =>
      patchEstimate(estimateId, data),
    onSuccess: () => {
      setRename(null);
      refresh();
    }
  });
  const [rename, setRename] = React.useState<string | null>(null);

  const destroy = useMutation({
    mutationFn: () => deleteEstimate(estimateId),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: ['pro', 'estimate', estimateId] });
      refresh();
      router.push(`/user/projects/${projectId}`);
    }
  });

  if (query.isLoading) return <Skeleton className='h-64 w-full rounded-xl' />;
  if (!estimate)
    return (
      <div className='grid justify-items-center gap-3 py-16' role='alert'>
        <span className='text-xl font-bold'>{t('Could not load estimate')}</span>
        <Button asChild>
          <Link href={`/user/projects/${projectId}`}>{t('Back to project')}</Link>
        </Button>
      </div>
    );

  const locked = estimate.status === 'archived';
  const items = estimate.items.filter(FILTERS[filter]);
  const needed = estimate.items.filter((item) => item.need > 0);

  const onAction = (item: EstimateItem, action: ItemAction) => {
    if (action === 'remove') return remove.mutate(item.product.id);
    // «Tugadi»: the server knows how much was bought; only a thing not bought here is asked
    if (action === 'finished' && item.bought > 0)
      return usage.mutate({ productId: item.product.id, mode: 'finished' });
    setValue(action === 'plan' ? String(item.plan) : '');
    setAsk({ item, action });
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const quantity = Number(value.replace(',', '.'));
    if (!ask || !(quantity > 0)) return;
    const productId = ask.item.product.id;
    if (ask.action === 'plan') edit.mutate({ productId, quantity });
    else
      usage.mutate({
        productId,
        quantity,
        mode: ask.action === 'finished' ? 'finished' : 'partial'
      });
  };

  return (
    <div className='grid gap-4 px-4 md:px-0'>
      <Link
        className='text-muted-foreground flex items-center gap-1 text-sm'
        href={`/user/projects/${projectId}`}
      >
        <ArrowLeftIcon className='size-4' />
        {t('Back to project')}
      </Link>

      {rename === null ? (
        <h1 className='text-2xl font-bold'>{estimate.name}</h1>
      ) : (
        <form
          className='flex gap-2'
          onSubmit={(event) => {
            event.preventDefault();
            if (rename.trim()) patch.mutate({ name: rename.trim() });
          }}
        >
          <Input
            aria-label={t('Estimate name')}
            maxLength={100}
            value={rename}
            onChange={(event) => setRename(event.target.value)}
          />
          <Button isLoading={patch.isPending} type='submit'>
            {t('Save')}
          </Button>
        </form>
      )}

      <div className='flex flex-wrap gap-2'>
        {!locked && (
          <>
            <Button size='sm' variant='outline' onClick={() => setRename(estimate.name)}>
              {t('Rename')}
            </Button>
            {estimate.status === 'active' && (
              <Button
                size='sm'
                variant='outline'
                onClick={() => patch.mutate({ status: 'completed' })}
              >
                {t('Mark completed')}
              </Button>
            )}
          </>
        )}
        <Button
          size='sm'
          variant='outline'
          onClick={() => patch.mutate({ status: locked ? 'active' : 'archived' })}
        >
          {locked ? t('Reopen') : t('To archive')}
        </Button>
        <Button
          size='sm'
          variant='ghost'
          onClick={() => window.confirm(t('Delete estimate confirm')) && destroy.mutate()}
        >
          {t('Delete')}
        </Button>
      </div>

      <section className='border-border rounded-xl border bg-white p-4 md:p-6'>
        <EstimateTotalsList totals={estimate.totals} />
      </section>

      {!estimate.items.length ? (
        <div className='grid justify-items-center gap-3 py-10 text-center'>
          <p className='text-muted-foreground'>{t('Empty estimate')}</p>
          <Button asChild>
            <Link href='/catalog'>{t('Go to catalog')}</Link>
          </Button>
        </div>
      ) : (
        <>
          <div className='flex flex-wrap gap-2'>
            {(Object.keys(FILTERS) as (keyof typeof FILTERS)[]).map((key) => (
              <button
                aria-pressed={filter === key}
                className={cn(
                  'rounded-full border px-4 py-1.5 text-sm',
                  filter === key && 'border-primary bg-primary/5 font-semibold'
                )}
                key={key}
                type='button'
                onClick={() => setFilter(key)}
              >
                {t(key)}
              </button>
            ))}
          </div>

          {!!needed.length && !locked && (
            <div className='flex flex-wrap gap-2'>
              <Button isLoading={toCart.isPending} onClick={() => toCart.mutate(undefined)}>
                {t('All to cart')}
              </Button>
              {!!checked.length && (
                <Button variant='outline' onClick={() => toCart.mutate(checked)}>
                  {t('Selected to cart', { count: checked.length })}
                </Button>
              )}
            </div>
          )}

          <div className='grid gap-3'>
            {items.map((item) => (
              <EstimateItemCard
                checked={checked.includes(item.product.id)}
                estimateId={estimateId}
                item={item}
                key={item.product.id}
                locked={locked}
                onAction={(action) => onAction(item, action)}
                onCheck={(on) =>
                  setChecked((list) =>
                    on ? [...list, item.product.id] : list.filter((i) => i !== item.product.id)
                  )
                }
              />
            ))}
          </div>
        </>
      )}

      <Dialog open={!!ask} onOpenChange={(open) => !open && setAsk(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {ask?.action === 'plan' ? t('Plan quantity') : t('How much used')}
            </DialogTitle>
            <DialogDescription>{ask?.item.product.name}</DialogDescription>
          </DialogHeader>
          <form className='flex gap-2' onSubmit={submit}>
            <Input
              autoFocus
              aria-label={t('Quantity')}
              inputMode='decimal'
              value={value}
              onChange={(event) => setValue(event.target.value)}
            />
            <Button isLoading={usage.isPending || edit.isPending} type='submit'>
              {t('Save')}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!result} onOpenChange={(open) => !open && setResult(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {t('Added to cart count', { count: result?.added.length ?? 0 })}
            </DialogTitle>
          </DialogHeader>
          <ul className='grid gap-1 text-sm'>
            {result?.added
              .filter((item) => item.partial)
              .map((item) => (
                <li key={item.product_id}>
                  {item.name}: {t('Only in stock', { count: item.quantity })}
                </li>
              ))}
            {result?.skipped.map((item) => (
              <li className='text-muted-foreground' key={item.product_id}>
                {item.name}: {t(`skipReasons.${item.reason}`)}
              </li>
            ))}
          </ul>
          <Button asChild>
            <Link href='/cart'>{t('To cart')}</Link>
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
};
