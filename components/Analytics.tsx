'use client';

import { useLocale } from 'next-intl';
import React from 'react';

import { trackEvent } from '@/lib/analytics';
import { getConsent } from '@/lib/consent';
import { setUserId } from '@/lib/userId';
import { useAuth } from '@/modules/auth/hooks/useAuth';

/**
 * The clicks on the phone and Telegram links, the language of the visitor and, for a signed in
 * customer, the `user_id` of the profile.
 */
export const Analytics = () => {
  const locale = useLocale();
  const { user } = useAuth();

  React.useEffect(() => {
    // one handler for every phone / Telegram link of the site
    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      // the contacts of the header (BLD-619): sent only with the consent to analytics
      const contact = target?.closest?.<HTMLElement>('[data-contact]');
      if (contact && getConsent()?.analytics) {
        trackEvent('contact_click', {
          method: contact.dataset.contact,
          location: contact.dataset.contactLocation
        });
      }

      const link = target?.closest?.('a');
      const href = link?.getAttribute('href') ?? '';
      if (href.startsWith('tel:')) trackEvent('phone_click', { link_url: href });
      else if (/(^|\/\/)(t\.me|telegram\.me)\//.test(href)) {
        trackEvent('telegram_click', { link_url: href });
      }
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  React.useEffect(() => {
    // a session started before the id was kept, or on another page
    if (user?.id) setUserId(user.id);
  }, [user?.id]);

  React.useEffect(() => {
    // the language is a user parameter of every event after this one
    trackEvent('set_language', { language: locale });
  }, [locale]);

  return null;
};
