import { useTranslations } from 'next-intl';
import Image from 'next/image';
import React from 'react';

import { Link } from '@/i18n/navigation';

export const MobileLogo = ({ onClick }: { onClick?: () => void }) => {
  const t = useTranslations();

  return (
    <Link className='flex shrink-0 items-center gap-1.5' href='/' onClick={onClick}>
      <Image
        alt=''
        className='animate-spin-y size-7 duration-[5s]'
        height={28}
        src='/logo.png'
        width={28}
        priority
      />
      <Image
        alt={t('Logo alt')}
        className='h-auto w-[94px]'
        height={22}
        src='/logo-text.png'
        width={94}
        priority
      />
    </Link>
  );
};
