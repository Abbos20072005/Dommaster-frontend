import React from 'react';

import { Link } from '@/i18n/navigation';

interface Item {
  id: number;
  name: string;
  slug?: string;
}

interface Props {
  items: Item[];
  hrefOf: (item: Item) => string;
}

/** Sub-categories as quick links above the product list. */
export const CategoryChips = ({ items, hrefOf }: Props) => {
  if (!items.length) return null;

  return (
    // a phone: one row that is swiped, so the height does not change when the font loads (BLD-645,
    // CLS: 19 chips were 316px of wrapped rows); a wider screen wraps the chips as before
    <nav className='flex gap-2 overflow-x-auto [scrollbar-width:none] md:flex-wrap md:overflow-visible [&::-webkit-scrollbar]:hidden'>
      {items.map((item) => (
        <Link
          href={hrefOf(item)}
          key={item.id}
          prefetch={false}
          className='bg-muted hover:bg-muted/60 shrink-0 rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors md:text-sm'
        >
          {item.name}
        </Link>
      ))}
    </nav>
  );
};
