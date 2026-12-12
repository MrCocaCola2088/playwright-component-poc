import { Page, Locator, expect } from '@playwright/test';

/**
 * Page Object for the SaaS Dashboard.
 * Prefer data-testid selectors for stability across redesigns.
 */
export class DashboardPage {
  readonly page: Page;
  readonly mainNav: Locator;
  readonly billingCard: Locator;
  readonly usageWidget: Locator;
  readonly userMenu: Locator;

  constructor(page: Page) {
    this.page = page;
    this.mainNav = page.getByRole('navigation', { name: 'Main' });
    this.billingCard = page.getByTestId('billing-summary-card');
    this.usageWidget = page.getByTestId('usage-metrics-widget');
    this.userMenu = page.getByTestId('user-menu-trigger');
  }

  async goto() {
    await this.page.goto('/dashboard');
    await expect(this.mainNav).toBeVisible();
  }

  async openBillingDetails() {
    await this.billingCard.getByTestId('view-details').click();
    await expect(this.page.getByTestId('billing-modal')).toBeVisible();
  }
}
