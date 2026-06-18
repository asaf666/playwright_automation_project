import { test, expect } from '../../fixtures/test';

test.describe('Checkout - Edge Cases & Negative Scenarios', () => {
  test.beforeEach(async ({ loggedInPage, cartPage, page }) => {
    await loggedInPage.addFirstProductToCart();
    await page.goto('/cart.html');
    await cartPage.expectPage();
    await cartPage.proceedToCheckout();
  });

  test('TC-CHECKOUT-005: Checkout accepts special characters in first name @regression', async ({ checkoutPage, page }) => {
    const specialNames = ["John's", 'Jean-Pierre', 'Mary-Ann', "O'Brien", 'José'];

    for (const name of specialNames) {
      await page.goto('/checkout-step-one.html');
      await checkoutPage.fillCustomerDetails(name, 'User', '12345');
      await checkoutPage.continue();
      await expect(page).toHaveURL(/checkout-step-two/);
      await page.goBack();
    }
  });

  test('TC-CHECKOUT-006: Checkout form accepts customer details @regression', async ({ checkoutPage }) => {
    const testData = { firstName: 'John', lastName: 'Doe', postalCode: '12345' };
    await checkoutPage.fillCustomerDetails(testData.firstName, testData.lastName, testData.postalCode);

    expect(await checkoutPage.firstNameInput.inputValue()).toBe(testData.firstName);
  });

  test('TC-CHECKOUT-007: Checkout requires all three fields; missing any field fails @regression', async ({ checkoutPage, page }) => {
    const scenarios = [
      { firstName: '', lastName: 'User', postalCode: '12345', expectedError: 'First Name' },
      { firstName: 'Test', lastName: '', postalCode: '12345', expectedError: 'Last Name' },
      { firstName: 'Test', lastName: 'User', postalCode: '', expectedError: 'Postal Code' },
    ];

    for (const scenario of scenarios) {
      await page.goto('/checkout-step-one.html');
      await checkoutPage.fillCustomerDetails(scenario.firstName, scenario.lastName, scenario.postalCode);
      await checkoutPage.continue();
      await checkoutPage.expectError(scenario.expectedError);
    }
  });

  test('TC-CHECKOUT-009: Checkout shows correct order summary with item totals @regression', async ({ loggedInPage, cartPage, checkoutPage, page }) => {
    // This scenario needs two items, so rebuild the cart on top of the beforeEach item.
    await page.goto('/inventory.html');
    await loggedInPage.addProductToCartByName('Sauce Labs Bike Light');
    await page.goto('/cart.html');
    await cartPage.proceedToCheckout();

    await checkoutPage.fillCustomerDetails('Test', 'User', '12345');
    await checkoutPage.continue();

    await expect(checkoutPage.summarySubtotal).toBeVisible();
    await expect(checkoutPage.summaryTax).toBeVisible();
    await expect(checkoutPage.summaryTotal).toBeVisible();

    expect(await checkoutPage.summarySubtotal.textContent()).toMatch(/\$\d+\.\d{2}/);
    expect(await checkoutPage.summaryTotal.textContent()).toMatch(/\$\d+\.\d{2}/);
  });

  test('TC-CHECKOUT-011: Checkout step two loads after step one submission @regression', async ({ checkoutPage, page }) => {
    await checkoutPage.fillCustomerDetails('Test', 'User', '12345');
    await checkoutPage.continue();

    expect(page.url()).toContain('checkout-step-two');
    await expect(page.locator('text=Overview')).toBeVisible();
  });

  test('TC-CHECKOUT-012: Finish button displays order complete page @regression', async ({ checkoutPage, page }) => {
    await checkoutPage.fillCustomerDetails('Test', 'User', '12345');
    await checkoutPage.continue();
    await checkoutPage.finish();

    await checkoutPage.expectOrderComplete();
    expect(page.url()).toContain('checkout-complete');
  });

  test('TC-CHECKOUT-013: Order complete page shows confirmation details @regression', async ({ checkoutPage }) => {
    await checkoutPage.fillCustomerDetails('Test', 'User', '12345');
    await checkoutPage.continue();
    await checkoutPage.finish();

    await expect(checkoutPage.completeText).toBeVisible();
    expect(await checkoutPage.completeText.textContent()).toBeTruthy();
  });

  test('TC-CHECKOUT-014: Back home button from order complete returns to inventory @regression', async ({ checkoutPage, page }) => {
    await checkoutPage.fillCustomerDetails('Test', 'User', '12345');
    await checkoutPage.continue();
    await checkoutPage.finish();

    await checkoutPage.backHome();
    expect(page.url()).toContain('/inventory.html');
  });
});

test.describe('Checkout - empty cart & field validation', () => {
  test.beforeEach(async ({ loggedInPage }) => {
    await loggedInPage.expectPage();
  });

  test('TC-CHECKOUT-015: An empty cart should not be able to complete an order @regression', async ({ cartPage, checkoutPage, page }) => {
    // DEFECT: SauceDemo wrongly lets you place an order with an empty cart. This test
    // asserts the correct expectation (completion must be blocked), so it FAILS on
    // purpose to surface the bug. Remove this comment once the app is fixed.
    await page.goto('/cart.html');
    await expect(page.locator('.cart_item')).toHaveCount(0);
    await cartPage.proceedToCheckout();
    await checkoutPage.fillCustomerDetails('Test', 'User', '12345');
    await checkoutPage.continue();
    await checkoutPage.finish();

    await expect(checkoutPage.completeHeader).not.toBeVisible();
  });

  test('TC-CHECKOUT-016: Validation banner shows the exact per-field message @regression', async ({ checkoutPage, page }) => {
    const cases = [
      { firstName: '', lastName: 'User', postalCode: '12345', msg: 'Error: First Name is required' },
      { firstName: 'Test', lastName: '', postalCode: '12345', msg: 'Error: Last Name is required' },
      { firstName: 'Test', lastName: 'User', postalCode: '', msg: 'Error: Postal Code is required' },
    ];

    for (const c of cases) {
      await page.goto('/checkout-step-one.html');
      await checkoutPage.fillCustomerDetails(c.firstName, c.lastName, c.postalCode);
      await checkoutPage.continue();
      await expect(checkoutPage.errorMessage).toHaveText(c.msg);
    }
  });
});
