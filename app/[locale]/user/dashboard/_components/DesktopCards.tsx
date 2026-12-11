'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CheckIcon,
  ChevronRightIcon,
  ClockIcon,
  HeartIcon,
  FolderKanbanIcon,
  MapPinIcon,
  MessageSquareIcon,
  PackageIcon,
  PhoneIcon,
  SendIcon,
  TicketIcon
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import React from 'react';
import { toast } from 'sonner';

import { telegramHandle, useOperatorInfo } from '@/modules/assistant/info';
import { TelegramLink } from '@/components/TelegramLink';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useFormatDate } from '@/hooks';
import { Link } from '@/i18n/navigation';
import { trackAddToCart } from '@/lib/analytics';
import { cn, formatPrice } from '@/lib/utils';
import { useAuth } from '@/modules/auth';
import { useIsPro } from '@/modules/pro';

import { ProDashboard } from './ProDashboard';
import {
  getCategories,
  getOrderById,
  getOrdersActive,
  getOrdersHistory,
  postCart
} from '@/utils/api/requests';
import { CONTACT_PHONE, CONTACT_PHONE_HREF } from '@/utils/constants';
import { getOrderSteps, getStepLabel, orderStatusMap } from '@/utils/constants/orderStatus';
import { useFavoritesStore } from '@/utils/stores';
import { productHref } from '@/lib/urls';
import { categoryHref } from '@/lib/urls';

const statusBadgeClass: Record<OrderStatus, string> = {
  0: 'bg-muted text-foreground/70',
  1: 'bg-primary/10 text-primary',
  2: 'bg-[#FFF7DB] text-[#7A5600]',
  3: 'bg-primary/10 text-primary',
  4: 'bg-[#E6F6EC] text-[#12703C]',
  5: 'bg-[#E6F6EC] text-[#12703C]',
  6: 'bg-[#FDECEC] text-[#B42318]'
};

const Tile = ({
  href,
  icon: Icon,
  title,
  note
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  note: string;
}) => (
  <Link
    href={href}
    className='border-border grid gap-3 rounded-xl border bg-white p-4 transition hover:border-[#CBD2DB] hover:shadow-sm'
  >
    <div className='flex items-start justify-between'>
      <span className='bg-primary/10 text-primary flex size-10 items-center justify-center rounded-full'>
        <Icon className='size-5' />
      </span>
      <ChevronRightIcon className='size-5 text-[#9AA4B2]' />
    </div>
    <div className='grid gap-0.5'>
      <span className='text-[15px] leading-[22px] font-bold'>{title}</span>
      <span className='text-muted-foreground text-[13px] leading-[18px]'>{note}</span>
    </div>
  </Link>
);

