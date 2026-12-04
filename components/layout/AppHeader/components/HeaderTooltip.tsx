'use client';

import React from 'react';

import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

/** The keyboard focus of every control of the header (BLD-617). */
export const HEADER_FOCUS =
  'rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-primary';

interface Props {
  label: string;
  children: React.ReactNode;
  contentClassName?: string;
}

/** The dark hint of the header. The wrapper takes the hover and the focus of any control inside. */
export const HeaderTooltip = ({ label, children, contentClassName }: Props) => (
  <Tooltip delayDuration={200}>
    <TooltipTrigger asChild>
      <span className='flex'>{children}</span>
    </TooltipTrigger>
    <TooltipContent
      className={cn('bg-[#0F1620] text-xs leading-4 [&_svg]:!hidden', contentClassName)}
      side='bottom'
    >
      {label}
    </TooltipContent>
  </Tooltip>
);
