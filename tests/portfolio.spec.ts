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

test.describe('Teja Ramidi Portfolio & Interactive 3D AI Lab', () => {
  test('Experience Selector -> Classic Portfolio regression & navigation', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const skipBtn = page.getByRole('button', { name: 'Skip Intro' });
    if (await skipBtn.isVisible().catch(() => false)) {
      await skipBtn.click();
    }

    // Experience Selector
    await expect(page.getByText('Choose how you want to explore my work.')).toBeVisible();
    await page.getByRole('button', { name: 'View Portfolio' }).click();
    await expect(page).toHaveURL(/\/classic$/);
    await expect(page.getByRole('heading', { level: 1, name: /Teja Ramidi/i })).toBeVisible();

    // Classic Projects Carousel + Multiverse
    await page.getByRole('button', { name: 'Explore Projects' }).click();
    await expect(page).toHaveURL(/\/classic\/projects$/);
    await expect(page.getByRole('heading', { level: 1, name: /Projects/i })).toBeVisible();

    const projectSection = page.locator('section[data-active-universe]');
    await expect(projectSection).toHaveAttribute('data-active-universe', 'echomind');
    await expect(page.getByRole('heading', { level: 2, name: 'EchoMind' })).toBeVisible();

    await page.getByRole('button', { name: 'Next project' }).click();
    await expect(page.getByText('02 / 08', { exact: true })).toBeVisible();
    await expect(projectSection).toHaveAttribute('data-active-universe', 'physiograph');

    // Rapid navigation cancellation check
    await page.getByRole('button', { name: 'Next project' }).click();
    await page.getByRole('button', { name: 'Next project' }).click();
    await expect(page.getByText('04 / 08', { exact: true })).toBeVisible();
    await expect(projectSection).toHaveAttribute('data-active-universe', 'trustcheck-ai');

    // Return to first project
    await page.getByRole('button', { name: 'Previous project' }).click();
    await page.getByRole('button', { name: 'Previous project' }).click();
    await page.getByRole('button', { name: 'Previous project' }).click();
    await expect(page.getByText('01 / 08', { exact: true })).toBeVisible();

    // Filter category
    await page.getByRole('tab', { name: 'Reinforcement Learning' }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'StratDeck' })).toBeVisible();
    await expect(projectSection).toHaveAttribute('data-active-universe', 'stratdeck');
    await page.getByRole('tab', { name: 'All Projects' }).click();

    // Open & close Case Study Modal (multiverse dims when modal opens)
    await page.getByRole('button', { name: 'View Details' }).first().click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.locator('[data-universe-id]').first()).toHaveCSS('opacity', '0.38');
    await page.getByRole('button', { name: 'Close case study' }).click();
    await expect(page.getByRole('dialog')).toBeHidden();

    // Navigate to About, Skills, Contact via NavDock (verifying zero multiverse leakage)
    await page.getByRole('button', { name: 'About' }).click();
    await expect(page).toHaveURL(/\/classic\/about$/);
    await expect(page.locator('[data-universe-id]')).toHaveCount(0);
    await expect(page.getByText('Amrita Vishwa Vidyapeetham, Amritapuri')).toBeVisible();

    await page.getByRole('button', { name: 'Skills' }).click();
    await expect(page).toHaveURL(/\/classic\/skills$/);
    await expect(page.getByRole('heading', { level: 1, name: /Technical Skills/i })).toBeVisible();

    await page.getByRole('button', { name: 'Contact' }).click();
    await expect(page).toHaveURL(/\/classic\/connect$/);

    const bodyText = await page.locator('body').innerText();
    expect(bodyText).not.toMatch(/FlowRead/i);
    expect(bodyText).not.toMatch(/Ernst & Young/i);
    expect(errors).toEqual([]);
  });

  test('AI Lab campus map, workstations, assistant, and exit to Classic', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/lab', { waitUntil: 'domcontentloaded' });

    const skipBtn = page.getByRole('button', { name: 'Skip' });
    if (await skipBtn.isVisible().catch(() => false)) {
      await skipBtn.click();
    }

    await expect(page.getByText("Teja's AI Lab", { exact: true })).toBeVisible();

    // Open Campus Map & open NLP Lab workstation
    await page.getByRole('button', { name: /Map/i }).click();
    await expect(page.getByRole('dialog', { name: 'Campus Map and Directory' })).toBeVisible();
    await page.getByRole('button', { name: 'Open', exact: true }).nth(1).click();

    await expect(page.getByRole('dialog', { name: 'NLP Lab' })).toBeVisible();
    await page.getByRole('button', { name: 'Experiment' }).click();
    await expect(page.getByText(/Mode:/i)).toBeVisible();
    await page.getByRole('button', { name: 'Close workstation' }).click();

    // Open NEXUS Assistant & ask a question
    await page.getByRole('button', { name: 'Open NEXUS AI Assistant' }).click();
    await page.getByPlaceholder('Ask NEXUS or request a lab...').fill('Which projects use PyTorch?');
    await page.getByRole('button', { name: 'Send message' }).click();
    await expect(page.getByText(/Projects built with PyTorch include/i)).toBeVisible();

    // Exit back to Classic Portfolio
    await page.getByRole('button', { name: 'Classic Portfolio' }).click();
    await expect(page).toHaveURL(/\/classic$/);
  });

  test('self-building intro plays once on /classic, supports Escape, Replay, and skips on direct /classic/projects', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });

    // Direct /classic/projects must not show the Home intro
    await page.goto('/classic/projects', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('dialog', { name: 'Portfolio self-building introduction' })).toBeHidden();
    await expect(page.getByRole('heading', { level: 1, name: /Projects/i })).toBeVisible();

    // Navigate to /classic -> intro plays once per session
    await page.goto('/classic', { waitUntil: 'domcontentloaded' });
    const introDialog = page.getByRole('dialog', { name: 'Portfolio self-building introduction' });
    await expect(introDialog).toBeVisible();

    // Escape key skips immediately
    await page.keyboard.press('Escape');
    await expect(introDialog).toBeHidden();

    // Replay intro button brings it back and can be skipped via Skip Intro
    await page.getByRole('button', { name: /Replay intro/i }).click();
    await expect(introDialog).toBeVisible();
    await page.getByRole('button', { name: 'Skip Intro' }).click();
    await expect(introDialog).toBeHidden();
  });

  test('restored About Me interactive branching timeline navigates all 6 milestones and finale', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/about', { waitUntil: 'domcontentloaded' });

    await expect(page.getByText(/WHERE IT BEGAN/i).first()).toBeVisible();
    await expect(page.getByText(/St\. Peter’s Central Public School/i).first()).toBeVisible();

    const nextBtn = page.getByRole('button', { name: /Next milestone/i });
    const prevBtn = page.getByRole('button', { name: /Previous milestone/i });

    // Step through milestones 01 -> 06
    await nextBtn.click();
    await expect(page.getByText(/BUILDING FOUNDATIONS/i)).toBeVisible();

    await nextBtn.click();
    await expect(page.getByText(/ENTERING ARTIFICIAL INTELLIGENCE/i)).toBeVisible();

    await nextBtn.click();
    await expect(page.getByText(/MACHINE LEARNING/i).first()).toBeVisible();

    await nextBtn.click();
    await expect(page.getByText(/ADVANCED ARTIFICIAL INTELLIGENCE/i)).toBeVisible();

    await nextBtn.click();
    await expect(page.getByText(/GENERATIVE AND AGENTIC AI/i)).toBeVisible();

    // Advance to Finale ("Still evolving.")
    await nextBtn.click();
    await expect(page.getByText(/Still evolving\./i)).toBeVisible();

    // Reverse navigation Finale -> 06 -> 05
    await prevBtn.click();
    await expect(page.getByText(/GENERATIVE AND AGENTIC AI/i)).toBeVisible();
    await page.waitForTimeout(350);
    await prevBtn.click();
    await expect(page.getByText(/ADVANCED ARTIFICIAL INTELLIGENCE/i)).toBeVisible();

    // Direct milestone selection (01)
    await page.getByRole('tab', { name: 'Milestone 01' }).click();
    await expect(page.getByText(/St\. Peter’s Central Public School/i).first()).toBeVisible();
  });

  test('has no horizontal overflow across all responsive viewports', async ({ page }) => {
    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/', { waitUntil: 'domcontentloaded' });
      const skipBtn = page.getByRole('button', { name: 'Skip Intro' });
      if (await skipBtn.isVisible().catch(() => false)) {
        await skipBtn.click();
      }
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(overflow, `Horizontal overflow detected at ${vp.name}`).toBe(false);
    }
  });

  test('respects prefers-reduced-motion across Classic and AI Lab fallbacks', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1280, height: 800 });

    await page.goto('/classic', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('dialog', { name: 'Portfolio self-building introduction' })).toBeHidden();
    await expect(page.getByRole('img', { name: /The Emerald Core/i })).toBeVisible();

    await page.goto('/lab', { waitUntil: 'domcontentloaded' });
    await expect(page.getByText('2D Campus Directory Fallback')).toBeVisible();
  });

  test('miniature NEXUS companion quick menu, hide/restore, and safe placement', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/classic', { waitUntil: 'domcontentloaded' });

    const skipBtn = page.getByRole('button', { name: 'Skip Intro' });
    if (await skipBtn.isVisible().catch(() => false)) {
      await skipBtn.click();
    }

    const companion = page.getByTestId('nexus-companion');
    await expect(companion).toBeVisible();

    // Open quick menu via click, verify shortcuts & 30s Recruiter Fast-Track
    await companion.getByRole('button', { name: /NEXUS AI companion/i }).click();
    const menu = page.getByRole('dialog', { name: 'NEXUS quick navigation menu' });
    await expect(menu).toBeVisible();
    await expect(menu.getByRole('button', { name: '30s Recruiter Fast-Track' })).toBeVisible();
    await expect(menu.getByRole('button', { name: 'Explore Projects' })).toBeVisible();
    await expect(menu.getByRole('button', { name: 'Enter AI Lab' })).toBeVisible();

    // Launch 30s Recruiter Fast-Track & step through stops
    await menu.getByRole('button', { name: '30s Recruiter Fast-Track' }).click();
    const fastTrack = page.getByRole('dialog', { name: '30-second recruiter fast-track tour' });
    await expect(fastTrack).toBeVisible();
    await expect(fastTrack.getByText('Education & AI Focus')).toBeVisible();
    await fastTrack.getByRole('button', { name: 'Next fast-track stop' }).click();
    await expect(fastTrack.getByText('EchoMind')).toBeVisible();
    await fastTrack.getByRole('button', { name: 'Exit recruiter fast-track' }).click();
    await expect(fastTrack).toBeHidden();

    // Re-open menu -> Hide & restore NEXUS
    await companion.getByRole('button', { name: /NEXUS AI companion/i }).click();
    await menu.getByRole('button', { name: 'Hide' }).click();
    await expect(companion).toBeHidden();
    const showBtn = page.getByRole('button', { name: 'Show NEXUS companion' });
    await expect(showBtn).toBeVisible();
    await showBtn.click();
    await expect(companion).toBeVisible();
  });
});
