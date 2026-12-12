import type { TrustPageSet } from './types';

import { phoneHref, type CompanyInfo } from '@/lib/companyInfo';
import { CONTACT_PHONE } from '@/utils/constants/contacts';

/**
 * /contacts (BLD-103). One phone number. The map point is not decided yet (Yandex or Google,
 * the exact coordinates), so the page has no map.
 */
export const contactsPage: TrustPageSet = {
  uz: {
    title: 'Buildex aloqa — Toshkentdagi manzil va telefon',
    description:
      "Manzil: Toshkent, Chilonzor tumani, Arnasoy ko'chasi, 10A. Telefon: +998 77 240 09 09. Ish vaqti: har kuni 09:00–18:00.",
    h1: 'Kontaktlar',
    blocks: [
      { type: 'h2', text: "Biz bilan bog'lanish" },
      {
        type: 'kv',
        rows: [
          { key: 'Telefon', value: '+998 77 240 09 09', href: 'tel:+998772400909' },
          { key: 'Ish vaqti', value: 'Har kuni 09:00–18:00' },
          {
            key: 'Elektron pochta',
            value: 'buildexuz@gmail.com',
            href: 'mailto:buildexuz@gmail.com'
          },
          { key: 'Manzil', value: "Toshkent shahri, Chilonzor tumani, Arnasoy ko'chasi, 10A" }
        ]
      },
      {
        type: 'p',
        text: "Buyurtma bo'yicha murojaat qilsangiz, buyurtma raqamini ayting — tezroq javob beramiz."
      },
      { type: 'h2', text: 'Rekvizitlar' },
      {
        type: 'kv',
        rows: [
          { key: 'Sotuvchi', value: '«ENERGOSNAB» MChJ (Buildex brendi)' },
          { key: 'STIR', value: '308542198' },
          {
            key: 'Yuridik manzil',
            value:
              "Toshkent shahri, Chilonzor tumani, Katta Chilonzor-1 MFY, Arnasoy ko'chasi, 10A-uy"
          },
          {
            key: 'Bank',
            value:
              'H/r: 20208000705400780001 · MFO: 01158 · «Kapitalbank» ATB Yagona filiali, Toshkent'
          }
        ]
      },
      {
        type: 'links',
        label: 'Foydali sahifalar',
        items: [
          { text: 'Yetkazib berish', href: '/courier-delivery' },
          { text: "To'lov usullari", href: '/payment-methods' },
          { text: 'Qaytarish va kafolat', href: '/returns' },
          { text: 'Ommaviy oferta', href: '/oferta' },
          { text: 'Maxfiylik siyosati', href: '/privacy' }
        ]
      }
    ]
  },
  ru: {
    title: 'Контакты Buildex — адрес и телефон в Ташкенте',
    description:
      'Адрес: Ташкент, Чиланзарский район, ул. Арнасой, 10А. Телефон: +998 77 240 09 09. Время работы: ежедневно 09:00–18:00.',
    h1: 'Контакты',
    blocks: [
      { type: 'h2', text: 'Связаться с нами' },
      {
        type: 'kv',
        rows: [
          { key: 'Телефон', value: '+998 77 240 09 09', href: 'tel:+998772400909' },
          { key: 'Время работы', value: 'Ежедневно 09:00–18:00' },
          {
            key: 'Электронная почта',
            value: 'buildexuz@gmail.com',
            href: 'mailto:buildexuz@gmail.com'
          },
          { key: 'Адрес', value: 'г. Ташкент, Чиланзарский район, ул. Арнасой, 10А' }
        ]
      },
      {
        type: 'p',
        text: 'Если обращаетесь по заказу, назовите номер заказа — так мы ответим быстрее.'
      },
      { type: 'h2', text: 'Реквизиты' },
      {
        type: 'kv',
        rows: [
          { key: 'Продавец', value: 'ООО «ENERGOSNAB» (бренд Buildex)' },
          { key: 'ИНН', value: '308542198' },
          {
            key: 'Юридический адрес',
            value: 'г. Ташкент, Чиланзарский р-н, МФЙ Катта Чиланзар-1, ул. Арнасой, дом 10А'
          },
          {
            key: 'Банк',
            value:
              'Р/с: 20208000705400780001 · МФО: 01158 · АКБ «КапиталБанк», Ягона филиал, г. Ташкент'
          }
        ]
      },
      {
        type: 'links',
        label: 'Полезные страницы',
        items: [
          { text: 'Доставка', href: '/courier-delivery' },
          { text: 'Способы оплаты', href: '/payment-methods' },
          { text: 'Возврат и гарантия', href: '/returns' },
          { text: 'Публичная оферта', href: '/oferta' },
          { text: 'Политика конфиденциальности', href: '/privacy' }
        ]
      }
    ]
  }
};

/** the rows of the page that the admin panel holds (BLD-699), by their key in each language */
const INFO_KEYS = {
  uz: {
    Telefon: 'phone',
    'Ish vaqti': 'workingHours',
    'Elektron pochta': 'email',
    Manzil: 'address',
    Sotuvchi: 'legalName',
    STIR: 'inn'
  },
  ru: {
    Телефон: 'phone',
    'Время работы': 'workingHours',
    'Электронная почта': 'email',
    Адрес: 'address',
    Продавец: 'legalName',
    ИНН: 'inn'
  }
} as const;

/** The page with the values of `base/info/`; a field that is empty there keeps the text above. */
export const contactsWithInfo = (language: 'uz' | 'ru', info: CompanyInfo): TrustPageSet => {
  const content = contactsPage[language];
  const keys: Record<string, keyof CompanyInfo> = INFO_KEYS[language];

  return {
    ...contactsPage,
    [language]: {
      ...content,
      description: info.phone
        ? content.description.replace(CONTACT_PHONE, info.phone)
        : content.description,
      blocks: content.blocks.map((block) =>
        block.type !== 'kv'
          ? block
          : {
              ...block,
              rows: block.rows.map((row) => {
                const field = keys[row.key];
                const value = field ? info[field] : undefined;
                if (!value) return row;
                if (field === 'phone') return { ...row, value, href: phoneHref(value) };
                if (field === 'email') return { ...row, value, href: `mailto:${value}` };
                return { ...row, value };
              })
            }
      )
    }
  };
};
