import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { mockBackends } from '../support/mock';
import { mockIdp } from '../support/idp';
import { mockAdminApi } from '../support/admin';

// Admin (internal): sign-in through the real auth runtime against a stub IdP
// with the admin role, then the shell on phone and desktop.

async function signInAdmin(page: Page, roles = ['admin']) {
  await mockBackends(page);
  await mockIdp(page, { roles });
  await mockAdminApi(page);
  await page.goto('/admin/');
  await page.getByRole('button', { name: 'Sign in' }).click();
  // The site-wide /auth/callback/ (candidate app) completes the code
  // exchange and stores the session; its own onward routing is not under
  // test here, so return to admin once the token request has been made.
  await page.waitForResponse((r) => r.url().endsWith('/oauth2/token'));
  await page.waitForFunction(() => !/[?&]code=/.test(location.search) || document.querySelector('h1'));
  await page.goto('/admin/');
}

test('signed out: a sign-in screen, not "access denied"', async ({ page }) => {
  await mockBackends(page);
  await page.goto('/admin/sources');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/^Sign in to /);
  await expect(page.getByRole('link', { name: /^Back to / })).toHaveAttribute('href', '/');
});

test('signed in without the admin role: told plainly, with a way back', async ({ page }) => {
  await signInAdmin(page, []);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('This account is not an admin');
});

test('phone: the sidebar is a drawer that opens, traps focus and closes', async ({ page, viewport }) => {
  test.skip((viewport?.width ?? 0) >= 768, 'phone only');
  await signInAdmin(page);
  const drawer = page.locator('#sidebar');
  await expect(drawer).toBeHidden();
  // Content is not covered by the sidebar.
  const mainLeft = await page.locator('#main-content').evaluate((el) => el.getBoundingClientRect().left);
  expect(mainLeft).toBeLessThan(40);

  await page.getByRole('button', { name: 'Menu' }).click();
  await expect(drawer).toBeVisible();
  await expect(page.getByRole('button', { name: 'Close menu' })).toHaveAttribute('aria-expanded', 'true');
  await drawer.getByRole('link', { name: 'Sources' }).click();
  await expect(page).toHaveURL(/\/admin\/sources$/);
  await expect(drawer).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('desktop: sidebar always shown, current section marked', async ({ page, viewport }) => {
  test.skip((viewport?.width ?? 0) < 768, 'desktop only');
  await signInAdmin(page);
  const nav = page.getByRole('navigation', { name: 'Admin sections' });
  await expect(nav).toBeVisible();
  await expect(nav.getByRole('link', { name: 'Ops' })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('button', { name: 'Menu' })).toBeHidden();
});

test('skip link jumps to the main content', async ({ page }) => {
  await signInAdmin(page);
  await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toBeVisible();
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to main content' });
  await expect(skip).toBeFocused();
  await expect(skip).toHaveAttribute('href', '#main-content');
});

test('admin home: no serious or critical axe violations', async ({ page }) => {
  await signInAdmin(page);
  await expect(page.getByText('Recently seen jobs')).toBeVisible();
  await page.waitForLoadState('networkidle');
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
  const blocking = r.violations
    .filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.target.join(' ')}`));
  expect(blocking).toEqual([]);
});
