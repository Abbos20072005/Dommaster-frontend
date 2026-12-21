'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { CheckIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import React from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { useAuth } from '@/modules/auth';
import { postCustomerRole } from '@/utils/api/requests';

const TYPES: { role: UserRole; title: string; note: string }[] = [
  { role: 'user', title: 'Regular customer', note: 'Regular customer note' },
  { role: 'prorab', title: 'PRO customer', note: 'PRO customer note' }
];

/** «Hisob turi»: the customer is a regular one or PRO (a builder); the change is confirmed first. */
export const AccountType = () => {
  const t = useTranslations();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [next, setNext] = React.useState<UserRole | null>(null);

  const current: UserRole = user?.role === 'prorab' ? 'prorab' : 'user';

  const changeMutation = useMutation({
    mutationFn: postCustomerRole,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
      setNext(null);
      toast.success(t('Account type changed'));
    },
    onError: (error) => {
      setNext(null);
      // 429: three changes a day
      toast.error(
        isAxiosError(error) && error.response?.status === 429
          ? t('Account type limit')
          : t('Account type failed')
      );
    }
  });

  const nextTitle = TYPES.find((type) => type.role === next)?.title;

  return (
    <>
      <div className='grid gap-3 sm:grid-cols-2' role='radiogroup' aria-label={t('Account type')}>
        {TYPES.map((type) => {
          const active = type.role === current;
          return (
            <button
              aria-checked={active}
              className={cn(
                'relative grid content-start gap-1 rounded-xl border p-4 text-left transition',
                active ? 'border-primary bg-primary/5' : 'hover:border-primary/50 border-[#CBD2DB]'
              )}
              disabled={!user || changeMutation.isPending}
              key={type.role}
              role='radio'
              type='button'
              onClick={() => !active && setNext(type.role)}
            >
              <span className='text-[15px] font-bold'>{t(type.title)}</span>
              <span className='text-muted-foreground text-[13px] leading-[18px]'>
                {t(type.note)}
              </span>
              {active && <CheckIcon className='text-primary absolute top-3 right-3 size-5' />}
            </button>
          );
        })}
      </div>

      <Dialog open={next !== null} onOpenChange={(open) => !open && setNext(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('Change account type title')}</DialogTitle>
            <DialogDescription>
              {t('Change account type text', { type: nextTitle ? t(nextTitle) : '' })}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant='outline' onClick={() => setNext(null)}>
              {t('Cancel')}
            </Button>
            <Button
              isLoading={changeMutation.isPending}
              onClick={() =>
                next && changeMutation.mutate({ data: { role: next, platform: 'site' } })
              }
            >
              {t('Confirm')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
