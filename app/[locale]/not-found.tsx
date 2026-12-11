import type { Metadata } from 'next';

import { useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';

import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';

/** The answer stays 404; only the title is its own, not the one of the home page (BLD-697). */
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();
  return { title: { absolute: t('Page not found | Buildex') } };
}

const NotFound = () => {
  const t = useTranslations();

  return (
    <div className='flex w-full flex-col items-center justify-center py-10'>
      <div className='bg-accent/50 flex w-full flex-col items-center space-y-5 rounded-md border p-6 backdrop-blur-md sm:p-14 md:max-w-[700px] md:p-20'>
        <h1 className='text-7xl font-extrabold md:text-9xl'>404</h1>
        <h2 className='text-center text-2xl font-bold uppercase md:text-3xl'>
          {t('Oops! Page not found')}
        </h2>
        <p className='text-center'>{t('Not found page description')}</p>
        <div className='flex w-full flex-col gap-4 sm:flex-row sm:justify-center'>
          <Button asChild className='uppercase'>
            <Link href='/'>{t('Back to home page')}</Link>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
