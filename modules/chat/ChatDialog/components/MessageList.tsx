'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { CheckCheckIcon, CheckIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import React from 'react';

import { Badge } from '@/components/ui/badge';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';
import { getChatMessages, readChatMessages } from '@/utils/api/requests';

export const MessageList = () => {
  const t = useTranslations();
  const getChatMessagesQuery = useQuery({
    queryKey: ['chat-messages'],
    refetchInterval: 3000,
    queryFn: () => getChatMessages(),
    staleTime: 0
  });

  const messages = getChatMessagesQuery.data?.data.result;

  // the list lives only while the window is open: opening it (and every new message) tells the
  // server the customer has seen everything up to the last one
  const lastId = messages?.at(-1)?.id;
  const queryClient = useQueryClient();
  const { mutate: markRead } = useMutation({
    mutationFn: readChatMessages,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['chat-unread'] })
  });
  React.useEffect(() => {
    if (lastId) markRead(lastId);
  }, [lastId, markRead]);

  React.useEffect(() => {
    const chatMessageList = document.getElementById('chat-message-list');
    if (chatMessageList) {
      chatMessageList.scrollTop = chatMessageList.scrollHeight;
    }
  }, [getChatMessagesQuery.isSuccess, messages]);

  if (getChatMessagesQuery.isLoading) {
    return (
      <div className='flex h-full items-center justify-center'>
        <Spinner />
      </div>
    );
  }

  if (!messages?.length) {
    return (
      <div className='flex h-full items-center justify-center'>
        <div className='flex flex-col items-center justify-center gap-2'>
          <p>{t('Greetings')}!</p>
          <p className='text-muted-foreground'>{t('Tell us who you are or ask your question')}.</p>
        </div>
      </div>
    );
  }

  return (
    <div className='grid flex-1 items-end overflow-y-auto px-3' id='chat-message-list'>
      <ul className='space-y-4'>
        {messages?.map((message, index) => (
          <React.Fragment key={message.id}>
            {index !== 0 &&
            new Date(message.created_at).getDay() -
              new Date(messages[index - 1].created_at).getDay() ? (
              <li className='flex items-center justify-center'>
                <Badge variant='outline'>{format(message.created_at, 'dd.MM')}</Badge>
              </li>
            ) : null}
            <li className={cn('flex items-end gap-1.5', !message.is_answer && 'justify-end')}>
              {message.is_answer && (
                <Image
                  alt='avatar'
                  className='bg-muted size-7 rounded-sm object-contain p-1'
                  height={28}
                  src='/logo.png'
                  width={28}
                />
              )}
              <div
                className={cn(
                  'w-fit max-w-[80%] rounded-lg px-5 py-2',
                  message.is_answer ? 'bg-muted rounded-bl-none' : 'bg-muted rounded-br-none'
                )}
              >
                {message.image && (
                  <Image
                    alt={message.image || 'Buildex'}
                    className='mb-1 max-h-40 w-auto rounded-sm'
                    height={160}
                    src={message.image}
                    width={160}
                  />
                )}
                <p className='text-sm'>{message.message}</p>
                <p className='text-muted-foreground mt-1 flex items-center justify-end gap-1 text-xs'>
                  {format(message.created_at, 'HH:mm')}
                  {!message.is_answer &&
                    (message.is_read ? (
                      <CheckCheckIcon
                        aria-label={t('Message read')}
                        className='text-primary size-3.5'
                      />
                    ) : (
                      <CheckIcon aria-label={t('Message sent')} className='size-3.5' />
                    ))}
                </p>
              </div>
            </li>
          </React.Fragment>
        ))}
      </ul>
    </div>
  );
};
