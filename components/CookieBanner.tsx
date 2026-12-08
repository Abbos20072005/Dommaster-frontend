'use client';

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
import { Switch } from '@/components/ui/switch';
import { Link } from '@/i18n/navigation';
import { type Consent, onOpenCookieSettings, setConsent, useConsent } from '@/lib/consent';

const NOTHING: Consent = { analytics: false, ads: false };

/**
 * BLD-575: the banner of the first visit and the window of the cookie settings. The banner of a
 * visitor who has not chosen is already in the HTML of the server (BLD-645): drawn only after the
 * scripts, its text was the largest paint of a phone, some 3 seconds late.
 */
export const CookieBanner = ({ chosen }: { chosen: boolean }) => {
  const t = useTranslations('cookie');
  const consent = useConsent();
  const [open, setOpen] = React.useState(false);
  const [draft, setDraft] = React.useState<Consent>(NOTHING);

  const openSettings = React.useCallback(() => {
    setDraft(consent ?? NOTHING);
    setOpen(true);
  }, [consent]);

  React.useEffect(() => onOpenCookieSettings(openSettings), [openSettings]);

  const choose = (next: Consent) => {
    setOpen(false);
    setConsent(next);
    toast.success(t('saved'));
  };

  const categories = [
    { key: 'necessary', checked: true, locked: true },
    { key: 'analytics', checked: draft.analytics, locked: false },
    { key: 'ads', checked: draft.ads, locked: false }
  ] as const;

  return (
    <>
      {(consent === null || (consent === undefined && !chosen)) && !open && (
        <section
          data-nosnippet
          aria-label={t('title')}
          className='bg-background fixed inset-x-0 bottom-[4.75rem] z-[70] border-t px-4 py-4 shadow-[0_-8px_30px_rgba(15,22,32,0.16)] md:bottom-0'
        >
          <div className='mx-auto flex max-w-6xl flex-col gap-3 lg:flex-row lg:items-center lg:gap-6'>
            <div className='min-w-0 flex-1 text-sm'>
              <p className='mb-1 font-semibold'>{t('title')}</p>
              <p className='text-muted-foreground leading-5'>
                {t('text')}{' '}
                <Link className='text-primary underline' href='/privacy'>
                  {t('privacy')}
                </Link>
              </p>
            </div>
            {/* accepting and refusing look the same */}
            <div className='grid grid-cols-2 gap-2 sm:flex'>
              <Button onClick={() => choose({ analytics: true, ads: true })}>
                {t('acceptAll')}
              </Button>
              <Button onClick={() => choose(NOTHING)}>{t('reject')}</Button>
              <Button className='col-span-2' variant='outline' onClick={openSettings}>
                {t('settings')}
              </Button>
            </div>
          </div>
        </section>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className='max-h-[92dvh] overflow-y-auto sm:max-w-md'>
          <DialogHeader>
            <DialogTitle className='pr-6'>{t('settingsTitle')}</DialogTitle>
            <DialogDescription>{t('settingsText')}</DialogDescription>
          </DialogHeader>

          <div className='grid gap-4'>
            {categories.map(({ key, checked, locked }) => (
              <label className='flex items-start justify-between gap-4' key={key}>
                <span className='grid gap-1 text-sm'>
                  <span className='font-medium'>{t(`${key}.title`)}</span>
                  <span className='text-muted-foreground text-xs leading-4'>
                    {t(`${key}.text`)}
                  </span>
                  {locked && <span className='text-xs font-medium'>{t('alwaysOn')}</span>}
                </span>
                <Switch
                  checked={checked}
                  disabled={locked}
                  onCheckedChange={(value) => {
                    if (key !== 'necessary') setDraft((state) => ({ ...state, [key]: value }));
                  }}
                />
              </label>
            ))}
          </div>

          <div className='grid grid-cols-2 gap-3'>
            <Button variant='outline' onClick={() => setOpen(false)}>
              {t('cancel')}
            </Button>
            <Button onClick={() => choose(draft)}>{t('save')}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
