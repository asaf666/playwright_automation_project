import { Locator, Page } from '@playwright/test';

export class CartPage {
  readonly page: Page;
  readonly cartTitle: Locator;
  readonly cartItems: Locator;
  readonly checkoutButton: Locator;
  readonly continueShoppingButton: Locator;
  readonly itemPrices: Locator;

  constructor(page: Page) {
    this.page = page;
    this.cartTitle = page.locator('.title');
    this.cartItems = page.locator('.cart_item');
    this.checkoutButton = page.locator('[data-test="checkout"]');
    this.continueShoppingButton = page.locator('[data-test="continue-shopping"]');
    this.itemPrices = page.locator('.inventory_item_price');
  }

  async expectPage() {
    await this.cartTitle.waitFor({ state: 'visible' });
  }

  async getItemCount() {
    return this.cartItems.count();
  }

  async getItemPrices() {
    return this.itemPrices.allTextContents();
  }

  async getFirstItemName() {
    return this.page.locator('.cart_item_label').first().textContent();
  }

  async removeProduct(productName: string) {
    const item = this.cartItems.filter({ hasText: productName });
    await item.locator('button[data-test^="remove"]').click();
  }

  async proceedToCheckout() {
    await this.checkoutButton.click();
  }

  async continueShopping() {
    await this.continueShoppingButton.click();
  }
}
