# maciejwochna.pl

My personal website, in English and Polish. It shows my experience, four projects and how I work.

**[Open the website](https://maciejwochna.pl)** · [Polish version](https://maciejwochna.pl/pl/) · [My projects on GitHub](https://github.com/mcjwochna)

![First screen of the home page](docs/home.png)

## What it does

1. Each page is a static HTML file. The scripts are small: the theme, the menu, the copy button and the before and after slider.
2. All texts are in JSON files, one for each language. A missing or misspelled field stops the build.
3. The light and dark themes use the same styles. The browser remembers the choice.
4. The site is published only after all tests pass in Chromium, Firefox and WebKit.

Built with [Astro](https://astro.build), TypeScript and plain CSS. Hosted on GitHub Pages.

## Run it on your computer

You need Node.js 22.12 or later.

```bash
git clone https://github.com/mcjwochna/mcjwochna.github.io
cd mcjwochna.github.io
npm install
npm run dev
```

The preview opens at http://localhost:4321.

| Command | Result |
|---|---|
| `npm run dev` | Live preview |
| `npm run build` | Checks the code and builds the site in `dist` |
| `npx playwright install` | Downloads the test browsers, needed once |
| `npm test` | Tests the built site, so run the build first |

## Where things are

| Folder | Contents |
|---|---|
| [`src/content`](src/content) | All texts: the home page and the projects |
| [`src/pages`](src/pages) | The home page, the project page and the 404 page |
| [`src/components`](src/components) | Parts of the pages, such as the menu and the project cards |
| [`src/styles`](src/styles) | Colors and layout |
| [`src/lib`](src/lib) | Links, project settings and line break rules |
| [`src/assets`](src/assets) | Photo, project images and fonts |
| [`public`](public) | Files copied without changes: CV, icons and images for shared links |
| [`tests`](tests) | Browser tests |

## How to change it

| What | Where |
|---|---|
| Texts of the home page | [`src/content/home`](src/content/home). Change both languages. `**text**` is bold. In the sample request, the three unclear phrases are in `{braces}` |
| Texts of a project | [`src/content/projects`](src/content/projects), one file per project and language. `` `code` `` is in backticks |
| Order of projects, their images and the last day of the live report | [`src/lib/projects.ts`](src/lib/projects.ts) |
| Name, role, email and links | [`src/lib/site.ts`](src/lib/site.ts) |
| CV | [`public/cv`](public/cv), one PDF per language |
| Photo | `src/assets/portrait.png`, with a transparent background. Without it GitHub does not publish the site |
| Colors of both themes | The top of [`src/styles/base.css`](src/styles/base.css) |
| Images for shared links | `public/og-en.png` and `public/og-pl.png`, 1200 × 630 px |

## How it is published

A push to `main` starts the [deploy workflow](.github/workflows/deploy.yml): build, tests, publication. If a test fails, the website does not change.
