/**
 * The company as the admin panel has it (`base/info/`, BLD-699): the footer, `/contacts` and the
 * `Organization` markup use it. A field that is not filled in is `undefined`, and the site's own
 * text stays in its place: nothing is shown empty.
 */
import { cached, fetchApi, type Language } from './catalogTree';

export interface CompanyInfo {
  legalName?: string;
  inn?: string;
  phone?: string;
  email?: string;
  address?: string;
  workingHours?: string;
}

interface InfoResult {
  legal_name?: string | null;
  inn?: string | null;
  phone_number?: string | null;
  email?: string | null;
  address?: string | null;
  working_hours?: string | null;
}

/** a change in the admin panel shows within five minutes */
const TTL = 5 * 60 * 1000;

const filled = (value?: string | null) => value?.trim() || undefined;

export const phoneHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;

export const getCompanyInfo = (language: Language): Promise<CompanyInfo> =>
  cached(
    `info:${language}`,
    async () => {
      const data = await fetchApi<{ result?: InfoResult }>('base/info/', language);
      if (!data?.result) throw new Error('the company info is not available');
      const info = data.result;
      return {
        legalName: filled(info.legal_name),
        inn: filled(info.inn),
        phone: filled(info.phone_number),
        email: filled(info.email),
        address: filled(info.address),
        workingHours: filled(info.working_hours)
      };
    },
    TTL
  ).catch(() => ({}));
