import { existsSync } from 'node:fs';
import { validatePortfolio } from '../src/utils/validate';
import { test, expect, loadDefaults } from './fixtures';

test.describe('public site', () => {
  test('renders the main sections and nav links', async ({ page }) => {
    await page.goto('/');
    const ids = await page.locator('main > section[id]').evaluateAll((els) => els.map((e) => e.id));
    expect(ids).toEqual(['home', 'about', 'skills', 'projects', 'certifications', 'contact']);
    const nav = page.getByRole('navigation', { name: 'Primary' });
    await expect(nav.getByRole('link', { name: /^(Home|About|Skills|Projects|Contact)$/ })).toHaveCount(5);
  });

  test('hero content, CTAs and safe external links', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Amasha Samarakoon');
    await expect(page.getByText('Tech enthusiast')).toHaveCount(0);
    await expect(page.locator('#home')).not.toContainText('Available for');
    await expect(page.locator('#home img[alt*="Amasha Samarakoon"]')).toBeVisible();
    await expect(page.getByTestId('cta-work')).toHaveText(/View My Work/);
    await expect(page.getByTestId('cta-contact')).toHaveText(/Contact Me/);
    await expect(page.getByTestId('cta-cv')).toHaveCount(0);
    // every external link opens safely
    const unsafe = await page.locator('a[target="_blank"]').evaluateAll((as) => as.filter((a) => !/noopener/.test(a.getAttribute('rel') ?? '')).length);
    expect(unsafe).toBe(0);
    // Edit button hidden for normal visitors
    await expect(page.getByTestId('edit-content-btn')).toHaveCount(0);
  });

  test('View Work Samples scrolls to the Projects section', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('cta-work').click();
    await expect(page.locator('#projects')).toBeInViewport();
    await expect(page).toHaveURL(/#projects$/);
  });

  test('nav links scroll to each section', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    for (const [label, id] of [
      ['About', 'about'],
      ['Skills', 'skills'],
      ['Projects', 'projects'],
      ['Contact', 'contact'],
      ['Home', 'home'],
    ]) {
      await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: label, exact: true }).click();
      await expect(page.locator(`#${id}`)).toBeInViewport();
    }
  });

  test('light body is default, header/footer stay dark, theme persists', async ({ page }) => {
    await page.goto('/');
    const bg = (sel: string) => page.locator(sel).first().evaluate((el) => getComputedStyle(el).backgroundColor);
    await expect(page.locator('html')).not.toHaveClass(/dark/);
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(248, 250, 252)');
    expect(await bg('header')).toBe('rgb(15, 23, 42)');
    expect(await bg('footer')).toBe('rgb(15, 23, 42)');
    await page.getByTestId('theme-toggle').click();
    await expect(page.locator('html')).toHaveClass(/dark/);
    await page.reload();
    await expect(page.locator('html')).toHaveClass(/dark/);
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(15, 23, 42)');
    expect(await bg('header')).toBe('rgb(15, 23, 42)');
    await page.getByTestId('theme-toggle').click();
    await expect(page.locator('html')).not.toHaveClass(/dark/);
  });

  test('four skill cards without percentage ratings', async ({ page }) => {
    await page.goto('/#skills');
    await expect(page.getByTestId('skill-card')).toHaveCount(4);
    await expect(page.locator('#skills')).not.toContainText('%');
  });

  test('project filters show matching projects', async ({ page }) => {
    await page.goto('/#projects');
    const cards = page.getByTestId('project-card');
    await expect(cards).toHaveCount(9);
    await page.getByTestId('filter-ai').click();
    await expect(page.getByTestId('filter-ai')).toHaveAttribute('aria-pressed', 'true');
    await expect(cards).toHaveCount(4);
    for (const c of await cards.all()) await expect(c).toHaveAttribute('data-category', 'ai');
    await page.getByTestId('filter-qa').click();
    await expect(cards).toHaveCount(2);
    await expect(cards.first()).toContainText('Dambulu City Clothing Shop');
    await page.getByTestId('filter-all').click();
    await expect(cards).toHaveCount(9);
  });

  test('sample test-case modal: labelled sample data, keyboard accessible', async ({ page }) => {
    await page.goto('/#projects');
    const opener = page.getByTestId('open-testcases');
    await opener.click();
    const modal = page.getByTestId('testcases-modal');
    await expect(modal).toBeVisible();
    await expect(modal).toHaveAttribute('role', 'dialog');
    await expect(modal.getByTestId('sample-data-note')).toContainText('Sample / demonstration data');
    await expect(modal.getByTestId('test-case')).toHaveCount(4);
    await expect(modal.getByTestId('bug-report')).toHaveCount(1);
    for (const text of ['TC-LOGIN-001', 'Preconditions', 'Test Steps', 'Expected Result', 'Actual Result', 'BUG-CART-017', 'Severity: High', 'Priority: P2']) {
      await expect(modal).toContainText(text);
    }
    // focus trapped inside the dialog
    for (let i = 0; i < 5; i++) {
      await page.keyboard.press('Tab');
      expect(await modal.evaluate((m) => m.contains(document.activeElement))).toBe(true);
    }
    await page.keyboard.press('Escape');
    await expect(modal).toBeHidden();
    await expect(opener).toBeFocused();
  });

  test('project details modal shows role, contributions, screenshots and links', async ({ page }) => {
    await page.goto('/#projects');
    await page.getByTestId('filter-ai').click();
    await page.getByRole('button', { name: 'View details for Multi-Category Waste Classification' }).click();
    const modal = page.getByTestId('project-modal');
    await expect(modal).toContainText('My contributions');
    await expect(modal.locator('img')).toHaveCount(3);
    for (const img of await modal.locator('img').all()) {
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true);
    }
    await expect(modal.getByRole('link', { name: /GitHub Repository/ })).toHaveAttribute(
      'href',
      'https://github.com/AmashaSamarakoon02/Real-World-Multi-Category-Waste-Classification-for-Recycling-and-Sorting',
    );
    await modal.getByRole('button', { name: 'Close dialog' }).click();
    await expect(modal).toBeHidden();
  });

  test('achievements are honest: no IEEE / published claims', async ({ page }) => {
    await page.goto('/#about');
    await expect(page.locator('#about').getByTestId('achievement')).toHaveCount(3);
    const statuses = await page.getByTestId('achievement-status').allTextContents();
    expect(statuses).not.toContain('Published');
    await expect(page.locator('main')).not.toContainText('IEEE');
  });

  test('hidden projects are not shown publicly', async ({ page }) => {
    await page.goto('/#projects');
    await expect(page.locator('#projects')).not.toContainText('i-Computers');
  });

  test('clothing shop card shows the React site, not the Playwright suite', async ({ page }) => {
    await page.goto('/#projects');
    const card = page.getByTestId('project-card').filter({ hasText: 'React E-Commerce Website' });
    await expect(card).toHaveCount(1);
    await expect(card).not.toContainText(/playwright/i);
    await expect(card.getByRole('link', { name: /Live Demo/ })).toHaveAttribute('href', 'https://dambulu-city-clothing-shop.vercel.app/');
    const img = card.locator('img');
    await img.scrollIntoViewIfNeeded();
    await expect(img).toHaveAttribute('src', /Dambulu-City-Clothing-Shop/);
    await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
    await expect(page.locator('#projects')).not.toContainText('Playwright TypeScript Suite');
  });

  test('project images are shown whole and every file loads', async ({ page, request }) => {
    const visible = loadDefaults().projects.filter((p: { visible: boolean }) => p.visible);
    for (const p of visible) {
      for (const src of new Set<string>([p.thumbnail, ...p.screenshots].filter(Boolean))) {
        const res = await request.get(encodeURI(src));
        expect(res.ok(), src).toBe(true);
        expect(res.headers()['content-type'] ?? '', src).not.toContain('text/html');
      }
    }
    await page.goto('/#projects');
    for (const card of await page.getByTestId('project-card').all()) {
      await card.scrollIntoViewIfNeeded();
      await expect(card.locator('img').first()).toHaveCSS('object-fit', 'contain');
    }
    // a square image must not stretch its card's 16:9 frame
    const waste = await page.getByTestId('project-card').filter({ hasText: 'Multi-Category Waste' }).locator('img').boundingBox();
    expect(waste!.width).toBeGreaterThan(waste!.height);
    const finance = page.getByTestId('project-card').filter({ hasText: 'Personal Finance Tracker' });
    await expect(finance.locator('img')).toHaveAttribute('src', /finance-tracker\.png/);
  });

  test('dashboard projects show one picture and the flagship shows its own', async ({ page }) => {
    await page.goto('/#projects');
    for (const [title, file] of [
      ['Personal Finance Tracker', /finance-tracker\.png/],
      ['TechNova RAG', /technova-rag\.png/],
      ['Driver Fatigue', /driver-fatigue\.png/],
      ['Java Selenium TestNG', /selenium-testng\.png/],
      ['E2E Playwright Automation Framework', /134351\.png/],
    ] as const) {
      const card = page.getByTestId('project-card').filter({ has: page.getByRole('heading', { name: title }) });
      await expect(card.locator('img')).toHaveAttribute('src', file);
      await expect(card.getByRole('button', { name: 'Show screenshot 2' })).toHaveCount(0);
    }
  });

  test('short bio and the two project GitHub links', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#home')).toContainText('enjoys learning new technologies and solving real problems');
    for (const [title, repo] of [
      ['E2E Playwright Automation Framework', 'DambuluCityClothingShop_Playwright'],
      ['Driver Fatigue', 'driver_fatigue_system'],
    ]) {
      const card = page.getByTestId('project-card').filter({ has: page.getByRole('heading', { name: title }) });
      await expect(card.getByRole('link', { name: /GitHub Repository/ })).toHaveAttribute('href', `https://github.com/AmashaSamarakoon02/${repo}`);
    }
  });

  test('certificates show their credential ID and the right link label', async ({ page }) => {
    await page.goto('/#certifications');
    const cards = page.getByTestId('certification-card');
    await expect(cards).toHaveCount(8);
    await expect(page.getByTestId('cert-id')).toHaveCount(8);
    await page.getByRole('button', { name: 'View certificate: Introduction to Software Quality Assurance' }).click();
    const modal = page.getByTestId('certification-modal');
    await expect(modal.getByRole('link', { name: /Verify credential/ })).toHaveAttribute('href', /code=1gORlG6Zzz/);
    await expect(modal).toContainText('Participated in');
    await modal.getByTestId('cert-copy-id').click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('1gORlG6Zzz');
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: /View certificate: CAIEP.*Level 1/ }).click();
    await expect(modal.getByRole('link', { name: /Verify credential/ })).toHaveAttribute('href', /CRD-W7Q8YR5E/);
    await expect(modal).toContainText('1 May 2026');
  });

  test('certificate cards have direct, aligned footer links', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/#certifications');
    const expected = [
      ['Software Quality Assurance', 'Verify credential', 'code=1gORlG6Zzz', true],
      ['Web Design for Beginners', 'Verify credential', 'code=Grqpir4CBE', true],
      ['AI/ML Engineer - Stage 1', 'Verify credential', 'code.sliit.org/certificates/kjytcwbaln', true],
      ['AI/ML Engineer - Stage 2', 'Verify credential', 'code.sliit.org/certificates/ffvzr76uz3', true],
      ['Python Master Course', 'Verify credential', 'verify.epiclearneducation.com', true],
      ['Professional Level 1', 'Verify credential', 'verify/CRD-W7Q8YR5E', false],
      ['Professional Level 2', 'Verify credential', 'verify/CRD-38CJAPBT', false],
      ['Introduction to JMeter', 'Verify credential', 'simpli-web.app.link/e/QDZ52zQby8b', true],
    ] as const;
    for (const [title, label, url, pdf] of expected) {
      const card = page.getByTestId('certification-card').filter({ hasText: title });
      await expect(card).toHaveCount(1);
      await expect(card.getByTestId('cert-verify')).toContainText(label);
      expect(await card.getByTestId('cert-verify').getAttribute('href')).toContain(url);
      await expect(card.getByTestId('cert-pdf')).toHaveCount(pdf ? 1 : 0);
      const [c, f] = [await card.boundingBox(), await card.getByTestId('cert-footer').boundingBox()];
      expect(Math.abs(c!.y + c!.height - (f!.y + f!.height))).toBeLessThanOrEqual(2);
    }
  });

  test('hidden testimonial placeholders never appear publicly', async ({ page }) => {
    await page.goto('/#about');
    await expect(page.getByTestId('testimonial')).toHaveCount(0);
    await expect(page.getByTestId('testimonials-block')).toHaveCount(0);
    await expect(page.locator('main')).not.toContainText('Placeholder');
  });

  test('About section shows the about text and quick facts', async ({ page }) => {
    await page.goto('/#about');
    await expect(page.getByRole('heading', { name: 'About Me' })).toBeVisible();
    await expect(page.getByTestId('about-text')).toContainText('152 automated Playwright tests');
    const facts = page.getByTestId('about-facts');
    await expect(facts).toContainText('Location');
    await expect(facts).toContainText('Sri Lanka');
  });
});

