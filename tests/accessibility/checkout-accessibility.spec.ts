import { test, expect } from '../../fixtures/test';
import { AxeBuilder } from '@axe-core/playwright';
import { checkoutCustomer } from '../../fixtures/users';

test('AX-001: Checkout page has no critical accessibility violations', async ({ loggedInPage, cartPage, checkoutPage, page }) => {
  await loggedInPage.addFirstProductToCart();
  await page.goto('/cart.html');
  await cartPage.expectPage();
  await cartPage.proceedToCheckout();
  await checkoutPage.fillCustomerDetails(checkoutCustomer.firstName, checkoutCustomer.lastName, checkoutCustomer.postalCode);
  await checkoutPage.continue();

  const results = await new AxeBuilder({ page }).analyze();
  const criticalViolations = results.violations.filter((violation) => violation.impact === 'critical');
  expect(criticalViolations).toHaveLength(0);
});
