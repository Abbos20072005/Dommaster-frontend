'use client';

import { useRouter } from 'next/navigation';
import React from 'react';

import { trackEvent } from '@/lib/analytics';

interface Props {
  /** the cleaned HTML of the answer (the server has already localized its links) */
  html: string;
  id: number;
  locale: string;
  question: string;
  topic: string;
}

/**
 * One question: a `<details>` whose answer is in the HTML of the page even when it is closed (the
 * search engines read it). Opening it tells the analytics which question, in which topic and language.
 */
export const FaqQuestionItem = ({ html, id, locale, question, topic }: Props) => {
  const router = useRouter();

  // a link of the answer to a page of the site is opened by the router, without a full load
  const openInside = (event: React.MouseEvent) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
    const link = (event.target as HTMLElement).closest('a');
    const href = link?.getAttribute('href');
    if (!href?.startsWith('/') || href.startsWith('//') || link?.target) return;
    event.preventDefault();
    router.push(href);
  };

  return (
    <details
      className='border-border group rounded-xl border px-4 py-3 text-[15px] leading-7'
      onToggle={(event) => {
        if (event.currentTarget.open) {
          trackEvent('faq_question_open', { question_id: id, topic, language: locale });
        }
      }}
    >
      <summary className='cursor-pointer font-semibold'>{question}</summary>
      <div
        className='prose prose-sm text-muted-foreground [&_a]:text-primary mt-2 max-w-max [&_a]:underline'
        dangerouslySetInnerHTML={{ __html: html }}
        onClick={openInside}
      />
    </details>
  );
};
