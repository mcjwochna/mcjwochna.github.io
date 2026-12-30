import type { Lang } from './site';

const NBSP = '\u00a0';
const NB_HYPHEN = '\u2011';

/** Short words that never end a line. They stay with the next word. */
const SHORT_WORDS: Record<Lang, string> = {
  en: 'a an the and or but if so as at by for from in into of on than that to when with i',
  pl: 'a i o u w z aby albo ale ani bez bo co czy dla do ds. gdy gdzie jak lub na nad nie niż nr od oraz po pod przed przez przy są teraz to we więc za ze że żeby',
};
const shortWords = (lang: Lang) =>
  new RegExp(`(?<![\\p{L}\\p{N}'’-])(${SHORT_WORDS[lang].replaceAll('.', '\\.').replaceAll(' ', '|')}) `, 'giu');

function preventBadBreaks(text: string, lang: Lang): string {
  const withNames = text.replace(/\b(PL|DP)-(\d{3})/g, `$1${NB_HYPHEN}$2`).replaceAll('Power BI', `Power${NBSP}BI`).replaceAll('D. Y. T', `D.${NBSP}Y.${NBSP}T`);
  return withNames.replace(shortWords(lang), `$1${NBSP}`);
}

/** Applies the line break rules to every text of a content entry. */
export function withTypography<T>(value: T, lang: Lang): T {
  if (typeof value === 'string') return preventBadBreaks(value, lang) as T;
  if (Array.isArray(value)) return value.map((item) => withTypography(item, lang)) as T;
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, withTypography(item, lang)])) as T;
  }
  return value;
}
