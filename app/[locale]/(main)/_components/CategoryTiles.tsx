'use client';

import { useQuery } from '@tanstack/react-query';
import Image from 'next/image';
import { useLocale } from 'next-intl';

import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { categoryHref } from '@/lib/urls';
import { useProfessionCode } from '@/modules/profession';
import { api } from '@/utils/api/instance';

/**
 * The tiles of the main categories. The server renders the common order (the one search engines
 * see); a customer with a trade gets their categories first (BLD-793).
 */
export const CategoryTiles = ({ initial }: { initial: CategoriesResponse['result'] }) => {
  const locale = useLocale();
  const code = useProfessionCode();
  const query = useQuery({
    queryKey: ['categories', 'profession', code, locale],
    enabled: !!code,
    queryFn: () =>
      api.get<CategoriesResponse>('/categories/', {
        params: { is_main: true, by_profession: true }
      })
  });
  const categories = (code && query.data?.data.result) || initial;

  return (
    <div className='grid grid-cols-3 gap-2 md:grid-cols-4 md:gap-3 lg:auto-cols-fr lg:grid-flow-col lg:gap-3'>
      {categories.map((item, index) => (
        <Link
          href={categoryHref(item)}
          key={item.id}
          className={cn(
            'bg-muted relative aspect-[4/5] overflow-hidden rounded-xl p-2 md:aspect-square md:rounded-md lg:p-2.5',
            // the phone keeps two full rows of three
            index >= 6 && 'max-md:hidden'
          )}
        >
          <span className='relative z-1 line-clamp-2 text-xs leading-4 font-medium [word-break:break-word] md:text-sm md:leading-5'>
            {item.name}
          </span>
          {/* the pictures are blank in their top 30%, so only that part goes under the name */}
          <Image
            alt={item.name || 'Buildex'}
            className='absolute inset-x-0 bottom-0 h-[calc(128%-3.2rem)] w-full object-contain object-bottom md:h-[calc(128%-3.85rem)] lg:h-[calc(128%-4.15rem)]'
            height={200}
            src={item.image}
            width={200}
          />
        </Link>
      ))}
    </div>
  );
};
