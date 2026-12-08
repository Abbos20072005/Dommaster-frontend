'use client';

import { SearchIcon, XIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useQueryState } from 'nuqs';
import React from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useMounted, useOutsideClick } from '@/hooks';
import { useRouter } from '@/i18n/navigation';
import { trackSearch } from '@/lib/analytics';
import { cn } from '@/lib/utils';
import { ImageSearchButton } from '@/modules/imageSearch';
import { useSearchHistoryStore } from '@/utils/stores';

import { SuggestionView } from '../components';

export const Search = () => {
  const t = useTranslations();
  const router = useRouter();
  const searchRef = React.useRef<HTMLInputElement>(null);
  const [popoverOpen, setPopoverOpen] = React.useState(false);
  const [searchValue] = useQueryState('q', { defaultValue: '' });
  const [searchInput, setSearchInput] = React.useState('');
  const mounted = useMounted();
  const searchHistoryStore = useSearchHistoryStore();
  const containerRef = useOutsideClick(() => setPopoverOpen(false));

  React.useEffect(() => {
    setSearchInput(searchValue);
  }, [searchValue]);

  const onSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!searchInput.trim()) return;
    searchHistoryStore.addSearchHistory(searchInput.trim());
    setPopoverOpen(false);
    trackSearch(searchInput.trim());
    router.push(`/search?q=${searchInput.trim()}`);
    searchRef.current?.blur();
  };

  return (
    <div ref={containerRef} className='relative flex-1'>
      <form className='relative flex gap-2' onSubmit={onSearch}>
        {/* the blue 2px frame only in focus: the border and a 1px ring */}
        <div className='bg-background focus-within:border-primary focus-within:ring-primary flex h-10 min-w-0 flex-1 items-center rounded-lg border border-[#E5E8EC] focus-within:ring-1'>
          <SearchIcon className='ml-3 size-5 shrink-0 text-[#6B7685]' strokeWidth={1.5} />
          <Input
            ref={searchRef}
            className='h-full min-w-0 flex-1 border-none bg-transparent px-2 text-sm shadow-none !ring-transparent ring-offset-transparent placeholder:text-[#6B7685]'
            type='text'
            value={searchInput}
            autoComplete='off'
            onChange={(e) => setSearchInput(e.target.value)}
            onFocus={() => setPopoverOpen(true)}
            placeholder={t('Search placeholder')}
          />
          {mounted && searchInput && (
            <button
              className='flex size-10 shrink-0 items-center justify-center rounded-e-md'
              type='button'
              onClick={() => {
                setSearchInput('');
                searchRef.current?.focus();
              }}
            >
              <XIcon className='size-5' />
            </button>
          )}
          <ImageSearchButton className='[&_svg]:stroke-[1.5]' location='header' />
        </div>
        <Button className='h-10 rounded-lg px-3 shadow-none lg:px-5' type='submit'>
          <span className='lg:hidden'>
            <SearchIcon className='size-5' strokeWidth={1.5} />
          </span>
          <span className='hidden lg:inline'>{t('Search')}</span>
        </Button>
      </form>
      <div
        className={cn(
          'bg-background invisible absolute inset-x-0 top-full z-50 mt-1 w-full scale-96 rounded-md border-none p-0 opacity-0 shadow-lg transition-all',
          { 'visible scale-100 opacity-100': popoverOpen }
        )}
      >
        <SuggestionView
          searchInput={searchInput}
          setSearchInput={setSearchInput}
          onClose={() => setPopoverOpen(false)}
        />
      </div>
    </div>
  );
};
