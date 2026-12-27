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
          for (const el of document.querySelectorAll<HTMLElement>('.top a, .button, .text-link, summary')) {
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
        const { violations } = await new AxeBuilder({ page }).analyze();
        expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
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
      await menu.locator('a[href="#tools"]').click();
      await expect(menu).not.toHaveAttribute('open');
      await expect(page.locator('#tools h2')).toBeInViewport();
      await menu.locator('summary').click();
      await page.keyboard.press('Escape');
      await expect(menu).not.toHaveAttribute('open');
    });
  });
}

test('the CV downloads as a PDF', async ({ page }) => {
  await page.goto('/');
  const download = page.waitForEvent('download');
  await page.locator('a[download]').click();
  expect((await download).suggestedFilename()).toBe('Maciej_Wochna_CV.pdf');
});

test('the menu marks the section being read', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.locator('#tools').evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
  await expect(page.locator('.top nav a[aria-current]')).toHaveAttribute('href', '#tools');
});
