import { getLocale } from 'next-intl/server';

import { getTrustMetadata, TrustPage } from '@/components/TrustPage';
import { contactsWithInfo } from '@/content/trust/contacts';
import { toLanguage } from '@/lib/catalogTree';
import { getCompanyInfo } from '@/lib/companyInfo';

const getContent = async () => {
  const language = toLanguage(await getLocale());
  return contactsWithInfo(language, await getCompanyInfo(language));
};

export const generateMetadata = async () => getTrustMetadata(await getContent());

const ContactsPage = async () => <TrustPage content={await getContent()} />;

export default ContactsPage;
