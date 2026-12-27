import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const WIDTHS = [320, 360, 390, 768, 1024, 1181, 1440, 1600, 1905, 2560];
const PAGES = [
  { path: '/', lang: 'en' },
  { path: '/pl/', lang: 'pl' },
];

for (const { path, lang } of PAGES) {
  test.describe(lang, () => {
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
          const found: string[] = [];
          if (document.documentElement.scrollWidth > innerWidth) found.push('horizontal scroll');
          for (const el of document.querySelectorAll<HTMLElement>('.top a:not(.options a), .button, .copy, .text-link, summary')) {
            const box = el.getBoundingClientRect();
            if (box.width && (box.height < 43.9 || box.width < 24)) found.push(`small target: ${el.textContent}`);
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

    test('has working internal links', async ({ page, request }) => {
      await page.goto(path);
      const hrefs = await page.locator('a[href]').evaluateAll((all) => all.map((a) => a.getAttribute('href')!));
      for (const href of new Set(hrefs)) {
        if (href.startsWith('#')) await expect(page.locator(href)).toHaveCount(1);
        else if (href.startsWith('/')) expect((await request.get(href)).status(), href).toBe(200);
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

test('the settings change the theme and the language, and the theme is remembered', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  const html = page.locator('html');
  const settings = page.locator('.settings');
  await expect(html).toHaveAttribute('data-theme', 'light');
  await settings.locator('summary').click();
  await settings.getByRole('button', { name: 'Dark' }).click();
  await expect(html).toHaveAttribute('data-theme', 'dark');
  const { violations } = await new AxeBuilder({ page }).include('.settings').analyze();
  expect(violations.map((v) => v.id)).toEqual([]);
  await settings.getByRole('link', { name: 'Polski' }).click();
  await expect(html).toHaveAttribute('lang', 'pl');
  await expect(html).toHaveAttribute('data-theme', 'dark');
});

test('changing the language or the theme keeps the place on the page', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const settings = page.locator('.settings');
  const top = (id: string) => page.locator(id).evaluate((el) => Math.round(el.getBoundingClientRect().top));
  for (const id of ['#experience', '#process', '#references']) {
    await page.locator(id).evaluate((el) => {
      scrollTo({ top: scrollY + el.getBoundingClientRect().top + 100, behavior: 'instant' });
    });
    const start = await top(id);
    await settings.locator('summary').click();
    for (const choice of ['[data-theme-choice="dark"]', '[data-theme-choice="light"]']) {
      await settings.locator(choice).click();
      expect(await top(id), `${id} ${choice}`).toBe(start);
    }
    // The settings are still open here and closed again on the new page.
    for (const lang of ['pl', 'en']) {
      if (lang === 'en') await settings.locator('summary').click();
      await settings.locator(`a[lang="${lang}"]`).click();
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      // Sections differ in height between the languages, so a small shift is expected.
      await expect.poll(async () => Math.abs((await top(id)) - start), `${id} ${lang}`).toBeLessThan(40);
    }
  }
});

test('using the settings by keyboard does not move the page', async ({ page }) => {
  await page.setViewportSize({ width: 1905, height: 945 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#process');
  const top = () => page.locator('#process').evaluate((el) => Math.round(el.getBoundingClientRect().top));
  await expect.poll(top).toBeLessThan(70);
  const start = await top();
  await page.locator('.settings summary').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.settings')).toHaveAttribute('open');
  await page.keyboard.press('Escape');
  await expect(page.locator('.settings')).not.toHaveAttribute('open');
  // Two frames, so a wrong scroll has time to happen.
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  expect(await top()).toBe(start);
});

test('the CV downloads as a PDF', async ({ page }) => {
  await page.goto('/');
  const download = page.waitForEvent('download');
  await page.locator('a[download]').click();
  expect((await download).suggestedFilename()).toBe('Maciej_Wochna_CV.pdf');
});

test('the e-mail address can be copied', async ({ page, context, browserName }) => {
  if (browserName === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  const copy = page.locator('.copy');
  await copy.click();
  await expect(copy).toHaveText('Copied');
  if (browserName === 'chromium') {
    const address = await page.locator('.email a').textContent();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(address);
  }
  await expect(copy).toHaveText('Copy');
});

test('only the first screen fills a laptop screen', async ({ page }) => {
  await page.setViewportSize({ width: 1905, height: 945 });
  for (const { path } of PAGES) {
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
