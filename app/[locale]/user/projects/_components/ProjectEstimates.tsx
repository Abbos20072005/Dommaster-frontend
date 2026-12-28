'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import React from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Link } from '@/i18n/navigation';
import { trackEvent } from '@/lib/analytics';
import { getProjectEstimates, postEstimate } from '@/modules/estimate';
import { formatMoney } from '@/modules/pro';

import { EstimateTotalsList } from './EstimateTotals';

export const ProjectEstimates = ({ projectId, locked }: { projectId: string; locked: boolean }) => {
  const t = useTranslations();
  const queryClient = useQueryClient();
  const [archived, setArchived] = React.useState(false);
  const [name, setName] = React.useState('');

  const query = useQuery({
    queryKey: ['pro', 'estimates', projectId],
    staleTime: 0,
    queryFn: () => getProjectEstimates(projectId)
  });
  const data = query.data?.data.result;
  const estimates = (data?.estimates ?? []).filter(
    (item) => (item.status === 'archived') === archived
  );

  const createMutation = useMutation({
    mutationFn: () => postEstimate(projectId, name.trim()),
    onSuccess: () => {
      trackEvent('estimate_create');
      setName('');
      queryClient.invalidateQueries({ queryKey: ['pro'] });
    }
  });

  if (query.isLoading) return <Skeleton className='h-32 w-full rounded-xl' />;
  if (!data) return null;

  return (
    <section className='border-border grid gap-4 rounded-xl border bg-white p-4 md:p-6'>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <h2 className='text-[17px] leading-6 font-bold'>{t('Estimates')}</h2>
        <Button size='sm' variant='ghost' onClick={() => setArchived(!archived)}>
          {archived ? t('Active estimates') : t('Archive')}
        </Button>
      </div>

      <EstimateTotalsList totals={data.totals} />
      <p className='text-muted-foreground text-[13px]'>
        {t('Without estimate')}: {formatMoney(data.totals.without_estimate)} {t('sum')} ·{' '}
        {t('Delivery cost')}: {formatMoney(data.totals.delivery)} {t('sum')} · {t('Total bought')}:{' '}
        {formatMoney(data.totals.total_purchased)} {t('sum')}
      </p>

      <div className='grid'>
        {estimates.map((item) => (
          <Link
            className='hover:bg-muted/50 flex items-center justify-between gap-3 border-t border-[#EDF0F5] py-3'
            href={`/user/projects/${projectId}/estimates/${item.id}`}
            key={item.id}
          >
            <span className='grid min-w-0'>
              <span className='truncate font-semibold'>{item.name}</span>
              <span className='text-muted-foreground text-[13px]'>
                {t('Bought percent', { percent: item.totals.purchased_percent })}
                {item.status === 'completed' && ` · ${t('Completed')}`}
              </span>
            </span>
            <span className='font-bold whitespace-nowrap tabular-nums'>
              {formatMoney(item.totals.expected)} {t('sum')}
            </span>
          </Link>
        ))}
        {!estimates.length && (
          <p className='text-muted-foreground py-3 text-sm'>{t('No estimates')}</p>
        )}
      </div>

      {!archived && !locked && (
        <form
          className='flex gap-2'
          onSubmit={(event) => {
            event.preventDefault();
            if (name.trim()) createMutation.mutate();
          }}
        >
          <Input
            aria-label={t('Estimate name')}
            maxLength={100}
            placeholder={t('Estimate name')}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <Button disabled={!name.trim()} isLoading={createMutation.isPending} type='submit'>
            {t('New estimate')}
          </Button>
        </form>
      )}
    </section>
  );
};
