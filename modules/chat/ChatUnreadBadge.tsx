'use client';

import { useQuery } from '@tanstack/react-query';

import { cn } from '@/lib/utils';
import { getChatUnreadCount } from '@/utils/api/requests';

/** The number of the operator's answers not read yet, on the chat button; nothing when none. */
export const ChatUnreadBadge = ({ className }: { className?: string }) => {
  const { data } = useQuery({
    queryKey: ['chat-unread'],
    queryFn: () => getChatUnreadCount(),
    refetchInterval: 30_000,
    retry: false
  });
  const count = data?.data.result.count;

  if (!count) return null;

  return (
    <span
      className={cn(
        'bg-destructive min-w-5 rounded-full px-1 text-center text-xs leading-5 font-semibold text-white',
        className
      )}
    >
      {count > 99 ? '99+' : count}
    </span>
  );
};
