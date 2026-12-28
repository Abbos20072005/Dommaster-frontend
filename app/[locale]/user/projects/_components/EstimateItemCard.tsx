import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import React from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { useFormatDate } from '@/hooks';
import { Link } from '@/i18n/navigation';
import { productHref } from '@/lib/urls';
import { deleteEstimateUsage, getEstimateUsages } from '@/modules/estimate';
import { formatMoney } from '@/modules/pro';

export type ItemAction = 'finished' | 'partial' | 'plan' | 'remove';

interface Props {
  checked: boolean;
  estimateId: string;
  item: EstimateItem;
  locked: boolean;
  onAction: (action: ItemAction) => void;
  onCheck: (checked: boolean) => void;
}

export const EstimateItemCard = ({
  checked,
  estimateId,
  item,
  locked,
  onAction,
  onCheck
}: Props) => {
  const t = useTranslations();
  const [history, setHistory] = React.useState(false);
  const { product } = item;
  const numbers = [
    ['Plan sum', item.plan],
    ['Bought sum', item.bought],
    ['Used sum', item.used],
    ['Left on site', item.on_site],
    ['Need to buy', item.need]
  ] as const;

  return (
    <article className='border-border grid gap-3 rounded-xl border bg-white p-4'>
      <div className='flex gap-3'>
        {item.need > 0 && !locked && (
          <Checkbox
            aria-label={product.name}
            checked={checked}
            onCheckedChange={(on) => onCheck(on === true)}
          />
        )}
        <span className='relative size-14 shrink-0'>
          {product.image && (
            <Image fill alt='' className='object-contain' sizes='56px' src={product.image} />
          )}
        </span>
        <div className='grid min-w-0 flex-1 content-start gap-1'>
          <Link className='hover:text-primary line-clamp-2 text-sm' href={productHref(product)}>
            {product.name}
          </Link>
          {item.comment && (
            <span className='text-muted-foreground text-[13px]'>{item.comment}</span>
          )}
          <div className='flex flex-wrap gap-1'>
            {item.price_changed && <Badge variant='outline'>{t('Price changed')}</Badge>}
            {!item.available && <Badge variant='outline'>{t('Not on sale')}</Badge>}
            {!item.in_plan && <Badge variant='outline'>{t('Not in plan')}</Badge>}
          </div>
        </div>
        <span className='text-sm font-bold whitespace-nowrap tabular-nums'>
          {formatMoney(item.sums.expected)} {t('sum')}
        </span>
      </div>

      <dl className='grid grid-cols-3 gap-2 text-sm md:grid-cols-5'>
        {numbers.map(([label, value]) => (
          <div key={label}>
            <dt className='text-muted-foreground text-xs'>{t(label)}</dt>
            <dd className='font-semibold tabular-nums'>{value}</dd>
          </div>
        ))}
      </dl>

      <div className='flex flex-wrap gap-2'>
        {!locked && (
          <>
            <Button size='sm' onClick={() => onAction('partial')}>
              {t('Used action')}
            </Button>
            <Button size='sm' variant='outline' onClick={() => onAction('finished')}>
              {t('Finished action')}
            </Button>
            <Button size='sm' variant='ghost' onClick={() => onAction('plan')}>
              {t('Plan quantity')}
            </Button>
            {item.in_plan && (
              <Button size='sm' variant='ghost' onClick={() => onAction('remove')}>
                {t('Remove')}
              </Button>
            )}
          </>
        )}
        <Button size='sm' variant='ghost' onClick={() => setHistory(!history)}>
          {t('History')}
        </Button>
      </div>

      {history && <History estimateId={estimateId} locked={locked} productId={product.id} />}
    </article>
  );
};

const History = ({
  estimateId,
  locked,
  productId
}: {
  estimateId: string;
  locked: boolean;
  productId: number;
}) => {
  const t = useTranslations();
  const formatDate = useFormatDate();
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ['pro', 'usages', estimateId, productId],
    staleTime: 0,
    queryFn: () => getEstimateUsages(estimateId, productId)
  });
  const undo = useMutation({
    mutationFn: deleteEstimateUsage,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pro'] })
  });
  const marks = query.data?.data.result.content;

  return (
    <ul className='grid gap-1 border-t border-[#EDF0F5] pt-2 text-[13px]'>
      {query.isSuccess && !marks?.length && <li>{t('No marks')}</li>}
      {marks?.map((mark) => (
        <li className='flex items-center justify-between gap-2' key={mark.id}>
          <span className={mark.canceled_at ? 'text-muted-foreground line-through' : undefined}>
            {formatDate(mark.created_at, 'dd MMM yyyy, HH:mm')} · {mark.quantity}
          </span>
          {!mark.canceled_at && !locked && (
            <Button size='sm' variant='link' onClick={() => undo.mutate(mark.id)}>
              {t('Undo')}
            </Button>
          )}
        </li>
      ))}
    </ul>
  );
};
