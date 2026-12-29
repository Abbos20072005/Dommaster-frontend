'use client';

import { useMutation } from '@tanstack/react-query';
import { ArrowRightToLineIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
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
import { usePathname } from '@/i18n/navigation';
import { useAuth } from '@/modules/auth';

import { postProfession, postProfessionSkip } from './api';
import { trackProfession, useProfessions, useSaveUser } from './hooks';
import { ProfessionOptions } from './ProfessionOptions';
import { ORDERED_FLAG } from './constants';

/**
 * «Siz kimsiz?» (BLD-793): the server says when to ask (`ask_profession`). Not in the cart or the
 * checkout: a customer who came to order finishes first. Closing the window is skipping.
 */
export const ProfessionDialog = () => {
  const t = useTranslations();
  const pathname = usePathname();
  const { user } = useAuth();
  const saveUser = useSaveUser();
  // answered in this visit: the window must not come back while the profile is read again
  const [done, setDone] = React.useState(false);

  const ask = !!user?.ask_profession && !/^\/(cart|checkout)(\/|$)/.test(pathname);
  const professions = useProfessions(ask);
  const open = ask && !done && !!professions.length;

  const source = () => (sessionStorage.getItem(ORDERED_FLAG) ? 'after_order' : 'login');

  React.useEffect(() => {
    if (open) trackProfession('profession_prompt_view', '', source());
  }, [open]);

  const selectMutation = useMutation({
    mutationFn: postProfession,
    onSuccess: (response, { profession, source }) => {
      setDone(true);
      saveUser(response);
      trackProfession('profession_select', profession, source);
      toast.success(t('Profession saved'));
    }
  });
  const skipMutation = useMutation({ mutationFn: postProfessionSkip, onSuccess: saveUser });

  const skip = () => {
    setDone(true);
    trackProfession('profession_skip', 'skipped', source());
    skipMutation.mutate();
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && skip()}>
      <DialogContent className='max-h-[90dvh] overflow-y-auto'>
        <DialogHeader>
          <DialogTitle>{t('Who are you')}</DialogTitle>
          <DialogDescription>{t('Who are you note')}</DialogDescription>
        </DialogHeader>
        <ProfessionOptions
          disabled={selectMutation.isPending}
          professions={professions}
          onSelect={(profession) => selectMutation.mutate({ profession, source: source() })}
        />
        <Button variant='ghost' onClick={skip}>
          <ArrowRightToLineIcon />
          {t('Skip')}
        </Button>
      </DialogContent>
    </Dialog>
  );
};
