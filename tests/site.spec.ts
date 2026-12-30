import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const WIDTHS = [320, 341, 360, 375, 381, 389, 390, 480, 481, 768, 940, 941, 1024, 1025, 1181, 1440, 1600, 1905, 2560];
const PROJECTS = ['power-bi-group-finance', 'fabric-parallel-notebooks', 'fabric-file-loader', 'clear-ai-writing'];
const REPORT = /^https:\/\/app\.powerbi\.com\/view\?r=/;
const LAST_DAY = '2027-02-25T23:59:00+01:00';
const DAY_AFTER = '2027-02-26T00:01:00+01:00';
const HOME_PAGES = [
  { path: '/', lang: 'en' },
  { path: '/pl/', lang: 'pl' },
];
const PROJECT_PAGES = HOME_PAGES.flatMap(({ path, lang }) =>
  PROJECTS.map((project) => ({ path: `${path}projects/${project}/`, lang, home: path, project })),
);

for (const { path, lang } of [...HOME_PAGES, ...PROJECT_PAGES]) {
  test.describe(path, () => {
    test('has the right language, one h1 and no console errors', async ({ page }) => {
      const errors: string[] = [];
      page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
      page.on('pageerror', (error) => errors.push(error.message));
      await page.goto(path);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await expect(page.locator('h1')).toHaveCount(1);
      expect(errors).toEqual([]);
    });

    test('fits every width', async ({ page }) => {
      await page.goto(path);
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 900 });
        const problems = await page.evaluate(() => {
          const edge = document.querySelector('.top')!.getBoundingClientRect().right;
          const found: string[] = [];
          if (document.documentElement.scrollWidth > innerWidth) found.push('horizontal scroll');
          for (const el of document.querySelectorAll<HTMLElement>('.top a, .top button, .button, .copy, .text-link, summary')) {
            const box = el.getBoundingClientRect();
            if (box.width && (box.height < 43.9 || box.width < 24)) found.push(`small target: ${el.textContent}`);
            if (el.closest('.top') && box.right > edge + 1) found.push(`outside the bar: ${el.textContent}`);
            if (box.right > innerWidth + 1) found.push(`outside the screen: ${el.textContent}`);
          }
          if (document.querySelector('.top')!.getBoundingClientRect().height > 80) found.push('menu in two rows');
          return found;
        });
        expect(problems, `${width} px`).toEqual([]);
      }
    });

    test('has no accessibility violations', async ({ page }) => {
      await page.goto(path);
      for (const width of [390, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        for (const theme of ['light', 'dark']) {
          await page.locator('html').evaluate((el, value) => (el.dataset.theme = value), theme);
          const { violations } = await new AxeBuilder({ page }).analyze();
          expect(violations.map((v) => `${theme}, ${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
        }
      }
    });

    test('has working internal links', async ({ page, request }) => {
      await page.goto(path);
      const hrefs = await page.locator('a[href]').evaluateAll((all) => all.map((a) => a.getAttribute('href')!));
      for (const href of new Set(hrefs)) {
        if (href.startsWith('#')) await expect(page.locator(href)).toHaveCount(1);
        else if (href.startsWith('/')) {
          const response = await request.get(href);
          expect(response.status(), href).toBe(200);
          const id = href.split('#')[1];
          if (id) expect(await response.text(), href).toContain(`id="${id}"`);
        }
      }
    });

    test('no line ends with a short word', async ({ page }) => {
      await page.goto(path);
      const words = lang === 'pl' ? 'a|i|o|u|w|z|aby|albo|co|do|na|niż|od|oraz|po|pod|teraz|za|że|żeby' : 'a|an|and|at|by|for|in|of|on|or|so|that|the|to|I';
      // A normal space after a short word allows a line break there. A non-breaking one does not.
      const breaks = await page.locator('main').evaluate((main, list) => {
        const found = new RegExp(`(?<![\\p{L}\\p{N}'’-])(${list})[ \\n]+\\S+`, 'giu');
        return [...main.querySelectorAll('p, li, dd, dt, h1, h2, h3, q, figcaption')]
          .filter((el) => !el.querySelector('p, li'))
          .flatMap((el) => el.textContent!.match(found) ?? []);
      }, words);
      expect(breaks).toEqual([]);
    });

    test('has its own address, in both languages and in the sitemap', async ({ page, request }) => {
      await page.goto(path);
      const address = (value: string) => `https://maciejwochna.pl${value}`;
      const english = path.replace(/^\/pl/, '');
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', address(path));
      for (const [code, value] of [['en', english], ['pl', `/pl${english}`], ['x-default', english]]) {
        await expect(page.locator(`link[hreflang="${code}"]`)).toHaveAttribute('href', address(value));
      }
      expect(await (await request.get('/sitemap-0.xml')).text()).toContain(`<loc>${address(path)}</loc>`);
    });
  });
}

for (const { path, lang } of HOME_PAGES) {
  test.describe(`home page ${lang}`, () => {
    test('shows the question for the selected phrase, also by keyboard', async ({ page }) => {
      await page.goto(path);
      const answers = page.locator('.answers p');
      await expect(answers.nth(0)).toBeVisible();
      await page.locator('.request label').nth(1).click();
      await expect(answers.nth(1)).toBeVisible();
      await expect(answers.nth(0)).toBeHidden();
      // Safari does not focus a radio button after a click.
      await page.locator('.request input').nth(1).focus();
      await page.keyboard.press('ArrowRight');
      await expect(answers.nth(2)).toBeVisible();
    });

    test('projects are first in the menu, and the main button and the rows lead to them', async ({ page }) => {
      await page.goto(path);
      for (const menu of ['.top nav', '.menu']) {
        await expect(page.locator(`${menu} a`).first()).toHaveAttribute('href', '#projects');
      }
      await expect(page.locator('.hero .button')).toHaveAttribute('href', '#projects');
      const rows = page.locator('.project');
      await expect(rows).toHaveCount(PROJECTS.length);
      for (const [i, project] of PROJECTS.entries()) {
        // The report has more links, so its row is not a link.
        const link = i === 0 ? rows.nth(i).locator('h3 a') : rows.nth(i);
        await expect(link).toHaveAttribute('href', `${path}projects/${project}/`);
        await expect(rows.nth(i).locator('.highlight b')).not.toBeEmpty();
      }
      await expect(rows.first().locator('.cover')).toHaveAttribute('href', `${path}projects/${PROJECTS[0]}/`);
      await expect(rows.first().locator('.report-note')).toContainText('2027');
      await expect(page.locator('.workspace a')).toHaveCount(0);
    });

    test('the report comes first on a computer, its page on a phone, and only the page after the last day', async ({ page }) => {
      const project = `${path}projects/${PROJECTS[0]}/`;
      const row = page.locator('.with-report');
      const links = async () =>
        (await row.locator('.actions a').filter({ visible: true }).evaluateAll((all) => all.map((a) => a.getAttribute('href')!)))
          .map((href) => (REPORT.test(href) ? 'report' : href));
      for (const [now, large, small] of [
        [LAST_DAY, ['report', project], [project, 'report']],
        [DAY_AFTER, [project], [project]],
      ] as const) {
        await page.clock.setFixedTime(now);
        await page.goto(path);
        for (const [width, expected] of [[1440, large], [390, small]] as const) {
          await page.setViewportSize({ width, height: 900 });
          expect(await links(), `${now}, ${width} px`).toEqual(expected);
          await expect(row.locator('.actions .button').filter({ visible: true })).toHaveCount(1);
        }
        const note = expect(row.locator('.report-note'));
        await (now === LAST_DAY ? note.toContainText('2027') : note.not.toContainText('2027'));
      }
      await expect(page.locator('a[href*="app.powerbi.com"]')).toHaveCount(0);
    });

    test('each job shows its results, and the details open and close by keyboard', async ({ page, browserName }) => {
      await page.goto(path);
      const jobs = page.locator('.job');
      expect(await jobs.evaluateAll((all) => all.map((job) => job.querySelectorAll('.work > ul > li').length))).toEqual([3, 2, 2, 1]);
      for (const job of await jobs.all()) {
        const details = job.locator('details');
        await expect(details.locator('ul')).toBeHidden();
        await details.locator('summary').focus();
        await page.keyboard.press('Enter');
        await expect(details.locator('ul')).toBeVisible();
        await expect(details.locator('.less')).toBeVisible();
      }
      if (browserName === 'chromium') {
        const { violations } = await new AxeBuilder({ page }).include('#experience').analyze();
        expect(violations.map((v) => v.id)).toEqual([]);
      }
      await page.keyboard.press('Enter');
      await expect(jobs.last().locator('details ul')).toBeHidden();
    });

    test('both numbers in a result have their unit', async ({ page }) => {
      await page.goto(path);
      const results = page.locator('.key-result b, .facts dt, .highlight b');
      const pairs = (await results.allTextContents()).filter((text) => /\d.*→.*\d/.test(text));
      expect(pairs.length).toBe(4);
      for (const text of pairs) expect(text).toMatch(/^[\d.,]+\u00a0(min|s) → <?[\d.,]+\u00a0\1$/);
    });

    test('project images alternate sides, and on small screens they are above the text', async ({ page }) => {
      await page.goto(path);
      const boxes = (i: number) =>
        page.locator('.project').nth(i).evaluate((row) => {
          const [image, text] = [...row.children].map((el) => el.getBoundingClientRect());
          return { leftOfText: image.left < text.left, aboveText: image.bottom <= text.top + 1 };
        });
      for (const width of [1025, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        expect([(await boxes(0)).leftOfText, (await boxes(1)).leftOfText], `${width} px`).toEqual([true, false]);
      }
      for (const width of [390, 768, 1024]) {
        await page.setViewportSize({ width, height: 844 });
        expect([(await boxes(0)).aboveText, (await boxes(1)).aboveText], `${width} px`).toEqual([true, true]);
      }
    });

    test('small screens: the menu opens, leads to a section and closes', async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(path);
      const menu = page.locator('.menu');
      await menu.locator('summary').click();
      await menu.locator('a[href="#about"]').click();
      await expect(menu).not.toHaveAttribute('open');
      await expect(page.locator('#about h2')).toBeInViewport();
      await menu.locator('summary').click();
      await page.keyboard.press('Escape');
      await expect(menu).not.toHaveAttribute('open');
    });
  });
}

for (const { path, lang, home, project } of PROJECT_PAGES) {
  test.describe(`project page ${path}`, () => {
    test('has its own title and description', async ({ page }) => {
      await page.goto(path);
      const heading = (await page.locator('h1').textContent())!.replaceAll('\u00a0', ' ');
      await expect(page).toHaveTitle(`${heading} – Maciej Wochna`);
      const summary = (await page.locator('.project-head p').first().textContent())!.replaceAll('\u00a0', ' ');
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', summary);
      await expect(page.locator(`.project-head .actions a[href="https://github.com/mcjwochna/${project}"]`)).toBeVisible();
    });

    test('one visible link leads to the home page from any place, on every screen', async ({ page }) => {
      const link = page.locator('.home-link');
      for (const [width, height] of [[320, 640], [390, 844], [768, 1024], [1080, 800], [1440, 900], [1905, 945], [3440, 1440]]) {
        await page.setViewportSize({ width, height });
        await page.goto(path);
        await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
        await expect(link, `${width} px`).toBeInViewport({ ratio: 1 });
        await expect(link).toHaveText(lang === 'pl' ? /Strona główna/ : /Home page/);
      }
      await link.click();
      await expect(page).toHaveURL(home);
      await expect(page.locator('h1')).toBeInViewport();
      await expect(link).toHaveCount(0);
    });

    test('the menu leads to the home page in the same language', async ({ page }) => {
      await page.goto(path);
      await page.locator('.top nav a').first().click();
      await expect(page).toHaveURL(`${home}#projects`);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await expect(page.locator('#projects h2')).toBeInViewport();
    });

    test('a new language opens the same project', async ({ page }) => {
      await page.goto(path);
      const other = HOME_PAGES.find((candidate) => candidate.lang !== lang)!;
      await page.locator(`.languages-switch a[lang="${other.lang}"]`).click();
      await expect(page).toHaveURL(`${other.path}projects/${project}/`);
      await expect(page.locator('html')).toHaveAttribute('lang', other.lang);
    });

    test('the slider works by mouse and keyboard, and the line stays under the pointer', async ({ page }) => {
      await page.goto(path);
      const comparison = page.locator('.comparison');
      const slider = comparison.locator('input');
      const lineAt = () =>
        comparison.evaluate((el) => {
          const box = el.getBoundingClientRect();
          const line = el.querySelector('i')!.getBoundingClientRect();
          return ((line.left + line.width / 2 - box.left) / box.width) * 100;
        });
      await expect(slider).toHaveValue('32');
      expect(await lineAt()).toBeCloseTo(32, 0);

      await comparison.scrollIntoViewIfNeeded();
      const box = (await comparison.boundingBox())!;
      const middle = box.y + box.height / 2;
      await page.mouse.move(box.x + box.width * 0.32, middle);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width * 0.7, middle, { steps: 5 });
      await page.mouse.up();
      expect(Math.abs((await lineAt()) - 70)).toBeLessThan(2);

      const before = Number(await slider.inputValue());
      await slider.focus();
      await page.keyboard.press('ArrowLeft');
      await expect(slider).toHaveValue(String(before - 1));
      expect(await lineAt()).toBeCloseTo(before - 1, 0);
      await page.keyboard.press('Home');
      expect(await lineAt()).toBeCloseTo(0, 0);
      await expect(slider).toHaveCSS('touch-action', 'pan-y');
    });

    test('the technical part opens, closes and has no accessibility violations', async ({ page }) => {
      await page.goto(path);
      const technical = page.locator('.technical');
      await expect(technical.locator('ul')).toBeHidden();
      await technical.locator('summary').click();
      await expect(technical.locator('ul')).toBeVisible();
      const { violations } = await new AxeBuilder({ page }).include('.technical').analyze();
      expect(violations.map((v) => v.id)).toEqual([]);
    });
  });
}

test('a swipe up on the images scrolls the page and does not move the slider', async ({ browser, browserName }) => {
  test.skip(browserName !== 'chromium', 'Only Chromium can simulate a real swipe');
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  await page.goto(PROJECT_PAGES[0].path);
  const comparison = page.locator('.comparison');
  const slider = comparison.locator('input');
  await comparison.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const box = (await comparison.boundingBox())!;
  const middle = box.y + box.height / 2;
  const cdp = await context.newCDPSession(page);
  const swipe = async (x: number, y: number, dx: number, dy: number) => {
    const touch = (type: 'touchStart' | 'touchMove', part: number) =>
      cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [{ x: x + dx * part, y: y + dy * part }] });
    await touch('touchStart', 0);
    for (let step = 1; step <= 10; step++) await touch('touchMove', step / 10);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };

  await swipe(box.width * 0.32, middle, box.width * 0.4, 0);
  await expect.poll(async () => Number(await slider.inputValue())).toBeGreaterThan(65);
  const value = await slider.inputValue();
  const start = await page.evaluate(() => scrollY);
  await swipe(box.width * 0.4, middle, 0, -200);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(start + 50);
  await expect(slider).toHaveValue(value);
  await context.close();
});

