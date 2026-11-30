'use client';

import { CameraIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import dynamic from 'next/dynamic';
import React from 'react';

import { trackEvent } from '@/lib/analytics';
import { cn } from '@/lib/utils';

// the window (and the request code) is loaded on the first press: the button costs the page nothing
const ImageSearchDialog = dynamic(
  () => import('./ImageSearchDialog').then((module) => module.ImageSearchDialog),
  { ssr: false }
);

/** The camera button of the search bar: opens the search by a photo (BLD-587). */
export const ImageSearchButton = ({
  className,
  location
}: {
  className?: string;
  /** where the button is: the header, the phone's search window */
  location: 'header' | 'mobile';
}) => {
  const t = useTranslations();
  const [open, setOpen] = React.useState(false);

  return (
    <>
      <button
        aria-label={t('imageSearch.open')}
        className={cn(
          'text-muted-foreground hover:text-primary flex size-10 shrink-0 items-center justify-center rounded-md transition-colors',
          className
        )}
        title={t('imageSearch.open')}
        type='button'
        onClick={() => {
          trackEvent('image_search_open', { location });
          setOpen(true);
        }}
      >
        <CameraIcon className='size-5' />
      </button>
      {open && <ImageSearchDialog onClose={() => setOpen(false)} />}
    </>
  );
};
