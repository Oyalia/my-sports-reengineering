import { test, expect } from '@playwright/test';

test.describe('Authentication and Paywall E2E', () => {
  test('should display paywall for unauthenticated users on interactive dashboard', async ({ page }) => {
    // Navigate to interactive page directly
    await page.goto('/interactive');

    // Expect the user to be redirected to login (if middleware is set)
    // Or if it allows them in but shows a paywall:
    const paywallTitle = page.locator('h3', { hasText: 'Доступно тільки з Premium' });
    
    // Wait for the text to appear or page redirect
    await expect(paywallTitle).toBeVisible({ timeout: 10000 });
  });

  test('should display login link on pricing page for guests', async ({ page }) => {
    await page.goto('/pricing');
    
    // Verify header is visible
    await expect(page.locator('h1', { hasText: 'Переходь на новий рівень' })).toBeVisible();

    // Verify login button is present instead of purchase
    const loginButton = page.locator('a', { hasText: 'Увійти для оформлення' });
    await expect(loginButton).toBeVisible();
  });
});
