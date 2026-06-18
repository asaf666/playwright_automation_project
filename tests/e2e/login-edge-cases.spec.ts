import { test, expect } from '../../fixtures/test';
import { validUser, lockedOutUser } from '../../fixtures/users';

test.describe('Login & Session Management', () => {
  test('TC-SESSION-001: User remains logged in after page refresh @regression', async ({ loginPage, productsPage, page }) => {
    await loginPage.goto();
    await loginPage.login(validUser.username, validUser.password);
    await productsPage.expectPage();

    const currentUrl = page.url();
    await page.reload();

    expect(page.url()).toBe(currentUrl);
    await productsPage.expectPage();
  });

  test('TC-SESSION-002: User can logout and return to login @smoke', async ({ loginPage, productsPage, page }) => {
    await loginPage.goto();
    await loginPage.login(validUser.username, validUser.password);
    await productsPage.expectPage();

    await productsPage.logout();
    await expect(page.locator('#user-name')).toBeVisible();
  });

  test('TC-SESSION-003: Accessing inventory directly without login redirects to login page', async ({ page }) => {
    await page.goto('/inventory.html');
    await expect(page.locator('#user-name')).toBeVisible();
    await expect(page.locator('[data-test="error"]')).toBeVisible();
  });

  test('TC-SESSION-004: Locked-out user cannot log in even on retry @regression', async ({ loginPage, page }) => {
    await loginPage.goto();
    await loginPage.login(lockedOutUser.username, lockedOutUser.password);
    await expect(page.locator('[data-test="error"]')).toContainText('locked out');

    await page.reload();
    await loginPage.login(lockedOutUser.username, lockedOutUser.password);
    await expect(page.locator('[data-test="error"]')).toContainText('locked out');
  });

  test('TC-SESSION-006: Empty password with valid username shows password error', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login(validUser.username, '');
    await loginPage.expectError('Password is required');
  });

  test('TC-SESSION-007: Username matching is case sensitive @regression', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login('STANDARD_USER', validUser.password);
    await expect(loginPage.errorMessage).toBeVisible();
  });

  test('TC-SESSION-008: Whitespace padding in username causes login failure @regression', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login(`  ${validUser.username}  `, validUser.password);
    await expect(loginPage.errorMessage).toBeVisible();
  });

  test('TC-SESSION-009: Returning customer can buy, log out, and log back in to a clean cart @regression', async ({ loggedInPage, loginPage, cartPage, checkoutPage, page }) => {
    // Complete a full purchase.
    await loggedInPage.addFirstProductToCart();
    await page.goto('/cart.html');
    await cartPage.proceedToCheckout();
    await checkoutPage.fillCustomerDetails('Test', 'User', '12345');
    await checkoutPage.continue();
    await checkoutPage.finish();
    await checkoutPage.expectOrderComplete();
    expect(await loggedInPage.getCartCount()).toBe(0);

    // Log out and back in: a completed order must not leave items behind.
    await page.goto('/inventory.html');
    await loggedInPage.logout();
    await loginPage.login(validUser.username, validUser.password);
    await loggedInPage.expectPage();
    expect(await loggedInPage.getCartCount()).toBe(0);
  });

  test('TC-SESSION-010: Cart contents persist across logout and login @regression', async ({ loggedInPage, loginPage, page }) => {
    await loggedInPage.addProductToCartByName('Sauce Labs Backpack');
    expect(await loggedInPage.getCartCount()).toBe(1);

    await loggedInPage.logout();
    await loginPage.login(validUser.username, validUser.password);
    await loggedInPage.expectPage();

    // SauceDemo persists the cart for the user across a logout/login cycle.
    expect(await loggedInPage.getCartCount()).toBe(1);
  });
});
