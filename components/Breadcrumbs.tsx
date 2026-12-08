import { useLocale, useTranslations } from 'next-intl';
import React from 'react';

import { JsonLd } from '@/components/JsonLd';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from '@/components/ui/breadcrumb';
import { breadcrumbJsonLd } from '@/lib/jsonLd';

interface Item {
  name?: string | null;
  /** without the language: `/catalog` */
  path?: string;
  /** only in the markup: a page whose title is not repeated in the visible trail */
  hidden?: boolean;
}

/**
 * The breadcrumbs of a page and their BreadcrumbList, made of one list (BLD-657), so every page
 * starts them with the home page. The last item is the page itself, so it is not a link.
 */
export const Breadcrumbs = ({
  items,
  className = 'mb-2 md:mb-4'
}: {
  items: Item[];
  className?: string;
}) => {
  const t = useTranslations();
  const locale = useLocale();
  const trail: Item[] = [{ name: t('Home'), path: '/' }, ...items];

  return (
    <>
      <JsonLd data={breadcrumbJsonLd(trail, locale)} />
      <Breadcrumb className={className}>
        <BreadcrumbList>
          {trail.map((item, index) =>
            item.hidden ? null : (
              <React.Fragment key={index}>
                {index > 0 && <BreadcrumbSeparator />}
                <BreadcrumbItem>
                  {item.path && index < trail.length - 1 ? (
                    <BreadcrumbLink href={item.path}>{item.name}</BreadcrumbLink>
                  ) : (
                    <BreadcrumbPage>{item.name}</BreadcrumbPage>
                  )}
                </BreadcrumbItem>
              </React.Fragment>
            )
          )}
        </BreadcrumbList>
      </Breadcrumb>
    </>
  );
};
