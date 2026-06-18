import { Locator, Page, expect } from '@playwright/test';

export class ProductsPage {
  readonly page: Page;
  readonly productTitle: Locator;
  readonly sortSelect: Locator;
  readonly inventoryItems: Locator;
  readonly cartBadge: Locator;
  readonly menuButton: Locator;
  readonly logoutLink: Locator;
  readonly backToProductsButton: Locator;
  readonly productImages: Locator;
  readonly detailName: Locator;
  readonly detailPrice: Locator;
  readonly detailDescription: Locator;

  constructor(page: Page) {
    this.page = page;
    this.productTitle = page.locator('.title');
    this.sortSelect = page.locator('.product_sort_container');
    this.inventoryItems = page.locator('.inventory_item');
    this.cartBadge = page.locator('.shopping_cart_badge');
    this.menuButton = page.locator('#react-burger-menu-btn');
    this.logoutLink = page.locator('[data-test="logout-sidebar-link"]');
    this.backToProductsButton = page.locator('[data-test="back-to-products"]');
    this.productImages = page.locator('.inventory_item_img img');
    this.detailName = page.locator('.inventory_details_name');
    this.detailPrice = page.locator('.inventory_details_price');
    this.detailDescription = page.locator('.inventory_details_desc');
  }

  async expectPage() {
    await this.productTitle.waitFor({ state: 'visible' });
  }

  async sortBy(optionText: string) {
    await this.sortSelect.selectOption({ label: optionText });
  }

  async getSortValue() {
    return this.sortSelect.inputValue();
  }

  async getProductNames() {
    return this.inventoryItems.locator('.inventory_item_name').allTextContents();
  }

  async getProductPrices() {
    return this.inventoryItems.locator('.inventory_item_price').allTextContents();
  }

  async addProductToCartByName(name: string) {
    const item = this.inventoryItems.filter({ hasText: name });
    await item.locator('button[data-test^="add-to-cart"]').click();
  }

  async addFirstProductToCart() {
    await this.inventoryItems.first().locator('button[data-test^="add-to-cart"]').click();
  }

  async firstItemHasAddButton() {
    return (await this.inventoryItems.first().locator('button[data-test^="add-to-cart"]').count()) > 0;
  }

  async firstItemHasRemoveButton() {
    return (await this.inventoryItems.first().locator('button[data-test^="remove"]').count()) > 0;
  }

  async openProductDetails(name: string) {
    const item = this.inventoryItems.filter({ hasText: name });
    await item.locator('.inventory_item_name').click();
  }

  async backToProducts() {
    await this.backToProductsButton.click();
    await this.expectPage();
  }

  async getFirstProductName() {
    return this.inventoryItems.first().locator('.inventory_item_name').textContent();
  }

  async getCartCount() {
    const count = await this.cartBadge.count();
    if (count === 0) return 0;
    const text = await this.cartBadge.textContent();
    return parseInt(text || '0', 10);
  }

  async openMenu() {
    // The burger menu is a React (react-burger-menu) widget. Under parallel load
    // the first click can fire before the click handler is hydrated, so confirm
    // the menu actually opened (aria-hidden=false) and click once more if not.
    const menuWrap = this.page.locator('.bm-menu-wrap');
    await this.menuButton.click();
    try {
      await expect(menuWrap).toHaveAttribute('aria-hidden', 'false', { timeout: 5000 });
    } catch {
      await this.menuButton.click();
      await expect(menuWrap).toHaveAttribute('aria-hidden', 'false', { timeout: 5000 });
    }
    await this.logoutLink.waitFor({ state: 'visible' });
  }

  async logout() {
    await this.openMenu();
    await this.logoutLink.click();
    await this.page.locator('#user-name').waitFor({ state: 'visible' });
  }
}
