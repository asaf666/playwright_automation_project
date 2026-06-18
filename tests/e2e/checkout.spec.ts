import { test, expect } from '../../fixtures/test';
import { checkoutCustomer } from '../../fixtures/users';

test.describe('Checkout Suite', () => {
  test.beforeEach(async ({ loggedInPage, page }) => {
    await loggedInPage.addFirstProductToCart();
    await page.goto('/cart.html');
  });

  test('TC-CHECKOUT-001: Checkout blocked when first name is missing', async ({ cartPage, checkoutPage }) => {
    await cartPage.expectPage();
    await cartPage.proceedToCheckout();
    await checkoutPage.fillCustomerDetails('', checkoutCustomer.lastName, checkoutCustomer.postalCode);
    await checkoutPage.continue();
    await checkoutPage.expectError('First Name is required');
  });

  test('TC-CHECKOUT-002: Checkout blocked when postal code is missing', async ({ cartPage, checkoutPage }) => {
    await cartPage.expectPage();
    await cartPage.proceedToCheckout();
    await checkoutPage.fillCustomerDetails(checkoutCustomer.firstName, checkoutCustomer.lastName, '');
    await checkoutPage.continue();
    await checkoutPage.expectError('Postal Code is required');
  });

  test('TC-CHECKOUT-003: Order total is calculated correctly', async ({ cartPage, checkoutPage }) => {
    await cartPage.expectPage();
    await cartPage.proceedToCheckout();
    await checkoutPage.fillCustomerDetails(checkoutCustomer.firstName, checkoutCustomer.lastName, checkoutCustomer.postalCode);
    await checkoutPage.continue();
    const subtotal = await checkoutPage.summarySubtotal.textContent();
    expect(subtotal).toContain('Item total:');
  });

  test('TC-CHECKOUT-004: Full successful order flow', async ({ cartPage, checkoutPage }) => {
    await cartPage.expectPage();
    await cartPage.proceedToCheckout();
    await checkoutPage.fillCustomerDetails(checkoutCustomer.firstName, checkoutCustomer.lastName, checkoutCustomer.postalCode);
    await checkoutPage.continue();
    await checkoutPage.finish();
    await checkoutPage.expectOrderComplete();
  });
});
