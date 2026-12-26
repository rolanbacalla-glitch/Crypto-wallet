import { expect, test, type Page } from '@playwright/test';

function trackPageErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));
  return errors;
}

test.describe('Nest Wallet E2E smoke tests', () => {
  test('desktop investor hub parses brief invalidation triggers end-to-end', async ({ page }) => {
    const errors = trackPageErrors(page);
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');

    // Honest local preview banner visible on desktop
    await expect(page.getByText(/\(Local preview\)/)).toBeVisible();
    await expect(page.getByText('Simulated local auth')).toBeVisible();

    // Open Add Daily Brief drawer, load sample output, parse, and verify auto-extracted invalidation trigger
    await page.getByRole('button', { name: /Sync \/ Add Daily Brief/i }).click();
    await page.getByRole('button', { name: /Load sample output/i }).click();
    await page.getByRole('button', { name: /Parse sections & review fields/i }).click();

    const invalidationField = page.getByPlaceholder('One invalidation trigger per line (optional)');
    await expect(invalidationField).toHaveValue(
      /Invalidate bullish drift if 5D ETF flows flip below -\$350M or 8h perp funding jumps above 0\.05%\./i
    );

    await page.getByRole('button', { name: /Publish brief to feed/i }).click();

    // Navigate to Daily Briefs via primary sidebar navigation and confirm newly published headline appears
    await page
      .getByRole('navigation', { name: 'Primary navigation' })
      .getByRole('button', { name: 'Daily Briefs' })
      .click();
    await expect(
      page.getByRole('heading', { name: 'Post-FOMC Liquidity & Stablecoin Rotation Check' })
    ).toBeVisible();
    await expect(page.getByText('US 10Y real yields consolidated near 2.02%')).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('vault lock persists across reload and settings uses two-step reset confirmation', async ({
    page,
  }) => {
    const errors = trackPageErrors(page);
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');

    // Switch to Vault Simulator and lock vault
    await page.getByRole('button', { name: 'Vault Simulator' }).click();
    await page.getByRole('button', { name: 'Lock vault' }).click();
    await expect(page.getByRole('heading', { name: 'Nest Wallet is locked' })).toBeVisible();

    // Reloading must preserve locked state from localStorage
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Nest Wallet is locked' })).toBeVisible();
    await page.getByRole('button', { name: 'Unlock demo vault' }).click();
    await expect(page.getByRole('heading', { name: 'Portfolio overview' })).toBeVisible();

    // Inline two-step reset confirmation (no window.confirm)
    await page
      .getByRole('navigation', { name: 'Primary navigation' })
      .getByRole('button', { name: 'Settings' })
      .click();
    const resetBtn = page.getByRole('button', { name: /Reset sandbox/i });
    await resetBtn.click();
    await expect(page.getByRole('button', { name: /Confirm/i })).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('breakpoint resize preserves active route between desktop and mobile', async ({ page }) => {
    const errors = trackPageErrors(page);
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');

    // Open Vault Simulator -> Approvals on desktop
    await page.getByRole('button', { name: 'Vault Simulator' }).click();
    await page
      .getByRole('navigation', { name: 'Primary navigation' })
      .getByRole('button', { name: /Approvals/i })
      .click();
    await expect(page.getByRole('heading', { name: 'Token approvals' })).toBeVisible();

    // Resize below 1024px -> mobile shell should sync to Token Approvals
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.getByRole('heading', { name: 'Token Approvals' })).toBeVisible();

    // Switch on mobile via bottom nav to Home, then verify Today's Brief card is visible
    await page.getByRole('button', { name: 'Home portfolio' }).click();
    await expect(page.getByText('Total Balance')).toBeVisible();
    await expect(page.getByText("Today's Brief")).toBeVisible();

    // Mobile profile sheet matches desktop local preview honesty & pause editing toggle
    await page.getByRole('button', { name: /Rolan/i }).first().click();
    await expect(page.getByText(/\(Local preview\)/)).toBeVisible();
    await expect(page.getByText('Simulated local auth · No live signing or keys')).toBeVisible();
    await page.getByRole('button', { name: 'Pause editing' }).click();
    await expect(page.getByText('Read-only preview (editing paused)')).toBeVisible();
    await page.getByRole('button', { name: 'Resume preview' }).click();
    await page.keyboard.press('Escape');

    // Open Daily Briefs via compact Home card and resize back up to desktop
    await page.getByRole('button', { name: /Today's Brief/i }).click();
    await expect(page.getByRole('heading', { name: 'Daily Briefs Feed' })).toBeVisible();

    await page.setViewportSize({ width: 1280, height: 800 });
    await expect(page.getByRole('heading', { name: 'Daily briefs feed' })).toBeVisible();

    expect(errors).toEqual([]);
  });
});
