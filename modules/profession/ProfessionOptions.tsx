import { CheckIcon } from 'lucide-react';
import Image from 'next/image';

import { cn } from '@/lib/utils';

interface Props {
  professions: Profession[];
  current?: string;
  disabled?: boolean;
  onSelect: (code: string) => void;
}

/** The trades as big buttons, in the order of the server; one press chooses. */
export const ProfessionOptions = ({ professions, current, disabled, onSelect }: Props) => (
  <div className='grid grid-cols-2 gap-2'>
    {professions.map((profession) => (
      <button
        aria-pressed={profession.code === current}
        className={cn(
          'hover:border-primary/50 focus-visible:ring-ring/50 relative flex min-h-20 flex-col items-center justify-center gap-2 rounded-xl border p-3 text-center text-sm font-semibold transition outline-none focus-visible:ring-[3px]',
          profession.code === current && 'border-primary bg-primary/5'
        )}
        disabled={disabled}
        key={profession.code}
        type='button'
        onClick={() => onSelect(profession.code)}
      >
        {/* the icons are not drawn yet (BLD-796): the name alone is enough */}
        {profession.icon && (
          <Image
            alt=''
            className='size-10 object-contain'
            height={40}
            src={profession.icon}
            width={40}
          />
        )}
        {profession.name}
        {profession.code === current && (
          <CheckIcon className='text-primary absolute top-2 right-2 size-4' />
        )}
      </button>
    ))}
  </div>
);
