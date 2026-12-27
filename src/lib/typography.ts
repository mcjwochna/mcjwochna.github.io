import type { Lang } from './site';

const NBSP = '\u00a0';
const NB_HYPHEN = '\u2011';

function polish(text: string, lang: Lang): string {
  const exams = text.replace(/\b(PL|DP)-(\d{3})/g, `$1${NB_HYPHEN}$2`);
  // Polish typography: a one-letter word stays with the next word.
  return lang === 'pl' ? exams.replace(/(?<![\p{L}\p{N}])([aiouwz]) /giu, `$1${NBSP}`) : exams;
}

/** Prevents bad line breaks in every text of a content entry. */
export function withTypography<T>(value: T, lang: Lang): T {
  if (typeof value === 'string') return polish(value, lang) as T;
  if (Array.isArray(value)) return value.map((item) => withTypography(item, lang)) as T;
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, withTypography(item, lang)])) as T;
  }
  return value;
}