test.describe('brand, footer, photo and demo links', () => {
  test('brand is a wordmark and the footer is minimal', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByTestId('brand')).toHaveText('Amasha Samarakoon');
    for (const width of [320, 768, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      const cut = await page.getByTestId('brand').locator('span').first().evaluate((e) => e.scrollWidth > e.clientWidth);
      expect(cut, `brand cut off at ${width}px`).toBe(false);
    }
    const footer = page.locator('footer');
    await expect(footer).toHaveText(`© ${new Date().getFullYear()} Amasha Samarakoon`);
    await expect(footer.getByRole('link')).toHaveCount(3);
    for (const [name, href] of [
      [/GitHub/, 'https://github.com/AmashaSamarakoon02'],
      [/LinkedIn/, 'https://www.linkedin.com/in/amashasamarakoon269'],
      [/Email/, /^mailto:/],
    ] as const) {
      await expect(footer.getByRole('link', { name })).toHaveAttribute('href', href);
    }
  });

  test('hero photo is a circle', async ({ page }) => {
    await page.goto('/');
    const photo = page.getByTestId('hero-photo');
    await expect(photo).toHaveCSS('object-fit', 'cover');
    const frame = photo.locator('..');
    await expect(frame).toHaveCSS('overflow', 'hidden');
    const { w, h, r } = await frame.evaluate((e) => ({ w: e.clientWidth, h: e.clientHeight, r: parseFloat(getComputedStyle(e).borderRadius) }));
    expect(Math.abs(w - h)).toBeLessThanOrEqual(1);
    expect(r).toBeGreaterThanOrEqual(w / 2);
  });

  test('demo links are on the cards and in the pop-ups', async ({ page }) => {
    await page.goto('/#projects');
    const linkedin = 'https://www.linkedin.com/feed/update/urn:li:activity:7530600964584538113/';
    for (const [title, url] of [
      ['CareSync', 'https://www.youtube.com/watch?v=mV2LEa8XoaE'],
      ['Hotel Booking Website', 'https://www.youtube.com/watch?v=FOoI9cQqZI0'],
      ['React E-Commerce Website', linkedin],
      ['E2E Playwright Automation Framework', linkedin],
    ]) {
      const card = page.getByTestId('project-card').filter({ has: page.getByRole('heading', { name: title }) });
      await expect(card.getByTestId('link-demo')).toHaveAttribute('href', url);
      await expect(card.getByTestId('link-demo')).toContainText('Watch Demo');
      await card.getByTestId('open-details').click();
      const modal = page.getByTestId('project-modal');
      await expect(modal.getByTestId('link-demo')).toHaveAttribute('href', url);
      await page.keyboard.press('Escape');
      await expect(modal).toBeHidden();
    }
    await expect(page.getByTestId('link-demo')).toHaveCount(4);
  });
});

