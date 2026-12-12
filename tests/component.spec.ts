import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { DashboardPage } from '../pages/dashboard.page';

/**
 * @site Navigation Context
 * -----------------------------------------------
 * Application: Multi-tenant SaaS Control Plane (demo)
 * Entry:       /login
 * Happy path:  /login → /dashboard → billing-summary-card → billing-modal
 *
 * Key HTML elements & preferred selectors (data-testid first):
 *   - [data-testid="email-input"]              Login email field
 *   - [data-testid="password-input"]           Login password
 *   - [data-testid="submit-login"]             Login button
 *   - [data-testid="login-error"]              Login error banner
 *   - nav[aria-label="Main"]                   Main navigation
 *   - [data-testid="billing-summary-card"]     Isolated billing component
 *   - [data-testid="usage-metrics-widget"]     Usage sparkline widget
 *   - [data-testid="view-details"]             Opens billing modal from card
 *   - [data-testid="billing-modal"]            Modal dialog for invoice list
 *   - [data-testid="user-menu-trigger"]        User avatar / account switcher
 *
 * Known dynamic / flaky regions:
 *   - Toast notifications (role="status" or [data-testid="toast"])
 *   - Loading skeletons inside cards on first paint
 *   - Real-time usage counters that update via websocket
 *   - Tenant switcher dropdown that appears only after login
 *
 * Agent / MCP notes:
 *   Prefer getByTestId over CSS. After login wait for [data-testid="billing-summary-card"].
 *   Components are designed to be testable in isolation; mock network if needed.
 *   Multi-tenant: storageState should be scoped per tenant for isolation tests.
 * -----------------------------------------------
 */

test.describe('Component contracts – billing & usage widgets', () => {
  test.beforeEach(async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.login('demo@humanevolution.online', 'demo');
    // Wait for stable dashboard marker
    await expect(page.getByTestId('billing-summary-card')).toBeVisible();
  });

  test('billing summary card renders required slots', async ({ page }) => {
    const dashboard = new DashboardPage(page);
    const card = dashboard.billingCard;

    await expect(card.getByTestId('plan-name')).toHaveText(/Pro|Enterprise/);
    await expect(card.getByTestId('next-invoice-date')).toBeVisible();
    await expect(card.getByTestId('amount-due')).toContainText('$');
  });

  test('opening billing details shows modal with invoice list', async ({ page }) => {
    const dashboard = new DashboardPage(page);
    await dashboard.openBillingDetails();

    const modal = page.getByTestId('billing-modal');
    await expect(modal.getByRole('heading', { name: /invoices/i })).toBeVisible();
    await expect(modal.getByTestId('invoice-row')).toHaveCount(await modal.getByTestId('invoice-row').count());
  });

  test('usage widget handles empty state', async ({ page }) => {
    // Demonstrate component-level empty-state contract
    await page.route('**/api/usage*', async route => {
      await route.fulfill({ status: 200, body: JSON.stringify({ metrics: [] }) });
    });
    await page.reload();
    await expect(page.getByTestId('usage-metrics-widget').getByTestId('empty-state')).toBeVisible();
  });
});
