/** Icons that the texts can use. The shapes are in components/Icon.astro. */
export const ICON_NAMES = ['database', 'check', 'chart', 'branch', 'sparkles', 'degree', 'cloud', 'chat'] as const;
export type IconName = (typeof ICON_NAMES)[number];
