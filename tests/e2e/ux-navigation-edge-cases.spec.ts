import { test, expect } from '../../fixtures/test';

test.describe('UX & Navigation - Edge Cases', () => {
  test('TC-UX-001: Browser back button after logout stays on login page @regression', async ({ loggedInPage, page }) => {
    await loggedInPage.expectPage();
    await loggedInPage.logout();
    await expect(page.locator('#user-name')).toBeVisible();

    await page.goBack();
    await expect(page.locator('#user-name')).toBeVisible();
  });

  test('TC-UX-002: Browser back button from checkout returns to cart @regression', async ({ loggedInPage, cartPage, page }) => {
    await loggedInPage.addFirstProductToCart();
    await page.goto('/cart.html');
    await cartPage.proceedToCheckout();
    expect(page.url()).toContain('checkout-step-one');

    await page.goBack();
    expect(page.url()).toContain('/cart.html');
  });

  test('TC-UX-003: Checkout step one is directly reachable when logged in @regression', async ({ loggedInPage, checkoutPage, page }) => {
    await page.goto('/checkout-step-one.html');
    expect(page.url()).toContain('checkout-step-one');
    await expect(checkoutPage.firstNameInput).toBeVisible();
  });

  test('TC-UX-004: Refresh on product detail page preserves product info @regression', async ({ loggedInPage, page }) => {
    const productName = await loggedInPage.getFirstProductName();
    await loggedInPage.openProductDetails(productName || '');

    const detailNameBefore = await loggedInPage.detailName.textContent();
    await page.reload();
    const detailNameAfter = await loggedInPage.detailName.textContent();

    expect(detailNameBefore).toBe(detailNameAfter);
  });

  test('TC-UX-005: Refresh on cart page preserves cart items @regression', async ({ loggedInPage, cartPage, page }) => {
    await loggedInPage.addProductToCartByName('Sauce Labs Backpack');
    await loggedInPage.addProductToCartByName('Sauce Labs Bike Light');

    await page.goto('/cart.html');
    await cartPage.expectPage();
    const countBefore = await cartPage.getItemCount();

    await page.reload();
    const countAfter = await cartPage.getItemCount();

    expect(countAfter).toBe(countBefore);
  });

  test('TC-UX-006: Checkout form accepts and retains input @regression', async ({ loggedInPage, cartPage, checkoutPage, page }) => {
    await loggedInPage.addFirstProductToCart();
    await page.goto('/cart.html');
    await cartPage.proceedToCheckout();

    await checkoutPage.fillCustomerDetails('John', 'Doe', '12345');

    expect(await checkoutPage.firstNameInput.inputValue()).toBe('John');
    expect(await checkoutPage.lastNameInput.inputValue()).toBe('Doe');
    expect(await checkoutPage.postalCodeInput.inputValue()).toBe('12345');
  });

  test('TC-UX-007: Sort by price high-to-low reorders products @regression', async ({ loggedInPage }) => {
    await loggedInPage.sortBy('Price (high to low)');

    const prices = (await loggedInPage.getProductPrices()).map((p) => parseFloat(p.replace('$', '')));
    expect(prices.length).toBeGreaterThan(0);
    expect(prices).toEqual([...prices].sort((a, b) => b - a));
    expect(await loggedInPage.getSortValue()).toBe('hilo');
  });

  test('TC-UX-008: Menu opens and exposes the logout link @regression', async ({ loggedInPage }) => {
    await expect(loggedInPage.menuButton).toBeVisible();
    await loggedInPage.openMenu();
    await expect(loggedInPage.logoutLink).toBeVisible();
  });

  test('TC-UX-009: Page title is present across pages @regression', async ({ loggedInPage, page }) => {
    expect(await page.title()).toBeTruthy();

    await loggedInPage.openProductDetails((await loggedInPage.getFirstProductName()) || 'Sauce Labs Backpack');
    expect(await page.title()).toBeTruthy();

    await loggedInPage.backToProducts();
    expect(await page.title()).toBeTruthy();
  });

  test('TC-UX-010: Cart persists after navigating to detail and back @regression', async ({ loggedInPage }) => {
    await loggedInPage.addProductToCartByName('Sauce Labs Backpack');
    expect(await loggedInPage.getCartCount()).toBe(1);

    const firstProduct = await loggedInPage.getFirstProductName();
    await loggedInPage.openProductDetails(firstProduct || '');
    await loggedInPage.backToProducts();

    expect(await loggedInPage.getCartCount()).toBe(1);
  });
});
