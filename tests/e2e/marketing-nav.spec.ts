import { test, expect } from '@playwright/test';

test.describe('marketing header navigation', () => {
  test('desktop shows inline nav links and no hamburger', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/');
    const nav = page.locator('header.site-header nav.nav-links');
    await expect(nav).toBeVisible();
    for (const label of ['How it works', 'Features', 'Pricing', 'FAQ']) {
      await expect(nav.getByRole('link', { name: label, exact: true })).toBeVisible();
    }
    await expect(page.locator('.nav-toggle')).toBeHidden();
  });

  test('mobile exposes a hamburger that opens every nav destination', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    const toggle = page.locator('.nav-toggle');
    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');

    // Menu is closed initially.
    const menu = page.locator('#site-menu');
    await expect(menu).toBeHidden();

    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(menu).toBeVisible();

    for (const label of ['How it works', 'Features', 'Pricing', 'FAQ', 'Continue with Google']) {
      const link = menu.getByRole('link', { name: label, exact: true });
      await expect(link).toBeVisible();
      const box = await link.boundingBox();
      expect(box!.height).toBeGreaterThanOrEqual(44);
    }

    // Escape closes it again.
    await page.keyboard.press('Escape');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(menu).toBeHidden();
  });

  test('mobile menu navigates to an anchor section', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.locator('.nav-toggle').click();
    await page.locator('#site-menu').getByRole('link', { name: 'Pricing', exact: true }).click();
    await expect(page.locator('#pricing')).toBeInViewport();
    // Menu collapses after choosing a destination.
    await expect(page.locator('#site-menu')).toBeHidden();
  });

  test('mobile header has no horizontal overflow', async ({ page }) => {
    for (const w of [320, 390, 480, 768]) {
      await page.setViewportSize({ width: w, height: 844 });
      await page.goto('/');
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, `overflow at ${w}px`).toBeLessThanOrEqual(0);
    }
  });
});
