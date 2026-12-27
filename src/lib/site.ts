export const LANGS = ['en', 'pl'] as const;
export type Lang = (typeof LANGS)[number];

export const NAME = 'Maciej Wochna';
export const LINKEDIN = 'https://www.linkedin.com/in/wochnamaciej/';
export const GITHUB = 'https://github.com/mcjwochna';
export const CV = '/cv/Maciej_Wochna_CV.pdf';

export const homePath = (lang: Lang) => (lang === 'en' ? '/' : `/${lang}/`);
