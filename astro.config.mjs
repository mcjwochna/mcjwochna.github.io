import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://maciejwochna.pl',
  integrations: [sitemap({ i18n: { defaultLocale: 'en', locales: { en: 'en', pl: 'pl' } } })],
  // The highlighter writes inline styles, which the security policy below blocks.
  markdown: { syntaxHighlight: false },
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
