'use client';

import { XIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { useMounted } from '@/hooks';
import { useProjectContextStore } from '@/utils/stores';

/** A thin bar while the customer shops for a project: it stays over the pages, ✕ removes it. */
export const ProjectContextBar = () => {
  const t = useTranslations();
  const mounted = useMounted();
  const project = useProjectContextStore((state) => state.project);
  const clear = useProjectContextStore((state) => state.clear);

  // the project is kept in the browser: the server renders nothing
  if (!mounted || !project) return null;

  return (
    <div className='bg-primary/10 text-primary flex h-9 items-center justify-center gap-3 px-3 text-sm'>
      <span className='truncate font-medium'>
        {t('Shopping for project', { name: project.name })}
      </span>
      <button aria-label={t('Close')} className='-m-1 shrink-0 p-1' type='button' onClick={clear}>
        <XIcon className='size-4' />
      </button>
    </div>
  );
};
