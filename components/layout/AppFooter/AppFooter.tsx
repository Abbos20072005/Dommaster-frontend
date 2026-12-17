import { getLocale, getTranslations } from 'next-intl/server';
import React from 'react';

import { BaseLayout } from '@/components/layout/BaseLayout';
import { Separator } from '@/components/ui/separator';
import { toLanguage } from '@/lib/catalogTree';
import { getCompanyInfo, phoneHref } from '@/lib/companyInfo';
import { cn } from '@/lib/utils';
import { CONTACT_PHONE, CONTACT_PHONE_HREF } from '@/utils/constants';

import { Links, MobileAppLinks, Socials } from './components';
import { StoreButtons } from './components/StoreButtons';

interface Props extends React.ComponentProps<'footer'> {
  /** the addresses of the page `from` in each language (BLD-734) */
  alternates?: Record<'from' | 'ru' | 'uz', string>;
}

export const AppFooter = async ({ alternates, className, children, ...props }: Props) => {
  const t = await getTranslations();
  // the contacts of the admin panel (BLD-699); the site's own while a field is empty there
  const info = await getCompanyInfo(toLanguage(await getLocale()));
  const phone = info.phone ?? CONTACT_PHONE;
  const href = info.phone ? phoneHref(info.phone) : CONTACT_PHONE_HREF;
  const hours = info.workingHours ?? t('Mon – Sun: from 09:00 – 18:00');
  const address = info.address ?? t('Footer address');
  return (
    <footer
      className={cn(
        'text-primary-foreground mt-6 pb-24 md:mt-10 md:bg-[#002478] md:pt-10 md:pb-10',
        className
      )}
      {...props}
    >
      {/* a phone has no dark footer, but the pages of the company, the delivery and the legal
          texts must stay reachable: a light compact version of the same links */}
      <BaseLayout className='text-foreground md:hidden'>
        <div className='space-y-5 border-t pt-6'>
          <div>
            <div className='text-muted-foreground mb-1 text-sm'>
              {t('Have a question? Call us')}
            </div>
            <a href={href} className='inline-block py-1 text-lg font-semibold'>
              {phone}
            </a>
            <p className='text-muted-foreground text-sm'>{hours}</p>
            <p className='text-muted-foreground text-sm'>{address}</p>
          </div>
          <Links alternates={alternates} />
          <StoreButtons />
          <p className='text-muted-foreground text-xs'>
            {new Date().getFullYear()} ©buildex.uz. {t('Footer copyright')}
          </p>
        </div>
      </BaseLayout>
      <BaseLayout className='hidden md:block'>
        {/* one row while it fits (the phone, the three columns of links, the app card); when it
            does not, the last block goes to the next row instead of squeezing the others */}
        <div className='flex flex-wrap items-start gap-x-6 gap-y-8'>
          <div className='max-w-[260px] shrink-0'>
            <div className='mb-5'>
              <div className='mb-3 text-sm font-medium'>{t('Have a question? Call us')}</div>
              <a href={href} className='text-2xl font-semibold whitespace-nowrap'>
                {phone}
              </a>
            </div>
            <div>
              <p>{hours}</p>
              <p>{address}</p>
            </div>

            <Socials />
          </div>

          <Links part='columns' />

          {/* the language on the right, next to the app card */}
          <div className='ml-auto'>
            <Links alternates={alternates} part='language' />
          </div>

          <MobileAppLinks />
        </div>

        <Separator className='my-6' />

        <div className='flex flex-col justify-between gap-6 lg:flex-row'>
          <p className='text-primary-foreground/60 max-w-3xl text-center text-sm lg:text-left'>
            {new Date().getFullYear()} ©buildex.uz. {t('Footer copyright')}
          </p>
        </div>
      </BaseLayout>
    </footer>
  );
};
