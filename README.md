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
| Texts | `src/content/home/en.json` and `pl.json`. `**text**` is highlighted. In the sample request, unclear phrases are in `{braces}` |
| Photo | Save it as `src/assets/portrait.png` (or `.webp`, `.avif`, `.jpg`). It replaces the placeholder |
| CV | `public/cv/Maciej_Wochna_CV.pdf`, the version without a phone number |
| Colours and layout | `src/styles/global.css` |
| Social media images | `public/og-en.png` and `og-pl.png`, 1200 × 630 px |