test('the page of the report leads to its images, and after the last day not to the report', async ({ page }) => {
  for (const { path } of PROJECT_PAGES.filter(({ project }) => project === PROJECTS[0])) {
    const actions = page.locator('.project-head .actions a').filter({ visible: true });
    const first = async () => (await actions.first().getAttribute('href'))!;
    await page.clock.setFixedTime(LAST_DAY);
    await page.goto(path);
    expect(await first()).toMatch(REPORT);
    await expect(actions.last()).toHaveAttribute('href', '#gallery');
    await page.setViewportSize({ width: 390, height: 844 });
    expect(await first()).toBe('#comparison');
    await page.clock.setFixedTime(DAY_AFTER);
    await page.reload();
    await page.setViewportSize({ width: 1440, height: 900 });
    expect(await first()).toBe('#comparison');
    await expect(page.locator('a[href*="app.powerbi.com"]')).toHaveCount(0);
  }
});

test('longer texts are aligned to the left', async ({ page }) => {
  await page.goto('/pl/');
  for (const text of ['.intro', '.about-text p']) await expect(page.locator(text).first()).toHaveCSS('text-align', 'start');
});

test('the toggle changes the theme by mouse and keyboard, and the theme is remembered in the other language', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  const html = page.locator('html');
  const toggle = page.getByRole('switch', { name: 'Dark theme' });
  await expect(html).toHaveAttribute('data-theme', 'light');
  await expect(toggle).not.toBeChecked();
  await toggle.click();
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await expect(toggle).toBeChecked();
  await toggle.press('Space');
  await expect(html).toHaveAttribute('data-theme', 'light');
  await toggle.press('Enter');
  await page.locator('.languages-switch a[lang="pl"]').click();
  await expect(html).toHaveAttribute('lang', 'pl');
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('switch', { name: 'Ciemny motyw' })).toBeChecked();
});

