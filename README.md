# maciejwochna.pl

Personal website in English (`/`) and Polish (`/pl/`). Built with Astro and plain CSS, published on GitHub Pages.

| Command | Result |
|---|---|
| `npm install` | Installs the packages |
| `npm run dev` | Live preview at http://localhost:4321 |
| `npm run build` | Checks the code and builds the site in `dist` |
| `npx playwright install` | Downloads the test browsers, needed once |
| `npm test` | Tests the built site in Chromium, Firefox and WebKit |

## Where to change things

| What | Where |
|---|---|
| Texts | `src/content/home/en.json` and `pl.json`. `**text**` is bold. In the sample request, the three unclear phrases are in `{braces}` |
| Projects | Texts: `src/content/projects/en` and `pl`, one file per project, `` `code` `` in backticks. Shared headings: `projects` in the home page texts. Images, order and the last day of the live report: `src/lib/projects.ts` |
| Name, role and links | `src/lib/site.ts` |
| Photo | Save it as `src/assets/portrait.png` (or `.webp`, `.avif`, `.jpg`). It replaces the placeholder. Without it the site builds locally, but not on GitHub |
| CV | `public/cv`, one file per language. The addresses are in `src/lib/site.ts` |
| Colours and layout | `src/styles`: `base.css`, `header.css`, `request.css`, `sections.css`, `projects.css`. Rules for small screens are inside the element they change |
| Light and dark theme | Colours at the top of `src/styles/base.css`. `public/theme.js` picks the theme before the page shows |
| Social media images | `public/og-en.png` and `og-pl.png`, 1200 × 630 px |