test.describe('contact', () => {
  test('copy buttons copy to clipboard with success message', async ({ page }) => {
    await page.goto('/#contact');
    await page.getByTestId('contact-card').filter({ hasText: 'LinkedIn' }).getByTestId('copy-btn').click();
    await expect(page.getByTestId('toast').filter({ hasText: 'LinkedIn copied to clipboard' })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('https://www.linkedin.com/in/amashasamarakoon269');
    await page.getByTestId('contact-card').filter({ hasText: 'Location' }).getByTestId('copy-btn').click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('Sri Lanka');
  });

  test('contact form validation, then hands off to the email app', async ({ page }) => {
    await page.goto('/#contact');
    await expect(page.getByTestId('form-notice')).toContainText('not connected');
    await page.getByTestId('form-submit').click();
    await expect(page.getByText('Please enter your name.')).toBeVisible();
    await expect(page.getByText('Please enter your email address.')).toBeVisible();
    await expect(page.getByText('Please enter a message.')).toBeVisible();
    await expect(page.getByTestId('form-name')).toBeFocused();
    await expect(page.getByTestId('form-name')).toHaveAttribute('aria-invalid', 'true');

    await page.getByTestId('form-name').fill('Jane Recruiter');
    await page.getByTestId('form-email').fill('not-an-email');
    await page.getByTestId('form-message').fill('Hello, we have a QA role.');
    await page.getByTestId('form-submit').click();
    await expect(page.getByText('Please enter a valid email address')).toBeVisible();

    await page.getByTestId('form-email').fill('jane@company.com');
    await page.getByTestId('form-submit').click();
    await expect(page.getByTestId('form-success')).toBeVisible();
  });
});

test.describe('content comes only from portfolio.json', () => {
  test('portfolio.json is valid and every file it names exists', () => {
    const data = loadDefaults();
    const result = validatePortfolio(data);
    expect(result.ok ? [] : result.errors).toEqual([]);
    const files: string[] = [
      data.profile.photo,
      data.profile.cv,
      ...data.projects.filter((p: { visible: boolean }) => p.visible).flatMap((p: { thumbnail: string; screenshots: string[] }) => [p.thumbnail, ...p.screenshots]),
      ...data.certifications.flatMap((c: { image: string; pdfUrl: string }) => [c.image, c.pdfUrl]),
    ].filter((f: string) => f.startsWith('/'));
    expect(files.filter((f) => !existsSync(`public${f}`))).toEqual([]);
  });

  test('certificate dates match the certificates', async ({ page }) => {
    await page.goto('/#certifications');
    for (const [title, date] of [
      ['Professional Level 1', '1 May 2026'],
      ['Professional Level 2', '11 Jun 2026'],
    ]) {
      await expect(page.getByTestId('certification-card').filter({ hasText: title })).toContainText(date);
    }
    for (const title of ['Software Quality Assurance', 'Web Design for Beginners']) {
      await expect(page.getByTestId('certification-card').filter({ hasText: title })).not.toContainText(/20\d\d/);
    }
  });

  test('?edit does nothing and old saved browser data is ignored', async ({ page }) => {
    const old = loadDefaults();
    old.profile.name = 'Old Saved Name';
    await page.addInitScript((json) => {
      localStorage.setItem('portfolio:saved', json);
      localStorage.setItem('portfolio:draft', json);
      sessionStorage.setItem('portfolio:edit-unlocked', '1');
    }, JSON.stringify(old));
    await page.goto('/?edit');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Amasha Samarakoon');
    await expect(page.locator('body')).not.toContainText(/Edit Content|Edit Mode|Open Editor/);
  });
});
