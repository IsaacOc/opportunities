import { expect, test } from '@playwright/test';
import { mockBackends } from '../support/mock';
// @ts-ignore -- plain ESM fixture module
import { OTHER_KINDS } from '../fixtures/data.mjs';

// Scholarships, tenders, deals and funding are listing types like jobs: each
// has a list page and detail pages built from the same templates and filters.
const TYPES = [
  { kind: 'scholarship', path: '/scholarships/', heading: 'Scholarships' },
  { kind: 'tender', path: '/tenders/', heading: 'Tenders' },
  { kind: 'deal', path: '/deals/', heading: 'Deals' },
  { kind: 'funding', path: '/funding/', heading: 'Funding' },
] as const;

for (const t of TYPES) {
  const item = OTHER_KINDS.find((x: { kind: string }) => x.kind === t.kind);

  test(`${t.path} lists ${t.kind} listings and links to their detail pages`, async ({ page, request }) => {
    const res = await request.get(t.path, { maxRedirects: 0 });
    expect(res.status()).toBe(200);

    const calls = await mockBackends(page);
    await page.goto(t.path);
    await expect(page.getByRole('heading', { level: 1, name: t.heading })).toBeVisible();
    const row = page.getByRole('link', { name: item.title });
    await expect(row).toHaveAttribute('href', `${t.path}${item.slug}/`);
    expect(calls.some((c) => c.includes('/api/search?') && c.includes(`kind=${t.kind}`))).toBe(true);
    // Only this type is listed.
    await expect(page.getByTestId('job-row-title')).toHaveCount(1);

    await row.click();
    await expect(page).toHaveURL(new RegExp(`${t.path}${item.slug}/$`));
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(item.title);
    await expect(
      page.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link', { name: t.heading })
    ).toHaveAttribute('href', t.path);
  });

  test(`${t.path} with no match shows a calm empty state with a way out`, async ({ page }) => {
    await mockBackends(page);
    await page.goto(`${t.path}?q=zzqxqzzqx`);
    const empty = page.getByTestId('search-no-results');
    await expect(empty).toContainText('Nothing matches “zzqxqzzqx” yet');
    await expect(empty.getByRole('link', { name: `Browse all ${t.heading.toLowerCase()}` })).toHaveAttribute('href', t.path);
  });
}

test('/jobs/ asks for jobs only, with exactly the request preloaded in <head>', async ({ page }) => {
  const warnings: string[] = [];
  page.on('console', (m) => {
    if (/preload/i.test(m.text())) warnings.push(m.text());
  });
  const calls = await mockBackends(page);
  await page.goto('/jobs/');
  await expect(page.getByTestId('job-row-title').first()).toBeVisible();
  await page.waitForLoadState('networkidle');
  expect(calls.filter((c) => c.startsWith('/opportunities/api/search?'))).toEqual([
    '/opportunities/api/search?kind=job&sort=recent&limit=25',
  ]);
  expect(warnings).toEqual([]);
});

test('category pages for any slug load the listing shell, curated ones keep their own page', async ({ request }) => {
  const shell = await (await request.get('/categories/healthcare-but-not-curated/', { maxRedirects: 0 })).text();
  expect(shell).toMatch(/data-category-from-path/);
  const curated = await (await request.get('/categories/programming/', { maxRedirects: 0 })).text();
  expect(curated).toMatch(/<link rel="?canonical"? href="?https:\/\/opportunities\.stawi\.org\/categories\/programming\/"?/);
  expect(curated).toMatch(/data-category="?programming"?/);
});
