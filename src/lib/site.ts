export const LANGS = ['en', 'pl'] as const;
export type Lang = (typeof LANGS)[number];
export const LANG_NAMES: Record<Lang, string> = { en: 'English', pl: 'Polski' };
export const DEFAULT_LANG: Lang = 'en';

export const SITE_URL = 'https://maciejwochna.pl';
export const NAME = 'Maciej Wochna';
export const ROLE = 'Data Engineer & BI Consultant';
export const EMAIL = 'maciej.wochna@gmail.com';
export const LINKEDIN = 'https://www.linkedin.com/in/wochnamaciej/';
export const GITHUB = 'https://github.com/mcjwochna';
export const CV: Record<Lang, string> = {
  en: '/cv/maciej_wochna_cv_eng.pdf',
  pl: '/cv/maciej_wochna_cv_pl.pdf',
};

/** The default language is at the root, the others in their own folder. */
export const homePath = (lang: Lang) => (lang === DEFAULT_LANG ? '/' : `/${lang}/`);
/** The same rule for the [...lang] part of a page address. */
export const langParam = (lang: Lang) => (lang === DEFAULT_LANG ? undefined : lang);
export const absoluteUrl = (path: string) => new URL(path, SITE_URL).href;
