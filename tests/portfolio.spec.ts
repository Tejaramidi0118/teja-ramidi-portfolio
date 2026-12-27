import { expect, test } from '@playwright/test';

const VIEWPORTS = [
  { name: 'xs-320', width: 320, height: 640 },
  { name: 'mobile-375', width: 375, height: 812 },
  { name: 'mobile-390', width: 390, height: 844 },
  { name: 'mobile-430', width: 430, height: 932 },
  { name: 'tablet-768', width: 768, height: 1024 },
  { name: 'laptop-1024', width: 1024, height: 768 },
  { name: 'desktop-1280', width: 1280, height: 800 },
  { name: 'desktop-1440', width: 1440, height: 900 },
  { name: 'desktop-1920', width: 1920, height: 1080 },
];

test.describe('Teja Ramidi Portfolio — Phase 3 Multi-Page Architecture', () => {
  test('navigates all pages via NavDock, browser history, and tests Project Carousel', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const skipBtn = page.getByRole('button', { name: 'Skip' });
    if (await skipBtn.isVisible().catch(() => false)) {
      await skipBtn.click();
    }

    // Home page
    await expect(page.getByRole('heading', { level: 1, name: /Teja Ramidi/i })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Certificates' })).toHaveCount(0);

    // Navigate to Projects via Hero CTA
    await page.getByRole('button', { name: 'Explore Projects' }).click();
    await expect(page).toHaveURL(/\/projects$/);
    await expect(page.getByRole('heading', { level: 1, name: /Projects/i })).toBeVisible();

    // Verify TrustCheck AI active & test Next/Prev carousel controls
    await expect(page.getByRole('heading', { level: 2, name: 'TrustCheck AI' })).toBeVisible();
    await page.getByRole('button', { name: 'Next project' }).click();
    await expect(page.getByText('02 / 08')).toBeVisible();
    await page.getByRole('button', { name: 'Previous project' }).click();
    await expect(page.getByText('01 / 08')).toBeVisible();

    // Filter category
    await page.getByRole('tab', { name: 'Reinforcement Learning' }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'StratDeck' })).toBeVisible();
    await page.getByRole('tab', { name: 'All Projects' }).click();

    // Open & close Case Study Modal
    await page.getByRole('button', { name: 'View Details' }).first().click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByRole('button', { name: 'Close case study' }).click();
    await expect(page.getByRole('dialog')).toBeHidden();

    // Navigate to About, Skills, Contact via NavDock
    await page.getByRole('button', { name: 'About' }).click();
    await expect(page).toHaveURL(/\/about$/);
    await expect(page.getByRole('heading', { level: 1, name: /Behind the Intelligence/i })).toBeVisible();

    await page.getByRole('button', { name: 'Skills' }).click();
    await expect(page).toHaveURL(/\/skills$/);
    await expect(page.getByRole('heading', { level: 1, name: /Technical Skills/i })).toBeVisible();

    await page.getByRole('button', { name: 'Contact' }).click();
    await expect(page).toHaveURL(/\/contact$/);
    await expect(
      page.getByRole('heading', { level: 1, name: /Let's Build Something Intelligent/i }),
    ).toBeVisible();

    // Verify Email Gmail compose link and Copy button
    const emailLink = page.getByRole('link', { name: /Compose email to teja\.ramidi3006@gmail\.com/i });
    await expect(emailLink).toHaveAttribute(
      'href',
      'https://mail.google.com/mail/?view=cm&fs=1&to=teja.ramidi3006%40gmail.com',
    );
    await expect(emailLink).toHaveAttribute('target', '_blank');
    await page.getByRole('button', { name: 'Copy email address' }).click();
    await expect(page.getByText('Email copied!')).toBeVisible();

    // Browser Back navigation
    await page.goBack();
    await expect(page).toHaveURL(/\/skills$/);

    // Ensure removed content is absent
    const bodyText = await page.locator('body').innerText();
    expect(bodyText).not.toMatch(/FlowRead/i);
    expect(bodyText).not.toMatch(/Ernst & Young/i);

    const nonNetworkErrors = errors.filter(
      (e) =>
        !e.includes('Failed to fetch') &&
        !e.includes('ERR_NAME_NOT_RESOLVED') &&
        !e.includes('status of 403'),
    );
    expect(nonNetworkErrors).toEqual([]);
  });

  test('has no horizontal overflow across all responsive viewports', async ({ page }) => {
    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/', { waitUntil: 'domcontentloaded' });
      const skipBtn = page.getByRole('button', { name: 'Skip' });
      if (await skipBtn.isVisible().catch(() => false)) {
        await skipBtn.click();
      }
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(overflow, `Horizontal overflow detected at ${vp.name}`).toBe(false);
    }
  });

  test('respects prefers-reduced-motion and renders fallback cleanly', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    await expect(page.getByRole('dialog', { name: 'Portfolio introduction' })).toBeHidden();
    await expect(page.getByRole('img', { name: /The Emerald Core/i })).toBeVisible();
  });
});