test('the languages are in the bar from 941 px, and below in the menu', async ({ page }) => {
  await page.goto('/pl/');
  for (const [width, inBar] of [[940, false], [941, true]] as const) {
    await page.setViewportSize({ width, height: 900 });
    await expect(page.locator('.languages-switch')).toBeVisible({ visible: inBar });
    await expect(page.locator('.menu')).toBeVisible({ visible: !inBar });
    await expect(page.locator('.theme-toggle')).toBeVisible();
  }
});

test('changing the language or the theme keeps the place on the page', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const toggle = page.locator('.theme-toggle');
  const top = (id: string) => page.locator(id).evaluate((el) => Math.round(el.getBoundingClientRect().top));
  for (const id of ['#projects', '#experience', '#process', '#references']) {
    await page.locator(id).evaluate((el) => {
      scrollTo({ top: scrollY + el.getBoundingClientRect().top + 100, behavior: 'instant' });
    });
    const start = await top(id);
    for (const theme of ['dark', 'light']) {
      await toggle.click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      expect(await top(id), `${id} ${theme}`).toBe(start);
    }
    for (const lang of ['pl', 'en']) {
      await page.locator(`.languages-switch a[lang="${lang}"]`).click();
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      // Sections differ in height between the languages, so a small shift is expected.
      await expect.poll(async () => Math.abs((await top(id)) - start), `${id} ${lang}`).toBeLessThan(40);
    }
  }
});

