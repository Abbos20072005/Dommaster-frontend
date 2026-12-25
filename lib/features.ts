/**
 * Floor lifting is not offered yet (BLD-458). While this is `false` the footer link, the /services
 * card, the lifting texts of /courier-delivery and the sitemap entry are hidden and /lifting leads
 * to the delivery page with a temporary redirect. Set it to `true` when the service starts.
 */
export const LIFTING_ENABLED = false;

/**
 * No pickup: the company sells online and delivers (BLD-699, `pickup_enabled` of `base/info/`). While
 * this is `false` the footer link, the /services card and the sitemap entry are hidden and /pickup
 * leads to the delivery page with a temporary redirect.
 */
export const PICKUP_ENABLED = false;

/**
 * The launch day (BLD-696): `/pro` is open for the search engines. While this is `false` the page
 * is `noindex`, it is out of the sitemap and the footer does not link to it. Set it to `true` in the
 * launch deploy, once the owner of the texts has approved the terms of `content/services/pro.ts`
 * (D25, OPS-13). It is the only switch: the page, the sitemap and the footer follow it.
 */
export const PRO_PUBLIC = false;

/**
 * The accounts were not restored after the move to the new server (BLD-772): until this moment
 * (the end of 25.01.2027 in Tashkent, by the clock of the server) a customer whose old session is
 * refused is asked to log in again, and the login and the empty orders explain why. A date in the
 * past turns the texts off. Remove the code with the release after that date.
 */
export const RELOGIN_NOTICE_UNTIL = '2027-01-26T00:00:00+05:00';
