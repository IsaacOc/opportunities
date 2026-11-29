import { expect, test } from '@playwright/test';
import { ISSUER, mockBackends } from '../support/mock';
// @ts-ignore -- plain ESM fixture module
import { EXPIRED_SLUG, JOBS, MISSING_SLUG, NOW, SCHOLARSHIP_SLUG } from '../fixtures/data.mjs';

const JOB = JOBS[0];

test.describe('search → job → apply', () => {
  test('find a job, read it, and the apply button names the destination', async ({ page, viewport }) => {
    await page.clock.setFixedTime(new Date(NOW));
    await mockBackends(page);
    await page.goto('/search/?q=enterprise');
    await page.getByRole('link', { name: 'Enterprise Project Manager' }).click();
    await expect(page).toHaveURL(new RegExp(`/jobs/${JOB.slug}/$`));

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Enterprise Project Manager');
    const facts = page.getByTestId('job-facts');
    await expect(facts).toContainText('Nairobi, Kenya');
    await expect(facts).toContainText('Full-time');
    await expect(facts).toContainText('Not stated');
    await expect(page.getByRole('group', { name: /28 days left, closes 27 Dec/ })).toBeVisible();
    // Section labels in the description became headings.
    await expect(page.getByRole('heading', { name: 'The role entails' })).toBeVisible();

    const apply = page.getByTestId('apply-button').filter({ visible: true });
    await expect(apply).toHaveCount(1);
    await expect(apply).toHaveText('Apply on brightermonday.co.ke');
    // Phones get the sticky bar; desktops the apply card.
    const box = await apply.boundingBox();
    if ((viewport?.width ?? 0) < 1024) expect(box!.y + box!.height).toBeGreaterThan(viewport!.height - 90);

    // Signed out: applying goes through sign-in and remembers the intent.
    await apply.click();
    await page.waitForURL((u) => u.origin === ISSUER && u.pathname === '/oauth2/auth');
  });

  test('similar jobs link to other listings, including other kinds', async ({ page }) => {
    await mockBackends(page);
    await page.goto(`/jobs/${JOB.slug}/`);
    const similar = page.getByRole('region', { name: 'Similar jobs' });
    await expect(similar.getByRole('link', { name: 'DAAD Masters Scholarship 2027' })).toHaveAttribute(
      'href',
      `/scholarships/${SCHOLARSHIP_SLUG}/`
    );
  });

  test('"Ask about this job" opens a labelled sheet that Escape closes', async ({ page }) => {
    await mockBackends(page);
    await page.goto(`/jobs/${JOB.slug}/`);
    await page.getByRole('button', { name: 'Ask about this job' }).filter({ visible: true }).click();
    const sheet = page.getByRole('dialog', { name: 'Ask about this job' });
    await expect(sheet).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(sheet).toBeHidden();
  });

  test('a closed listing says so and offers open ones instead of Apply', async ({ page }) => {
    await page.clock.setFixedTime(new Date(NOW));
    await mockBackends(page);
    await page.goto(`/jobs/${EXPIRED_SLUG}/`);
    await expect(page.getByRole('status').filter({ hasText: /closed|expired|no longer/i })).toBeVisible();
    await expect(page.getByTestId('apply-button')).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Browse open jobs' }).first()).toHaveAttribute('href', '/jobs/');
  });

  test('a missing listing gets a real not-found page with a way on', async ({ page }) => {
    await mockBackends(page);
    await page.goto(`/jobs/${MISSING_SLUG}/`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('This job has closed or moved.');
    await expect(page.getByRole('link', { name: 'Browse open jobs' })).toHaveAttribute('href', '/jobs/');
  });

  test('the page does not shift while it loads', async ({ page }) => {
    await mockBackends(page);
    await page.addInitScript(() => {
      (window as unknown as { __cls: number }).__cls = 0;
      new PerformanceObserver((list) => {
        for (const e of list.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) {
          if (!e.hadRecentInput) (window as unknown as { __cls: number }).__cls += e.value;
        }
      }).observe({ type: 'layout-shift', buffered: true });
    });
    await page.goto(`/jobs/${JOB.slug}/`);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.waitForLoadState('networkidle');
    const cls = await page.evaluate(() => (window as unknown as { __cls: number }).__cls);
    expect(cls).toBeLessThan(0.1);
  });
});

test.describe('other listing types are categories, not dead ends', () => {
  test('/scholarships/ lists scholarships and opens one', async ({ page }) => {
    const calls = await mockBackends(page);
    await page.goto('/scholarships/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Scholarships');
    const row = page.getByRole('link', { name: 'DAAD Masters Scholarship 2027' });
    await expect(row).toBeVisible();
    expect(calls.some((c) => c.includes('/api/search?') && c.includes('kind=scholarship'))).toBe(true);
    await row.click();
    await expect(page).toHaveURL(new RegExp(`/scholarships/${SCHOLARSHIP_SLUG}/$`));
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('DAAD Masters Scholarship 2027');
    await expect(page.getByTestId('apply-button').filter({ visible: true })).toHaveText('Apply on example.org');
    await expect(page.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link', { name: 'Scholarships' })).toHaveAttribute(
      'href',
      '/scholarships/'
    );
  });

  for (const path of ['/tenders/', '/funding/', '/deals/']) {
    test(`${path} with nothing open shows a calm empty state`, async ({ page }) => {
      await mockBackends(page);
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      expect(new URL(page.url()).pathname).toBe(path);
      await expect(page.getByTestId('search-no-results')).toContainText('New ones are added every morning');
    });
  }

  test('the categories page links every field and every listing type', async ({ page }) => {
    await mockBackends(page);
    await page.goto('/categories/');
    await expect(page.getByRole('link', { name: /^Programming/ }).first()).toHaveAttribute('href', '/categories/programming/');
    for (const [name, href] of [
      ['Scholarships', '/scholarships/'],
      ['Tenders', '/tenders/'],
      ['Funding', '/funding/'],
      ['Deals', '/deals/'],
    ]) {
      await expect(page.getByRole('main').getByRole('link', { name: new RegExp(`^${name}`) })).toHaveAttribute('href', href);
    }
  });

  test('a category page asks the API for that category', async ({ page }) => {
    const calls = await mockBackends(page);
    await page.goto('/categories/programming/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Programming jobs');
    await expect(page.getByTestId('listing-status')).not.toHaveText(/Loading/);
    expect(calls.some((c) => c.includes('/api/search?') && c.includes('category=programming'))).toBe(true);
  });
});

test.describe('live categories', () => {
  test('the directory lists API categories per listing type with counts and the right links', async ({ page }) => {
    await mockBackends(page);
    await page.goto('/categories/');
    const dir = page.getByTestId('category-directory');
    const jobs = dir.getByRole('region', { name: 'Jobs by category' });
    // A field with its own page links there; one without is a filter on /jobs/.
    await expect(jobs.getByRole('link', { name: /^Programming/ })).toHaveAttribute('href', '/categories/programming/');
    await expect(jobs.getByRole('link', { name: /^Finance & Accounting/ })).toHaveAttribute('href', '/jobs/?category=finance');
    const scholarships = dir.getByRole('region', { name: 'Scholarships by category' });
    await expect(scholarships.getByRole('link', { name: 'Education 4' })).toHaveAttribute('href', '/scholarships/?category=education');
    // Kinds with no categories get no empty section.
    await expect(dir.getByRole('region', { name: 'Tenders by category' })).toHaveCount(0);
  });

  test('a category filter from the URL is applied and removable', async ({ page }) => {
    const calls = await mockBackends(page);
    await page.goto('/jobs/?category=finance');
    await expect(page.getByTestId('listing-status')).not.toHaveText(/Loading/);
    expect(calls.some((c) => c.includes('/api/search?') && c.includes('category=finance'))).toBe(true);
    await expect(page.getByRole('button', { name: 'Remove filter: Finance' })).toBeVisible();
  });
});
