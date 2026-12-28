import { useTranslations } from 'next-intl';

import { cn } from '@/lib/utils';
import { formatMoney } from '@/modules/pro';

/** The sums of a project or of one estimate, as the server counted them. */
export const EstimateTotalsList = ({ totals }: { totals: EstimateTotals }) => {
  const t = useTranslations();
  const diff = Number(totals.diff);
  const rows = [
    ['Plan sum', totals.plan],
    ['Bought sum', totals.purchased],
    ['Used sum', totals.used],
    ['Left on site', totals.leftover],
    ['Need to buy', totals.need],
    ['Expected total', totals.expected]
  ] as const;

  return (
    <dl className='grid grid-cols-2 gap-3 md:grid-cols-4'>
      {rows.map(([label, value]) => (
        <div className='grid gap-0.5' key={label}>
          <dt className='text-muted-foreground text-[13px]'>{t(label)}</dt>
          <dd className='font-bold tabular-nums'>
            {formatMoney(value)} {t('sum')}
          </dd>
        </div>
      ))}
      <div className='grid gap-0.5'>
        <dt className='text-muted-foreground text-[13px]'>{t('Plan difference')}</dt>
        <dd className={cn('font-bold tabular-nums', diff > 0 && 'text-destructive')}>
          {diff > 0 && '+'}
          {formatMoney(totals.diff)} {t('sum')}
        </dd>
      </div>
    </dl>
  );
};
