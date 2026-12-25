'use client';

import { useQueryClient } from '@tanstack/react-query';
import dynamic from 'next/dynamic';
import { useTranslations } from 'next-intl';
import React from 'react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { useSessionStore } from '@/utils/api/sessionStore';

// loaded when wanted, as in the window of the header (BLD-395)
const LoginForm = dynamic(() =>
  import('@/modules/auth/AuthDialog/components/LoginForm').then((module) => module.LoginForm)
);
const VerifyForm = dynamic(() =>
  import('@/modules/auth/AuthDialog/components/VerifyForm').then((module) => module.VerifyForm)
);

const SEEN_KEY = 'relogin_notice_seen';

/**
 * The window for a customer whose old account was not restored (BLD-772): the browser kept the
 * session and the API refused it. It opens once; a new guest has no session and never sees it.
 */
export const ReloginNotice = ({ active }: { active: boolean }) => {
  const t = useTranslations();
  const queryClient = useQueryClient();
  const lost = useSessionStore((state) => state.lost);
  const [open, setOpen] = React.useState(false);
  const [step, setStep] = React.useState<'notice' | 'login' | 'verify'>('notice');
  const [otpKey, setOtpKey] = React.useState('');

  React.useEffect(() => {
    useSessionStore.setState({ relogin: active });
  }, [active]);

  React.useEffect(() => {
    if (!lost) return;
    // the data of the old session is dropped, the page asks again as a guest
    void queryClient.resetQueries();
    try {
      if (localStorage.getItem(SEEN_KEY)) return;
      localStorage.setItem(SEEN_KEY, '1');
    } catch {
      // no storage: shown once per page load
    }
    setOpen(true);
  }, [lost, queryClient]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className='h-dvh w-full content-start overflow-y-auto sm:h-auto sm:max-w-[430px]'>
        {step === 'notice' && (
          <>
            <DialogHeader className='items-start gap-3 text-left'>
              <DialogTitle className='text-xl leading-[26px] font-bold'>
                {t('Relogin title')}
              </DialogTitle>
              <DialogDescription className='text-sm leading-5 text-[#4A5563]'>
                {t('Relogin text')}
              </DialogDescription>
              <p className='text-sm leading-5 text-[#4A5563]'>{t('Relogin history')}</p>
              <p className='text-sm leading-5 font-semibold'>{t('Relogin support')}</p>
            </DialogHeader>
            <div className='grid gap-2 pt-2'>
              <Button className='h-12 w-full' onClick={() => setStep('login')}>
                {t('Relogin button')}
              </Button>
              <Button className='h-12 w-full' variant='ghost' onClick={() => setOpen(false)}>
                {t('Relogin later')}
              </Button>
            </div>
          </>
        )}
        {step === 'login' && (
          <LoginForm
            onSuccess={({ result }) => {
              setOtpKey(result.otp_key);
              setStep('verify');
            }}
          />
        )}
        {step === 'verify' && (
          <VerifyForm
            otpKey={otpKey}
            setOtpKey={setOtpKey}
            onCancel={() => {
              setOtpKey('');
              setStep('login');
            }}
            onSuccess={() => {
              setOpen(false);
              void queryClient.invalidateQueries();
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  );
};
