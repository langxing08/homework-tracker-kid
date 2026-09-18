import { test, expect } from '@playwright/test';

// Approved information architecture: the full Pricing section must sit immediately
// after the Hero, before the product preview, problem, value proposition, how it
// works, features, parent control/privacy, FAQ, and final CTA.
const EXPECTED_ORDER = [
  'hero',
  'pricing',
  'product preview',
  'problem',
  'value proposition',
  'how it works',
  'core features',
  'parent control',
  'faq',
  'cta',
];

test.describe('homepage information architecture', () => {
  test('sections render in the approved order with pricing directly after the hero', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/');

    const sections = await page.evaluate(() => {
      return [...document.querySelectorAll('main section')].map((s) => {
        const kicker = s.querySelector('.kicker, .eyebrow')?.textContent.trim() ?? '';
        return { id: s.id, cls: s.className, kicker };
      });
    });

    // Hero is first, Pricing is second.
    expect(sections[0].cls).toContain('hero');
    expect(sections[1].id).toBe('pricing');

    // Pricing sits flush against the bottom of the hero (no section in between).
    const flush = await page.evaluate(() => {
      const hero = document.querySelector('main section.hero');
      const pricing = document.getElementById('pricing');
      if (!hero || !pricing) return false;
      return Math.abs(hero.getBoundingClientRect().bottom - pricing.getBoundingClientRect().top) <= 1;
    });
    expect(flush, 'pricing should start exactly where the hero ends').toBe(true);

    // Each approved section appears exactly once.
    for (const label of ['how', 'features', 'faq', 'pricing']) {
      await expect(page.locator(`main section#${label}`)).toHaveCount(1);
    }

    // Order of the identifying kickers.
    const kickers = sections.map((s) => s.kicker.toLowerCase());
    const seq = EXPECTED_ORDER.map((name) => kickers.findIndex((k) => k.includes(name)));
    const present = seq.filter((i) => i >= 0);
    const sorted = [...present].sort((a, b) => a - b);
    expect(present).toEqual(sorted);
  });

  test('pricing plans keep functional checkout links and approved prices', async ({ page }) => {
    await page.goto('/');
    const pricing = page.locator('#pricing');
    await expect(pricing.locator('.price-card')).toHaveCount(2);
    await expect(pricing.locator('a[href="/checkout?plan=basic"]')).toHaveCount(1);
    await expect(pricing.locator('a[href="/checkout?plan=plus"]')).toHaveCount(1);
    await expect(pricing).toContainText('$9.90');
    await expect(pricing).toContainText('$19.90');
  });

  test('pricing keeps annual selected and exposes separate monthly and annual choices', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/');
    const basic = page.locator('#pricing .price-card').first();
    await expect(basic.locator('.billing-option')).toHaveCount(2);
    await expect(basic.locator('.billing-option').first()).toHaveAttribute('aria-pressed', 'true');
    await expect(basic.locator('.billing-option').first()).toContainText('$99');
    await expect(basic.locator('.billing-option').first()).toContainText('Recommended');
    await expect(basic.locator('.price-selected')).toContainText('$99');
    await basic.locator('.billing-option').nth(1).click();
    await expect(basic.locator('.price-selected')).toContainText('$9.90');
    await expect(basic.locator('a[href*="billing=monthly"]')).toHaveCount(1);
  });

  test('trial copy uses the approved free trial wording', async ({ page }) => {
    await page.goto('/');
    const body = await page.locator('body').innerText();
    expect(body.toLowerCase()).not.toContain('free period');
    expect(body.toLowerCase()).toContain('free trial');
  });
});

// The approved layout centers the Pricing card group, while keeping the
// Pricing heading and disclosure copy aligned to the content edge. How it
// works and FAQ headings remain centered, with four steps in one row.
test.describe('approved horizontal alignment', () => {
  for (const width of [1280, 1440]) {
    test(`centered sections are horizontally centered at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 1000 });
      await page.goto('/');

      const gaps = await page.evaluate(() => {
        const measure = (sel: string) => {
          const el = document.querySelector(sel);
          if (!el) return null;
          const b = el.getBoundingClientRect();
          const p = el.parentElement!.getBoundingClientRect();
          return {
            left: Math.round(b.left - p.left),
            right: Math.round(p.right - b.right),
            align: getComputedStyle(el).textAlign,
          };
        };
        return {
          pricingHeading: measure('#pricing .section-heading'),
          pricingGrid: measure('#pricing .pricing'),
          pricingNote: measure('#pricing .price-note'),
          howHeading: measure('#how .section-heading'),
          faqHeading: measure('#faq .section-heading'),
          faqBlock: measure('#faq .faq'),
        };
      });

      for (const name of ['pricingGrid', 'howHeading', 'faqHeading', 'faqBlock'] as const) {
        const box = gaps[name];
        expect(box, `${name} should exist`).not.toBeNull();
        expect(Math.abs(box!.left - box!.right), `${name} should be horizontally centered`).toBeLessThanOrEqual(2);
      }
      expect(gaps.pricingHeading!.align).toBe('start');
      expect(gaps.pricingHeading!.left).toBeLessThanOrEqual(2);
      expect(gaps.pricingNote!.align).toBe('left');
      expect(gaps.pricingNote!.left).toBeLessThanOrEqual(2);
      expect(gaps.howHeading!.align).toBe('center');
      expect(gaps.faqHeading!.align).toBe('center');
    });
  }

  test('how it works renders four steps in a single row on desktop', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto('/');
    const layout = await page.evaluate(() => {
      const steps = document.querySelector('#how .steps');
      if (!steps) return null;
      const tops = [...steps.children].map((c) => Math.round(c.getBoundingClientRect().top));
      return { count: steps.children.length, rows: new Set(tops).size };
    });
    expect(layout).not.toBeNull();
    expect(layout!.count).toBe(4);
    expect(layout!.rows, 'four steps should share one row').toBe(1);
  });
});
