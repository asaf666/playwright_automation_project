import { test, expect } from '../../fixtures/test';

test.describe('Products Page - Edge Cases & Negative Scenarios', () => {
  test('TC-PRODUCT-005: Product names are not empty or truncated @regression', async ({ loggedInPage }) => {
    const names = await loggedInPage.getProductNames();

    for (const name of names) {
      expect(name).toBeTruthy();
      expect(name.length).toBeGreaterThan(0);
      expect(name).not.toMatch(/\.\.\.$|…/);
    }
  });

  test('TC-PRODUCT-006: All products have valid prices in correct format @regression', async ({ loggedInPage }) => {
    const prices = await loggedInPage.getProductPrices();

    for (const price of prices) {
      expect(price).toMatch(/^\$\d+\.\d{2}$/);
      const numericPrice = parseFloat(price.replace('$', ''));
      expect(numericPrice).toBeGreaterThan(0);
      expect(numericPrice).toBeLessThan(10000);
    }
  });

  test('TC-PRODUCT-007: No duplicate products in inventory list @regression', async ({ loggedInPage }) => {
    const names = await loggedInPage.getProductNames();
    const uniqueNames = new Set(names);

    expect(uniqueNames.size).toBe(names.length);
  });

  test('TC-PRODUCT-008: Product images are loaded (no broken images) @regression', async ({ loggedInPage }) => {
    const count = await loggedInPage.productImages.count();
    expect(count).toBeGreaterThan(0);

    for (let i = 0; i < count; i++) {
      const src = await loggedInPage.productImages.nth(i).getAttribute('src');
      expect(src).toBeTruthy();
      expect(src).not.toMatch(/^(about:|javascript:|data:)/);
    }
  });

  test('TC-PRODUCT-009: Sort dropdown maintains correct order after sort selection change @regression', async ({ loggedInPage }) => {
    await loggedInPage.sortBy('Price (low to high)');
    const lowToHighPrices = await loggedInPage.getProductPrices();
    const lowToHighNums = lowToHighPrices.map((p) => parseFloat(p.replace('$', '')));

    await loggedInPage.sortBy('Price (high to low)');
    const highToLowPrices = await loggedInPage.getProductPrices();
    const highToLowNums = highToLowPrices.map((p) => parseFloat(p.replace('$', '')));

    expect(highToLowNums).toEqual(lowToHighNums.reverse());
  });

  test('TC-PRODUCT-010: Product name sort (A to Z) is alphabetically correct @regression', async ({ loggedInPage }) => {
    await loggedInPage.sortBy('Name (A to Z)');
    const names = await loggedInPage.getProductNames();
    const sorted = [...names].sort();

    expect(names).toEqual(sorted);
  });

  test('TC-PRODUCT-011: Product name sort (Z to A) is reverse alphabetically correct @regression', async ({ loggedInPage }) => {
    await loggedInPage.sortBy('Name (Z to A)');
    const names = await loggedInPage.getProductNames();
    const sorted = [...names].sort().reverse();

    expect(names).toEqual(sorted);
  });

  test('TC-PRODUCT-012: Product detail page displays correct information @regression', async ({ loggedInPage }) => {
    const productName = await loggedInPage.getFirstProductName();
    expect(productName).toBeTruthy();

    await loggedInPage.openProductDetails(productName || '');
    await expect(loggedInPage.detailName).toHaveText(productName || '');

    await expect(loggedInPage.detailPrice).toBeVisible();
    const priceText = await loggedInPage.detailPrice.textContent();
    expect(priceText).toMatch(/^\$\d+\.\d{2}$/);

    await expect(loggedInPage.detailDescription).toBeVisible();
    const descText = await loggedInPage.detailDescription.textContent();
    expect(descText).toBeTruthy();
  });

  test('TC-PRODUCT-013: Back button from product detail returns to products list @regression', async ({ loggedInPage, page }) => {
    const productName = await loggedInPage.getFirstProductName();
    await loggedInPage.openProductDetails(productName || '');

    await loggedInPage.backToProducts();
    expect(page.url()).toContain('/inventory.html');
  });
});
