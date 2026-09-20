import { expect, test } from '@playwright/test';

const routes = ['/', '/app', '/app/tasks', '/app/tasks/new', '/app/progress', '/app/points', '/app/subscription', '/child/access', '/child/demo/tasks', '/privacy', '/terms', '/refunds', '/cookies'];

test('all public and app routes return 200 without horizontal overflow', async ({ page }) => {
  for (const route of routes) {
    const response = await page.goto(route);
    expect(response?.status(), `${route} status`).toBe(200);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `${route} horizontal overflow`).toBeLessThanOrEqual(1);
  }
});

test('parent creates a task and it persists after reload', async ({ page }) => {
  await page.goto('/app/tasks/new');
  await page.getByLabel('Title').fill('Playwright task');
  await page.getByLabel('Subject').fill('Math');
  await page.getByLabel('Date').fill('2026-09-24');
  await page.getByRole('button', { name: 'Save task' }).click();
  await expect(page.getByRole('status')).toContainText('Task saved');
  await page.goto('/app/tasks');
  await expect(page.getByText('Playwright task')).toBeVisible();
  await page.reload();
  await expect(page.getByText('Playwright task')).toBeVisible();
});

test('child completes a task and progress updates once', async ({ page }) => {
  await page.goto('/child/demo/tasks');
  const before = await page.locator('.progress-ring').innerText();
  const todaySection = page.locator('.child-section', { has: page.getByRole('heading', { name: /^Today/ }) });
  const firstTask = todaySection.getByRole('button', { name: /Mark .* complete/ }).first();
  const label = await firstTask.getAttribute('aria-label');
  await firstTask.click();
  const after = await page.locator('.progress-ring').innerText();
  expect(after).not.toBe(before);
  await expect(page.getByRole('button', { name: label ?? '' })).toHaveCount(0);
});

test('task rows expose non color status text', async ({ page }) => {
  await page.goto('/app/tasks');
  await expect(page.getByText('Not completed').first()).toBeVisible();
});

test('parent navigation stays reachable on small screens', async ({ page }) => {
  const small = (page.viewportSize()?.width ?? 1280) <= 800;
  for (const route of ['/app', '/app/tasks', '/app/progress', '/app/points', '/app/subscription', '/app/settings']) {
    await page.goto(route);
    const nav = page.getByRole('navigation', { name: 'Parent navigation' });
    // At least one parent navigation landmark must be visible at every size.
    await expect(nav.filter({ visible: true }).first(), `${route} parent navigation visible`).toBeVisible();
    if (small) {
      const tabbar = page.locator('.app-tabbar');
      await expect(tabbar).toBeVisible();
      // Every bottom-nav target must satisfy the 44px minimum touch size.
      const heights = await tabbar.locator('a').evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height));
      expect(heights.length, `${route} tabbar targets`).toBeGreaterThanOrEqual(6);
      expect(Math.min(...heights), `${route} min tabbar touch height`).toBeGreaterThanOrEqual(44);
    }
  }
});

test("parent bottom nav navigates between sections", async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 1280) > 800, 'bottom nav is a small-screen affordance');
  await page.goto('/app');
  const tabbar = page.locator('.app-tabbar');
  await tabbar.getByRole('link', { name: 'Tasks' }).click();
  await expect(page).toHaveURL(/\/app\/tasks$/);
  await expect(tabbar.getByRole('link', { name: 'Tasks' })).toHaveAttribute('aria-current', 'page');
});
