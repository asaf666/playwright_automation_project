import { test, expect } from '../../fixtures/test';

test.describe('Product Suite', () => {
  test('TC-PRODUCT-001: Product list loads successfully', async ({ loggedInPage }) => {
    await loggedInPage.expectPage();
    await expect(loggedInPage.productTitle).toHaveText('Products');
  });

  test('TC-PRODUCT-002: Sort products by price low-to-high', async ({ loggedInPage }) => {
    await loggedInPage.sortBy('Price (low to high)');
    const prices = await loggedInPage.getProductPrices();
    const numericPrices = prices.map((text) => parseFloat(text.replace('$', '')));
    expect(numericPrices).toEqual([...numericPrices].sort((a, b) => a - b));
  });

  test('TC-PRODUCT-003: Sort products by price high-to-low', async ({ loggedInPage }) => {
    await loggedInPage.sortBy('Price (high to low)');
    const prices = await loggedInPage.getProductPrices();
    const numericPrices = prices.map((text) => parseFloat(text.replace('$', '')));
    expect(numericPrices).toEqual([...numericPrices].sort((a, b) => b - a));
  });

  test('TC-PRODUCT-004: Product details page matches selected product', async ({ loggedInPage }) => {
    const name = await loggedInPage.getFirstProductName();
    await loggedInPage.openProductDetails(name || '');
    await expect(loggedInPage.detailName).toHaveText(name || '');
  });
});
