import { test, expect } from '@playwright/test';

test.describe('1-on-1 sessions offer', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
  });

  test('section, price, CTA and nav wiring are present', async ({ page }) => {
    const section = page.locator('#sessions');
    await expect(section).toHaveCount(1);
    await expect(section).toContainText('1-on-1 Sessions');
    await expect(section).toContainText('$20');
    await expect(
      section.getByRole('link', { name: /book on whatsapp/i })
    ).toHaveAttribute('href', /^https:\/\/wa\.me\/6281314743412\?/);

    await expect(page.locator('.nav-link[href="#sessions"]')).toBeVisible();
    await expect(page.locator('.side-nav-dot[data-section="sessions"]')).toHaveCount(1);
    await expect(page.locator('.palette-item[href="#sessions"]')).toHaveCount(1);
  });

  test('layout guards: nav height and desktop card width', async ({ page }) => {
    // Measure the scrolled state too: .nav.scrolled changes padding and can
    // add a row on small screens.
    await page.evaluate(() => {
      document.documentElement.style.scrollBehavior = 'auto';
      window.scrollTo(0, 1000);
    });
    await page.waitForTimeout(600);
    const navH = await page.locator('.nav').evaluate((el) => el.getBoundingClientRect().height);
    expect(navH).toBeLessThanOrEqual(160);

    // Jumping to #sessions must not leave its heading under the fixed nav.
    await page.evaluate(() => {
      document.documentElement.style.scrollBehavior = 'auto';
      window.scrollTo(0, 0);
    });
    await page.locator('.nav-link[href="#sessions"]').click();
    await page.waitForTimeout(600);
    const hiddenBy = await page.evaluate(() => {
      const nav = document.querySelector('.nav').getBoundingClientRect();
      const title = document.querySelector('#sessions .section-title').getBoundingClientRect();
      return Math.max(0, Math.round(nav.bottom - title.top));
    });
    expect(hiddenBy).toBe(0);
    const cardOpacity = await page
      .locator('#sessions .oss-card')
      .evaluate((el) => getComputedStyle(el).opacity);
    expect(cardOpacity).toBe('1');

    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const cardW = await page.locator('#sessions .oss-card').evaluate((el) => el.getBoundingClientRect().width);
    expect(cardW).toBeGreaterThanOrEqual(700);
    expect(cardW).toBeLessThanOrEqual(900);
  });
});
