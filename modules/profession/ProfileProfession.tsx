'use client';

import { useMutation } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import React from 'react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { useAuth } from '@/modules/auth';
import { patchMe } from '@/utils/api/requests';

import { deleteProfession, postProfession } from './api';
import { trackProfession, useProfessions, useSaveUser } from './hooks';
import { ProfessionOptions } from './ProfessionOptions';

/** «Faoliyat turim» and the consent to advertising, in the profile (BLD-793). */
export const ProfileProfession = () => {
  const t = useTranslations();
  const { user } = useAuth();
  const saveUser = useSaveUser();
  const professions = useProfessions(!!user);
  const [picking, setPicking] = React.useState(false);
  // a PRO who takes another trade (or none) loses PRO: asked once before it is done
  const [losingPro, setLosingPro] = React.useState<{ code: string | null } | null>(null);
  const current = user?.profession;

  const close = () => {
    setPicking(false);
    setLosingPro(null);
  };

  const changeMutation = useMutation({
    mutationFn: (code: string | null) =>
      code ? postProfession({ profession: code, source: 'profile' }) : deleteProfession(),
    onSuccess: (response, code) => {
      saveUser(response);
      if (code) trackProfession('profession_select', code, 'profile');
      close();
    },
    onError: close
  });

  const consentMutation = useMutation({ mutationFn: patchMe, onSuccess: saveUser });

  const change = (code: string | null) => {
    if (code === current?.code) return close();
    if (user?.role === 'prorab' && code !== 'prorab') return setLosingPro({ code });
    changeMutation.mutate(code);
  };

  if (!user) return null;

  return (
    <div className='mt-3 grid gap-3'>
      {(current || !!professions.length) && (
        <div className='flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#CBD2DB] p-4'>
          <div>
            <p className='text-muted-foreground text-[13px]'>{t('My profession')}</p>
            <p className='font-bold'>{current?.name ?? t('Profession not chosen')}</p>
          </div>
          <div className='flex gap-2'>
            {!!professions.length && (
              <Button variant='outline' onClick={() => setPicking(true)}>
                {current ? t('Change') : t('Choose')}
              </Button>
            )}
            {current && (
              <Button
                isLoading={changeMutation.isPending && !picking && !losingPro}
                variant='ghost'
                onClick={() => change(null)}
              >
                {t('Remove')}
              </Button>
            )}
          </div>
        </div>
      )}

      <label className='flex items-start justify-between gap-3 rounded-xl border border-[#CBD2DB] p-4'>
        <span className='grid gap-1'>
          <span className='text-sm font-medium'>{t('Marketing consent')}</span>
          <span className='text-muted-foreground text-[13px]'>{t('Marketing consent note')}</span>
        </span>
        <Switch
          checked={!!user.marketing_consent}
          disabled={consentMutation.isPending}
          onCheckedChange={(marketing_consent) =>
            consentMutation.mutate({ data: { marketing_consent } })
          }
        />
      </label>

      <Dialog open={picking && !losingPro} onOpenChange={(open) => !open && close()}>
        <DialogContent className='max-h-[90dvh] overflow-y-auto'>
          <DialogHeader>
            <DialogTitle>{t('Who are you')}</DialogTitle>
            <DialogDescription>{t('Who are you note')}</DialogDescription>
          </DialogHeader>
          <ProfessionOptions
            current={current?.code}
            disabled={changeMutation.isPending}
            professions={professions}
            onSelect={change}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={!!losingPro} onOpenChange={(open) => !open && close()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('PRO off title')}</DialogTitle>
            <DialogDescription>{t('PRO off text')}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant='outline' onClick={close}>
              {t('Cancel')}
            </Button>
            <Button
              isLoading={changeMutation.isPending}
              onClick={() => losingPro && changeMutation.mutate(losingPro.code)}
            >
              {t('Confirm')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
