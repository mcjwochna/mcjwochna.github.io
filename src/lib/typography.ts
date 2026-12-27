import type { Lang } from './site';

const NBSP = '\u00a0';
const NB_HYPHEN = '\u2011';

function preventBadBreaks(text: string, lang: Lang): string {
  const withNames = text.replace(/\b(PL|DP)-(\d{3})/g, `$1${NB_HYPHEN}$2`).replaceAll('Power BI', `Power${NBSP}BI`);
  // Polish typography: a one-letter word stays with the next word.
  return lang === 'pl' ? withNames.replace(/(?<![\p{L}\p{N}])([aiouwz]) /giu, `$1${NBSP}`) : withNames;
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
