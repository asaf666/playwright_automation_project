import { test, expect } from '../../fixtures/test';

test.describe('Cart Suite', () => {
  test('TC-CART-001: Add single product to cart', async ({ loggedInPage }) => {
    await loggedInPage.addFirstProductToCart();
    expect(await loggedInPage.getCartCount()).toBe(1);
  });

  test('TC-CART-002: Add multiple products to cart', async ({ loggedInPage, page }) => {
    await loggedInPage.addFirstProductToCart();
    await loggedInPage.addProductToCartByName('Sauce Labs Bike Light');
    await expect(page.locator('.shopping_cart_badge')).toHaveText('2');
    expect(await loggedInPage.getCartCount()).toBe(2);
  });

  test('TC-CART-003: Remove product from cart', async ({ loggedInPage, cartPage, page }) => {
    const firstProduct = (await loggedInPage.getFirstProductName()) || 'Sauce Labs Backpack';
    await loggedInPage.addProductToCartByName(firstProduct);
    await page.goto('/cart.html');
    await cartPage.expectPage();
    await cartPage.removeProduct(firstProduct);
    expect(await cartPage.getItemCount()).toBe(0);
  });

  test('TC-CART-004: Cart badge reflects number of selected items', async ({ loggedInPage, page }) => {
    await loggedInPage.addProductToCartByName('Sauce Labs Backpack');
    await loggedInPage.addProductToCartByName('Sauce Labs Bike Light');
    await expect(page.locator('.shopping_cart_badge')).toHaveText('2');
    expect(await loggedInPage.getCartCount()).toBe(2);
  });
});