test('changing the theme by keyboard does not move the page', async ({ page }) => {
  await page.setViewportSize({ width: 1905, height: 945 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#process');
  const top = () => page.locator('#process').evaluate((el) => Math.round(el.getBoundingClientRect().top));
  await expect.poll(top).toBeLessThan(70);
  const start = await top();
  await page.locator('.theme-toggle').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  // Two frames, so a wrong scroll has time to happen.
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  expect(await top()).toBe(start);
});

test('each language downloads its own CV as a PDF', async ({ page }) => {
  for (const [path, file] of [['/', 'maciej_wochna_cv_eng.pdf'], ['/pl/', 'maciej_wochna_cv_pl.pdf']]) {
    await page.goto(path);
    const links = await page.locator('a[href$=".pdf"]').evaluateAll((all) => all.map((a) => a.getAttribute('href')));
    expect(new Set(links)).toEqual(new Set([`/cv/${file}`]));
    const download = page.waitForEvent('download');
    await page.locator('#experience a[download]').click();
    expect((await download).suggestedFilename()).toBe(file);
  }
});

test('the joke is only at the bottom of the home page', async ({ page }) => {
  for (const { path } of [...HOME_PAGES, ...PROJECT_PAGES]) {
    await page.goto(path);
    await expect(page.locator('footer .joke'), path).toHaveCount(path.includes('projects') ? 0 : 1);
  }
});

test('the e-mail address can be copied', async ({ page, context, browserName }) => {
  if (browserName === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  const copy = page.getByRole('button', { name: 'Copy email' });
  const status = page.locator('.email').getByRole('status');
  const row = page.locator('.email');
  await expect(copy).toBeVisible();
  const before = await row.boundingBox();
  await copy.click();
  await expect(page.locator('.copy-done')).toBeVisible();
  await expect(status).toHaveText('Copied!');
  await expect(page.locator('.copy')).toHaveAccessibleName('Copied!');
  const { violations } = await new AxeBuilder({ page }).include('.email').options({ rules: { 'label-content-name-mismatch': { enabled: true } } }).analyze();
  expect(violations.map((v) => v.id)).toEqual([]);
  expect((await row.boundingBox())!.width).toBe(before!.width);
  if (browserName === 'chromium') {
    const address = await page.locator('.email a').textContent();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(address);
  }
  await expect(page.locator('.copy-idle')).toBeVisible();
  await expect(status).toBeEmpty();
  await expect(copy).toBeVisible();
});

test('when copying fails, the address is selected and a message appears', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('blocked'));
  });
  await page.locator('.copy').click();
  await expect(page.locator('.copy-error')).toBeVisible();
  await expect(page.locator('.email').getByRole('status')).toContainText('could not be copied');
  await expect(page.locator('.copy')).toHaveAccessibleName('Copy failed');
  expect(await page.evaluate(() => getSelection()!.toString())).toBe(await page.locator('.email a').textContent());
  const { violations } = await new AxeBuilder({ page }).include('.email').options({ rules: { 'label-content-name-mismatch': { enabled: true } } }).analyze();
  expect(violations.map((v) => v.id)).toEqual([]);
});

