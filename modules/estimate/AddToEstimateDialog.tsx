'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import React from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { useRouter } from '@/i18n/navigation';
import { trackEvent } from '@/lib/analytics';
import { AuthDialog, useAuth } from '@/modules/auth';
import { ProjectFormDialog } from '@/modules/pro';
import { getProProjects } from '@/utils/api/requests';

import { getProjectEstimates, postEstimate, postProjectEstimateItems } from './api';
import { useRequestId } from './useRequestId';

const LAST_KEY = 'estimate-last';
const NEW = 'new';
/** no estimate yet: the server makes the main one */
const MAIN = 'main';

interface Props {
  /** the product to add; without it the whole cart is saved */
  product?: { id: number; unit?: string };
  /** the button that opens the window */
  children: React.ReactElement<{ onClick?: () => void }>;
}

const readLast = (): { estimateId?: number; projectId?: number } => {
  try {
    return JSON.parse(localStorage.getItem(LAST_KEY) ?? '{}');
  } catch {
    return {};
  }
};

export const AddToEstimateDialog = ({ product, children }: Props) => {
  const { user } = useAuth();
  const [open, setOpen] = React.useState(false);
  // a guest signs in first and comes back to this window
  const [wanted, setWanted] = React.useState(false);

  React.useEffect(() => {
    if (!user || !wanted) return;
    setWanted(false);
    setOpen(true);
  }, [user, wanted]);

  if (!user)
    return (
      <AuthDialog asChild>
        {React.cloneElement(children, { onClick: () => setWanted(true) })}
      </AuthDialog>
    );

  return (
    <>
      {React.cloneElement(children, { onClick: () => setOpen(true) })}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <Form product={product} onDone={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    </>
  );
};

const Form = ({ product, onDone }: Pick<Props, 'product'> & { onDone: () => void }) => {
  const t = useTranslations();
  const router = useRouter();
  const queryClient = useQueryClient();
  const withRequestId = useRequestId();
  const [last] = React.useState(readLast);
  const [projectChoice, setProject] = React.useState(last.projectId);
  const [estimateChoice, setEstimate] = React.useState(last.estimateId?.toString());
  const [name, setName] = React.useState('');
  const [quantity, setQuantity] = React.useState('1');
  const decimals = product?.unit === 'm' || product?.unit === 'kg';

  const projectsQuery = useQuery({
    queryKey: ['pro', 'projects', 'active'],
    staleTime: 0,
    queryFn: () => getProProjects({ status: 'active' })
  });
  const projects = projectsQuery.data?.data.result ?? [];
  const projectId = projects.some((item) => item.id === projectChoice)
    ? projectChoice
    : projects[0]?.id;

  const estimatesQuery = useQuery({
    queryKey: ['pro', 'estimates', String(projectId)],
    enabled: !!projectId,
    staleTime: 0,
    queryFn: () => getProjectEstimates(projectId!)
  });
  const estimates = (estimatesQuery.data?.data.result.estimates ?? []).filter(
    (item) => item.status !== 'archived'
  );
  const estimate =
    estimateChoice === NEW || estimates.some((item) => String(item.id) === estimateChoice)
      ? estimateChoice!
      : (estimates[0]?.id.toString() ?? MAIN);

  const amount = Number(quantity.replace(',', '.'));
  const valid =
    !!projectId &&
    estimatesQuery.isSuccess &&
    (estimate !== NEW || !!name.trim()) &&
    (!product || (amount > 0 && (decimals || Number.isInteger(amount))));

  const saveMutation = useMutation({
    mutationFn: async () => {
      let estimateId = estimate === MAIN ? undefined : Number(estimate);
      if (estimate === NEW) {
        estimateId = (await postEstimate(projectId!, name.trim())).data.result.id;
        trackEvent('estimate_create');
        // a repeat after an error adds into the estimate that is made already
        setEstimate(String(estimateId));
      }
      const body: EstimateItemsBody = {
        estimate_id: estimateId,
        ...(product
          ? { items: [{ product_id: product.id, quantity: amount }] }
          : { from_cart: true })
      };
      return withRequestId([projectId, body], (request_id) =>
        postProjectEstimateItems(projectId!, { ...body, request_id })
      );
    },
    onSuccess: ({ data }) => {
      const { estimate: saved, skipped } = data.result;
      localStorage.setItem(LAST_KEY, JSON.stringify({ projectId, estimateId: saved.id }));
      trackEvent('estimate_add_item');
      queryClient.invalidateQueries({ queryKey: ['pro'] });
      toast.success(t('Saved to estimate', { name: saved.name }), {
        description: skipped.length
          ? t('Not added', { names: skipped.map((item) => item.name).join(', ') })
          : undefined,
        action: {
          label: t('Open estimate'),
          onClick: () => router.push(`/user/projects/${projectId}/estimates/${saved.id}`)
        }
      });
      onDone();
    }
  });

  return (
    <form
      className='grid gap-4'
      onSubmit={(event) => {
        event.preventDefault();
        if (valid) saveMutation.mutate();
      }}
    >
      <DialogHeader>
        <DialogTitle>{product ? t('To estimate') : t('Save all to estimate')}</DialogTitle>
      </DialogHeader>

      <div className='grid gap-1.5'>
        <Label>{t('Project')}</Label>
        {!!projects.length && (
          <Select value={String(projectId)} onValueChange={(value) => setProject(Number(value))}>
            <SelectTrigger className='w-full'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {projects.map((item) => (
                <SelectItem key={item.id} value={String(item.id)}>
                  {item.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        <ProjectFormDialog onSaved={(project) => setProject(project.id)}>
          <Button className='justify-self-start px-0' type='button' variant='link'>
            {t('New project')}
          </Button>
        </ProjectFormDialog>
      </div>

      {!!projectId && (
        <div className='grid gap-1.5'>
          <Label>{t('Estimate')}</Label>
          <Select value={estimate} onValueChange={setEstimate}>
            <SelectTrigger className='w-full'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {!estimates.length && <SelectItem value={MAIN}>{t('Main estimate')}</SelectItem>}
              {estimates.map((item) => (
                <SelectItem key={item.id} value={String(item.id)}>
                  {item.name}
                </SelectItem>
              ))}
              <SelectItem value={NEW}>{t('New estimate')}</SelectItem>
            </SelectContent>
          </Select>
          {estimate === NEW && (
            <Input
              aria-label={t('Estimate name')}
              maxLength={100}
              placeholder={t('Estimate name')}
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          )}
        </div>
      )}

      {product && (
        <div className='grid gap-1.5'>
          <Label htmlFor='estimate-quantity'>{t('Quantity')}</Label>
          <Input
            id='estimate-quantity'
            inputMode={decimals ? 'decimal' : 'numeric'}
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
          />
        </div>
      )}

      <Button disabled={!valid} isLoading={saveMutation.isPending} type='submit'>
        {t('Save')}
      </Button>
    </form>
  );
};