export const DesktopCards = () => {
  const t = useTranslations();
  const formatDate = useFormatDate();
  const { telegramChat } = useOperatorInfo();
  const { user } = useAuth();
  const { isPro } = useIsPro();
  const { favorites } = useFavoritesStore();
  const queryClient = useQueryClient();

  const activeQuery = useQuery({
    queryKey: ['dashboard', 'active'],
    enabled: !!user,
    queryFn: () => getOrdersActive({ config: { params: { page: 1, page_size: 1 } } })
  });
  const historyQuery = useQuery({
    queryKey: ['dashboard', 'history'],
    enabled: !!user,
    queryFn: () => getOrdersHistory({ config: { params: { page: 1, page_size: 5 } } })
  });
  const categoriesQuery = useQuery({
    queryKey: ['categories'],
    queryFn: () => getCategories()
  });

  const activeOrder = activeQuery.data?.data.result.content[0];
  const activeCount = activeQuery.data?.data.result.totalElements ?? 0;
  const historyOrders = historyQuery.data?.data.result.content ?? [];
  // the latest delivered order, else any previous one (even a canceled one still lists what was chosen)
  const lastDelivered =
    historyOrders.find((order) => order.status === 5) ?? historyOrders[0] ?? activeOrder;
  // the card of the page: the active order, else the last finished one
  const order = activeOrder ?? historyOrders[0];

  // "Buy again": the products of the last delivered order
  const boughtQuery = useQuery({
    queryKey: ['dashboard', 'bought', lastDelivered?.id],
    enabled: !!lastDelivered,
    queryFn: () => getOrderById({ id: lastDelivered!.id })
  });
  const boughtProducts =
    boughtQuery.data?.data.result.order_items.map((item) => item.product).filter(Boolean) ?? [];

  const addToCartMutation = useMutation({
    mutationFn: (product: number) => postCart({ data: { product, quantity: 1 } }),
    onSuccess: (_data, productId) => {
      // `add_to_cart` of "buy again"
      const added = boughtProducts.find((product) => product.id === productId);
      if (added) void trackAddToCart(added);
      toast.success(t('Added to cart'));
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    }
  });

  const isLoading = !!user && (activeQuery.isLoading || historyQuery.isLoading);
  const firstName = user?.full_name?.split(/\s+/)[0];

  return (
    <div className='hidden gap-8 md:grid'>
      <h1 className='text-[32px] leading-[38px] font-bold tracking-tight'>
        {firstName ? t('Hello, {name}', { name: firstName }) : t('My cabinet')}
      </h1>

      <ProDashboard />

      {isLoading && <Skeleton className='h-60 w-full rounded-xl' />}

      {!isLoading && order && (
        <section className='grid gap-3'>
          <div className='flex items-baseline justify-between gap-4'>
            <h2 className='text-xl leading-[26px] font-bold'>
              {activeOrder ? t('Active order') : t('Last order')}
            </h2>
            <Link
              href={activeOrder ? '/user/orders/active' : '/user/orders/history'}
              className='text-primary inline-flex items-center gap-0.5 text-sm font-bold'
            >
              {activeOrder && activeCount > 1
                ? `${t('All orders')} (${activeCount})`
                : t('All orders')}
              <ChevronRightIcon className='size-4' />
            </Link>
          </div>

          <div className='border-border grid gap-6 rounded-xl border bg-white p-6'>
            <div className='flex items-start justify-between gap-4'>
              <div className='grid gap-1'>
                <span className='text-xl leading-[26px] font-bold'>
                  {t('Order')} №{order.id}
                </span>
                <span className='text-muted-foreground text-[13px]'>
                  {formatDate(order.created_at, 'dd MMMM')} ·{' '}
                  {t('{count} products', { count: order.order_items.length })}
                </span>
              </div>
              <div className='grid justify-items-end gap-1.5'>
                <span
                  className={cn(
                    'inline-flex h-7 items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-bold',
                    statusBadgeClass[order.status]
                  )}
                >
                  {t(orderStatusMap[order.status])}
                </span>
                {order.order_location?.name && (
                  <span className='text-[13px] text-[#4A5563]'>{order.order_location.name}</span>
                )}
              </div>
            </div>

            {activeOrder && order.status !== 6 && (
              <div className='grid grid-cols-5'>
                {getOrderSteps(order.delivery_type).map((step, index, steps) => {
                  const done = index < steps.indexOf(order.status);
                  const current = order.status === step;
                  return (
                    <div key={step} className='grid min-w-0 content-start gap-2.5'>
                      <div className='flex items-center'>
                        <span
                          className={cn(
                            'flex size-6 shrink-0 items-center justify-center rounded-full border-2',
                            done || current
                              ? 'border-primary bg-primary'
                              : 'border-[#CBD2DB] bg-white'
                          )}
                        >
                          {done && <CheckIcon className='size-3.5 text-white' strokeWidth={3.2} />}
                          {current && <span className='size-2 rounded-full bg-white' />}
                        </span>
                        {index < steps.length - 1 && (
                          <span
                            className={cn('h-0.5 flex-1', done ? 'bg-primary' : 'bg-[#E1E5EB]')}
                          />
                        )}
                      </div>
                      <span
                        className={cn(
                          'min-w-0 pr-3 text-xs leading-4 [overflow-wrap:anywhere] hyphens-auto sm:text-sm sm:leading-5',
                          current ? 'font-bold' : done ? '' : 'text-muted-foreground'
                        )}
                      >
                        {t(getStepLabel(step, order.delivery_type))}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            <div className='border-border flex flex-wrap items-center gap-x-6 gap-y-4 border-t pt-5'>
              <div className='flex gap-2'>
                {order.order_items.slice(0, 4).map((item) => (
                  <span
                    key={item.id}
                    className='border-border relative size-14 overflow-hidden rounded-lg border bg-white'
                  >
                    <Image
                      fill
                      alt='Buildex'
                      className='object-contain p-1'
                      sizes='56px'
                      src={item.image}
                    />
                  </span>
                ))}
                {order.order_items.length > 4 && (
                  <span className='bg-muted flex size-14 items-center justify-center rounded-lg text-sm font-bold'>
                    +{order.order_items.length - 4}
                  </span>
                )}
              </div>
              <div className='ml-auto grid text-right'>
                <span className='text-muted-foreground text-[13px]'>{t('Total')}</span>
                <span className='text-2xl leading-7 font-bold whitespace-nowrap tabular-nums'>
                  {formatPrice(order.total_price)} <span className='text-base'>{t('sum')}</span>
                </span>
              </div>
              <div className='flex gap-3'>
                <Link
                  href={`/user/orders/${activeOrder ? 'active' : 'history'}/${order.id}`}
                  className='bg-primary hover:bg-primary/90 inline-flex h-11 items-center rounded-lg px-5 text-sm font-bold whitespace-nowrap text-white'
                >
                  {t('Details')}
                </Link>
                <Link
                  href='/about'
                  className='border-primary text-primary hover:bg-primary/5 inline-flex h-11 items-center rounded-lg border bg-white px-5 text-sm font-bold whitespace-nowrap'
                >
                  {t('Help with the order')}
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {!isLoading && !order && (
        <section className='border-border grid gap-6 rounded-xl border bg-white p-7'>
          <div className='flex items-start gap-5'>
            <span className='bg-primary/10 text-primary flex size-12 shrink-0 items-center justify-center rounded-full'>
              <PackageIcon className='size-6' />
            </span>
            <div className='grid max-w-[560px] gap-2'>
              <h2 className='text-xl leading-[26px] font-bold'>
                {t('Your orders will appear here')}
              </h2>
              <p className='text-sm text-[#4A5563]'>
                {t('Choose products in the catalog and place an order')}
              </p>
              <Link
                href='/catalog'
                className='bg-primary hover:bg-primary/90 mt-2 inline-flex h-11 items-center justify-self-start rounded-lg px-5 text-sm font-bold text-white'
              >
                {t('Go to catalog')}
              </Link>
            </div>
          </div>
          {!!categoriesQuery.data?.data.result.length && (
            <div className='border-border grid gap-3 border-t pt-6'>
              <span className='text-[17px] leading-6 font-bold'>{t('Popular categories')}</span>
              <div className='grid grid-cols-4 gap-4'>
                {categoriesQuery.data.data.result.slice(0, 4).map((category) => (
                  <Link
                    href={categoryHref(category)}
                    key={category.id}
                    className='bg-muted relative flex min-h-[132px] flex-col justify-between overflow-hidden rounded-xl p-3.5 transition-colors hover:bg-[#E1E7EC]'
                  >
                    <span className='relative z-1 text-[15px] leading-[22px]'>{category.name}</span>
                    <Image
                      alt={category.name || 'Buildex'}
                      className='size-18 self-end object-contain'
                      height={72}
                      src={category.image}
                      width={72}
                    />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      <section className='grid grid-cols-4 gap-4'>
        <Tile
          href='/user/favorites'
          icon={HeartIcon}
          note={
            favorites.length ? t('{count} products', { count: favorites.length }) : t('No products')
          }
          title={t('Favorites')}
        />
        {isPro && (
          <Tile
            href='/user/projects'
            icon={FolderKanbanIcon}
            note={t('Projects and expenses')}
            title={t('My projects')}
          />
        )}
        <Tile
          href='/user/addresses'
          icon={MapPinIcon}
          note={t('Delivery addresses')}
          title={t('My addresses')}
        />
        <Tile
          href='/user/promo'
          icon={TicketIcon}
          note={t('Buy with a profit')}
          title={t('Promo codes')}
        />
        <Tile
          href='/user/reviews'
          icon={MessageSquareIcon}
          note={t('Your reviews and questions')}
          title={t('My reviews and questions')}
        />
      </section>

      {boughtProducts.length > 0 && (
        <section className='grid gap-4'>
          <h2 className='text-xl leading-[26px] font-bold'>{t('Buy again')}</h2>
          <div className='grid grid-cols-4 gap-4'>
            {boughtProducts.slice(0, 4).map((product) => (
              <div
                key={product.id}
                className='border-border grid content-start gap-2 rounded-xl border bg-white p-3'
              >
                <Link
                  href={productHref(product)}
                  className='bg-muted relative block aspect-square overflow-hidden rounded-lg'
                >
                  {product.images[0]?.image && (
                    <Image
                      fill
                      alt={product.name}
                      className='object-contain p-2'
                      sizes='240px'
                      src={product.images[0].image}
                    />
                  )}
                </Link>
                {lastDelivered && (
                  <span className='text-muted-foreground text-xs'>
                    {t('Bought on {date}', {
                      date: formatDate(lastDelivered.created_at, 'd MMMM')
                    })}
                  </span>
                )}
                <Link
                  href={productHref(product)}
                  className='line-clamp-2 min-h-10 text-sm leading-5'
                >
                  {product.name}
                </Link>
                <span className='text-[17px] leading-6 font-bold whitespace-nowrap tabular-nums'>
                  {formatPrice(product.discount_price ?? product.price)}{' '}
                  <span className='text-sm'>{t('sum')}</span>
                </span>
                <Button
                  className='h-10 w-full'
                  disabled={product.quantity <= 0}
                  isLoading={
                    addToCartMutation.isPending && addToCartMutation.variables === product.id
                  }
                  onClick={() => addToCartMutation.mutate(product.id)}
                >
                  {t('To cart')}
                </Button>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className='border-border grid grid-cols-[1.2fr_1fr_1fr_1fr] items-center gap-6 rounded-xl border bg-white p-6'>
        <div className='grid gap-1'>
          <span className='text-[17px] leading-6 font-bold'>{t('Need help')}</span>
          <span className='text-muted-foreground text-[13px] leading-[18px]'>
            {t('Need help text')}
          </span>
        </div>
        <a className='flex items-center gap-3' href={CONTACT_PHONE_HREF}>
          <span className='bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-full'>
            <PhoneIcon className='size-5' />
          </span>
          <span className='grid'>
            <span className='text-muted-foreground text-xs'>{t('Call centre')}</span>
            <span className='text-sm font-bold whitespace-nowrap'>{CONTACT_PHONE}</span>
          </span>
        </a>
        <TelegramLink className='flex items-center gap-3'>
          <span className='bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-full'>
            <SendIcon className='size-5' />
          </span>
          <span className='grid'>
            <span className='text-muted-foreground text-xs'>Telegram</span>
            <span className='text-sm font-bold'>{telegramHandle(telegramChat)}</span>
          </span>
        </TelegramLink>
        <div className='flex items-center gap-3'>
          <span className='bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-full'>
            <ClockIcon className='size-5' />
          </span>
          <span className='grid'>
            <span className='text-muted-foreground text-xs'>{t('Working hours')}</span>
            <span className='text-sm font-bold'>09:00 – 18:00</span>
          </span>
        </div>
      </section>
    </div>
  );
};
