'use client';

import { MessageSquareTextIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import React from 'react';

import { TelegramLink } from '@/components/TelegramLink';
import { Button } from '@/components/ui/button';
import { ChatDialog, ChatUnreadBadge } from '@/modules/chat';

export const FloatingActions = () => {
  const t = useTranslations();

  return (
    // above the AI assistant button (bottom right, 24px from the edges)
    <div className='fixed right-6 bottom-24 z-50 hidden items-center gap-2 md:flex md:flex-col'>
      <Button asChild className='rounded-full' size='icon' variant='outline'>
        <TelegramLink aria-label='Telegram' location='floating'>
          <Image alt='' height={40} src='/logos/telegram.png' width={40} />
        </TelegramLink>
      </Button>
      <ChatDialog asChild>
        <Button
          aria-label={t('Chat')}
          className='relative rounded-full'
          size='iconLg'
          variant='secondary'
        >
          <MessageSquareTextIcon className='size-6' />
          <ChatUnreadBadge className='absolute -top-1 -right-1' />
        </Button>
      </ChatDialog>
    </div>
  );
};
