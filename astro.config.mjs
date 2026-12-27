import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { DEFAULT_LANG, SITE_URL } from './src/lib/site.ts';

export default defineConfig({
  site: SITE_URL,
  integrations: [sitemap({ i18n: { defaultLocale: DEFAULT_LANG, locales: { en: 'en', pl: 'pl' } } })],
  // The highlighter writes inline styles, which the security policy below blocks.
  markdown: { syntaxHighlight: false },
  // The oldest browsers with :has(), which the sample request needs. Nested CSS is rewritten for them.
  vite: { build: { cssTarget: ['safari15.4', 'chrome105', 'firefox121'] } },
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'none'",
      ],
    },
  },
});
