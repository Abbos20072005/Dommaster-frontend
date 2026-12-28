import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { getProjectEstimates } from '@/modules/estimate';
import { postProOrderLink } from '@/utils/api/requests';

interface Props {
  item: ProProjectItem;
  projectId: string;
}

/** The estimate a purchase belongs to; choosing another one moves it (BLD-797). */
export const MoveToEstimate = ({ item, projectId }: Props) => {
  const t = useTranslations();
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ['pro', 'estimates', projectId],
    queryFn: () => getProjectEstimates(projectId)
  });
  const estimates = (query.data?.data.result.estimates ?? []).filter(
    (estimate) => estimate.status !== 'archived' || estimate.id === item.estimate?.id
  );

  const moveMutation = useMutation({
    mutationFn: (estimateId: number | null) =>
      postProOrderLink({
        orderId: item.order_id,
        data: { project_id: Number(projectId), item_ids: [item.id], estimate_id: estimateId }
      }),
    onSuccess: () => {
      toast.success(t('Project saved'));
      queryClient.invalidateQueries({ queryKey: ['pro'] });
    }
  });

  if (!estimates.length) return null;

  return (
    <select
      aria-label={t('Estimate')}
      className='border-border h-8 max-w-60 rounded-md border bg-white px-2 text-[13px]'
      disabled={moveMutation.isPending}
      value={item.estimate?.id ?? ''}
      onChange={(event) =>
        moveMutation.mutate(event.target.value ? Number(event.target.value) : null)
      }
    >
      <option value=''>{t('Without estimate')}</option>
      {estimates.map((estimate) => (
        <option key={estimate.id} value={estimate.id}>
          {estimate.name}
        </option>
      ))}
    </select>
  );
};