test('the contact links work and follow in order with the Tab key', async ({ page, browserName }) => {
  await page.goto('/');
  const button = page.locator('#contact .button');
  const address = page.locator('.email a');
  await expect(button).toHaveAttribute('href', /^https:\/\/www\.linkedin\.com\/in\//);
  await expect(address).toHaveAttribute('href', /^mailto:/);
  // Safari skips links with Tab unless the user changes its settings.
  if (browserName === 'webkit') return;
  await button.focus();
  await page.keyboard.press('Tab');
  await expect(address).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('.copy')).toBeFocused();
});

test('only the first screen fills a laptop screen', async ({ page }) => {
  await page.setViewportSize({ width: 1905, height: 945 });
  for (const { path } of HOME_PAGES) {
    await page.goto(path);
    const height = (selector: string) => page.locator(selector).evaluate((el) => el.getBoundingClientRect().height);
    const screen = 945 - (await height('.bar'));
    expect(Math.abs((await height('.first-screen')) - screen), path).toBeLessThanOrEqual(2);
    expect(await height('#process'), path).toBeLessThan(screen);
  }
});

test('the menu marks the section being read', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.locator('#about').evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
  await expect(page.locator('.top nav a[aria-current]')).toHaveAttribute('href', '#about');
});

test('a phone has the CV and the other language in the menu, and phrases large enough for a finger', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/pl/');
  const heights = await page
    .locator('.request label')
    .evaluateAll((all) => all.flatMap((label) => [...label.getClientRects()].map((line) => line.height)));
  expect(Math.min(...heights)).toBeGreaterThanOrEqual(43.9);
  await page.locator('.menu summary').click();
  await expect(page.locator('.menu a[download]')).toBeVisible();
  await page.locator('.menu a[lang="en"]').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test('a project page ends with the next project and contact, and its images open in full size', async ({ page, request }) => {
  for (const [i, project] of PROJECTS.entries()) {
    await page.goto(`/pl/projects/${project}/`);
    await expect(page.locator('.next-project')).toHaveAttribute('href', `/pl/projects/${PROJECTS[(i + 1) % PROJECTS.length]}/`);
  }
  await expect(page.locator('.project-end .button')).toHaveAttribute('href', '/pl/#contact');
  const images = await page.locator('.zoom, .zoom-links a').evaluateAll((all) => all.map((a) => a.getAttribute('href')!));
  expect(images.length).toBe(4);
  for (const image of images) expect((await request.get(image)).headers()['content-type']).toContain('image/');
});

test('the photo grows with the screen', async ({ page }) => {
  await page.goto('/pl/');
  const widthAt = async (width: number, height: number) => {
    await page.setViewportSize({ width, height });
    return page.locator('.portrait').evaluate((el) => el.getBoundingClientRect().width);
  };
  expect(await widthAt(1905, 945)).toBeGreaterThan(430);
  expect(await widthAt(3440, 1300)).toBeGreaterThan(580);
});

test('the page does not jump when the font loads late', async ({ browser, browserName }) => {
  test.skip(browserName !== 'chromium', 'Only Chromium measures layout shifts');
  const page = await browser.newPage();
  await page.route('**/*.woff2', async (route) => {
    await new Promise((done) => setTimeout(done, 700));
    await route.continue();
  });
  for (const width of [390, 412, 1440, 1905]) {
    await page.setViewportSize({ width, height: 900 });
    for (const { path } of [...HOME_PAGES, PROJECT_PAGES[0]]) {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const shift = await page.evaluate(
        () =>
          new Promise<number>((done) => {
            let sum = 0;
            new PerformanceObserver((list) => {
              for (const entry of list.getEntries()) sum += (entry as PerformanceEntry & { value: number }).value;
            }).observe({ type: 'layout-shift', buffered: true });
            setTimeout(() => done(sum), 300);
          }),
      );
      // Google calls up to 0.1 good.
      expect(shift, `${path} ${width} px`).toBeLessThan(0.1);
    }
  }
  await page.close();
});

test('a shared link shows the project image, and search engines get structured data', async ({ page, request }) => {
  for (const { path } of [...HOME_PAGES, ...PROJECT_PAGES]) {
    await page.goto(path);
    const image = (await page.locator('meta[property="og:image"]').getAttribute('content'))!;
    expect((await request.get(new URL(image).pathname)).headers()['content-type']).toMatch(/^image\/(jpeg|png)/);
    const data = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
    expect(data['@type'], path).toBe(path.includes('projects') ? 'Article' : 'ProfilePage');
  }
});
