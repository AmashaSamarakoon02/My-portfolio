import { test, expect, overflowReport } from './fixtures';

const WIDTHS = [320, 375, 430, 768, 1024, 1440, 1920];

async function expectNoOverflow(page: import('@playwright/test').Page, label: string) {
  const r = await overflowReport(page);
  expect(r.scrollWidth, `${label}: horizontal overflow — offenders: ${r.offenders.join(' | ')}`).toBeLessThanOrEqual(r.clientWidth);
}

for (const width of WIDTHS) {
  test.describe(`viewport ${width}px`, () => {
    test.use({ viewport: { width, height: 900 } });

    test('no horizontal overflow on the full page', async ({ page }) => {
      await page.goto('/');
      // Scroll through so whileInView animations settle.
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 600) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 40));
        }
      });
      await expectNoOverflow(page, `${width}px`);
    });

    test('no overflow with modals open', async ({ page }) => {
      await page.goto('/#projects');
      await page.getByTestId('open-testcases').first().click();
      const modal = page.getByTestId('testcases-modal');
      await expect(modal).toBeVisible();
      const box = await modal.boundingBox();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(width + 1);
      await expectNoOverflow(page, `${width}px test-case modal`);
      await page.keyboard.press('Escape');
      await page.getByTestId('open-details').first().click();
      await expect(page.getByTestId('project-modal')).toBeVisible();
      await expectNoOverflow(page, `${width}px details modal`);
    });

    test('no overflow with long-content stress data', async ({ page }) => {
      await page.goto('/');
      const changed = await page.evaluate(() => {
        const long = 'Supercalifragilisticexpialidocious-automation-framework-with-an-extremely-long-unbroken-identifier';
        const longUrl = 'https://github.com/AmashaSamarakoon02/' + 'very-long-repository-name-'.repeat(6);
        const put = (sel: string, text: string) => {
          const el = document.querySelector(sel);
          if (!el) throw new Error(`stress target missing: ${sel}`);
          el.textContent = text;
        };
        const targets = [
          '#home h1',
          '#home .eyebrow + h1 ~ p',
          '[data-testid="about-text"] p',
          '[data-testid="about-facts"] dd',
          '[data-testid="achievement"] h4',
          '[data-testid="skill-card"] h3',
          '[data-testid="skill-card"] li',
          '[data-testid="project-card"] h3',
          '[data-testid="project-card"] li span',
          '[data-testid="project-card"] a span.wrap-any',
          '[data-testid="certification-card"] h3',
          '[data-testid="cert-id"]',
        ];
        targets.forEach((t) => put(t, long));
        put('[data-testid="contact-card"] a', longUrl);
        return targets.length + 1;
      });
      expect(changed).toBe(13);
      await expectNoOverflow(page, `${width}px stress`);
    });
  });
}

test.describe('mobile menu', () => {
  test.use({ viewport: { width: 320, height: 700 } });
  test('hamburger opens, navigates and closes without overflow', async ({ page }) => {
    await page.goto('/');
    const toggle = page.getByTestId('menu-toggle');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expectNoOverflow(page, 'menu open');
    await page.locator('#mobile-menu').getByRole('link', { name: 'Contact' }).click();
    await expect(page.locator('#mobile-menu')).toBeHidden();
    await expect(page.locator('#contact')).toBeInViewport();
  });
});
