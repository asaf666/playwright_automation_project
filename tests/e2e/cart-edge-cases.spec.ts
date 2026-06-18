import { test, expect } from '../../fixtures/test';

test.describe('Cart Management - Edge Cases & Negative Scenarios', () => {
  test('TC-CART-005: Same product cannot be added twice; button toggles to Remove @regression', async ({ loggedInPage, cartPage, page }) => {
    await loggedInPage.addFirstProductToCart();
    expect(await loggedInPage.getCartCount()).toBe(1);

    // SauceDemo does not support quantity > 1: the add button becomes a remove button.
    expect(await loggedInPage.firstItemHasRemoveButton()).toBe(true);
    expect(await loggedInPage.firstItemHasAddButton()).toBe(false);

    await page.goto('/cart.html');
    await cartPage.expectPage();
    expect(await cartPage.getItemCount()).toBe(1);
  });

  test('TC-CART-006: Cart persists across page navigation @regression', async ({ loggedInPage, cartPage, page }) => {
    await loggedInPage.addProductToCartByName('Sauce Labs Backpack');
    expect(await loggedInPage.getCartCount()).toBe(1);

    // Navigate to the cart and back to inventory; the badge must persist.
    await page.goto('/cart.html');
    await cartPage.expectPage();
    expect(await cartPage.getItemCount()).toBe(1);

    await page.goto('/inventory.html');
    await loggedInPage.expectPage();
    expect(await loggedInPage.getCartCount()).toBe(1);
  });

  test('TC-CART-007: Empty cart page displays appropriate message @regression', async ({ loggedInPage, page }) => {
    await page.goto('/cart.html');
    await expect(page.locator('.cart_item')).toHaveCount(0);
    await expect(page.locator('text=Your Cart')).toBeVisible();
  });

  test('TC-CART-009: Removing all items from cart shows empty state @regression', async ({ loggedInPage, cartPage, page }) => {
    await loggedInPage.addFirstProductToCart();
    await page.goto('/cart.html');
    await cartPage.expectPage();

    const productName = await cartPage.getFirstItemName();
    await cartPage.removeProduct(productName || '');

    expect(await cartPage.getItemCount()).toBe(0);
    expect(await loggedInPage.getCartCount()).toBe(0);
  });

  test('TC-CART-010: Cart badge updates correctly when adding items @regression', async ({ loggedInPage }) => {
    await loggedInPage.addProductToCartByName('Sauce Labs Backpack');
    expect(await loggedInPage.getCartCount()).toBe(1);

    await loggedInPage.addProductToCartByName('Sauce Labs Bike Light');
    expect(await loggedInPage.getCartCount()).toBe(2);

    await loggedInPage.addProductToCartByName('Sauce Labs Bolt T-Shirt');
    expect(await loggedInPage.getCartCount()).toBe(3);
  });

  test('TC-CART-011: Cart page displays correct item prices @regression', async ({ loggedInPage, cartPage, page }) => {
    await loggedInPage.addFirstProductToCart();
    await page.goto('/cart.html');
    await cartPage.expectPage();

    const prices = await cartPage.getItemPrices();
    expect(prices.length).toBeGreaterThan(0);
    for (const price of prices) {
      expect(price).toMatch(/^\$\d+\.\d{2}$/);
    }
  });

  test('TC-CART-012: Continue shopping button returns to products @regression', async ({ loggedInPage, cartPage, page }) => {
    await loggedInPage.addFirstProductToCart();
    await page.goto('/cart.html');
    await cartPage.expectPage();

    await cartPage.continueShopping();
    expect(page.url()).toContain('/inventory.html');
    await loggedInPage.expectPage();
  });

  test('TC-CART-013: Item can be removed from cart @regression', async ({ loggedInPage, cartPage, page }) => {
    await loggedInPage.addProductToCartByName('Sauce Labs Backpack');
    await loggedInPage.addProductToCartByName('Sauce Labs Bike Light');

    await page.goto('/cart.html');
    await cartPage.expectPage();

    const initialCount = await cartPage.getItemCount();
    await cartPage.removeProduct('Sauce Labs Bike Light');

    const afterRemoval = await cartPage.getItemCount();
    expect(afterRemoval).toBeLessThan(initialCount);
  });
});
