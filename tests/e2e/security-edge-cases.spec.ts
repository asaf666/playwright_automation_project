import { test, expect } from '../../fixtures/test';
import { validUser } from '../../fixtures/users';

test.describe('Data Validation & Security - Edge Cases', () => {
  test('TC-SECURITY-001: XSS attempt in login username does not execute @smoke', async ({ loginPage, page }) => {
    let dialogFired = false;
    page.on('dialog', (dialog) => {
      dialogFired = true;
      void dialog.dismiss();
    });

    await loginPage.goto();
    await loginPage.login('<script>alert("xss")</script>', validUser.password);

    expect(dialogFired).toBe(false);
    await expect(loginPage.errorMessage).toBeVisible();
  });

  test('TC-SECURITY-003: SQL injection attempt in login is handled safely @regression', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login("' OR '1'='1", validUser.password);
    await expect(loginPage.errorMessage).toBeVisible();
  });

  test('TC-SECURITY-007: XSS attempt in login password does not execute @regression', async ({ loginPage, page }) => {
    let dialogFired = false;
    page.on('dialog', (dialog) => {
      dialogFired = true;
      void dialog.dismiss();
    });

    await loginPage.goto();
    await loginPage.login(validUser.username, '"><script>alert("xss")</script>');

    expect(dialogFired).toBe(false);
    await expect(loginPage.errorMessage).toBeVisible();
  });

  test.describe('Checkout input handling', () => {
    test.beforeEach(async ({ loggedInPage, cartPage, page }) => {
      await loggedInPage.addFirstProductToCart();
      await page.goto('/cart.html');
      await cartPage.proceedToCheckout();
    });

    test('TC-SECURITY-002: XSS payload in checkout first name is not rendered as HTML @regression', async ({ checkoutPage, page }) => {
      const xssPayload = '<img src=x onerror="alert(\'xss\')">';
      await checkoutPage.fillCustomerDetails(xssPayload, 'User', '12345');
      await checkoutPage.continue();

      const pageContent = await page.content();
      expect(pageContent).not.toContain('onerror=');
    });

    test('TC-SECURITY-004: Checkout form preserves input without HTML parsing @regression', async ({ checkoutPage, page }) => {
      const htmlContent = '<b>Bold</b> Text';
      await checkoutPage.fillCustomerDetails(htmlContent, 'User', '12345');
      await checkoutPage.continue();

      const pageHtml = await page.content();
      expect(pageHtml.match(/<b>Bold<\/b>/g)).toBeFalsy();
    });

    test('TC-SECURITY-005: Unicode and international characters in checkout are accepted @regression', async ({ checkoutPage, page }) => {
      const internationalNames = ['José', 'François', '太郎', 'Müller'];

      for (const name of internationalNames) {
        await page.goto('/checkout-step-one.html');
        await checkoutPage.fillCustomerDetails(name, 'User', '12345');
        await checkoutPage.continue();
        await expect(page).toHaveURL(/checkout-step-two/);
        await page.goBack();
      }
    });

    test('TC-SECURITY-006: Numeric-only postal codes are accepted @regression', async ({ checkoutPage, page }) => {
      const validPostalCodes = ['12345', '90210', '00001', '99999'];

      for (const postal of validPostalCodes) {
        await page.goto('/checkout-step-one.html');
        await checkoutPage.fillCustomerDetails('Test', 'User', postal);
        await checkoutPage.continue();
        await expect(page).toHaveURL(/checkout-step-two/);
        await page.goBack();
      }
    });

    test('TC-SECURITY-008: Form input fields do not execute embedded scripts @regression', async ({ checkoutPage, page }) => {
      let dialogFired = false;
      page.on('dialog', () => {
        dialogFired = true;
      });

      const eventHandlerPayload = '" onload="alert(1)" data="';
      await checkoutPage.fillCustomerDetails(eventHandlerPayload, 'User', '12345');

      expect(dialogFired).toBe(false);

      const firstNameValue = await checkoutPage.firstNameInput.inputValue();
      expect(firstNameValue).toContain('onload');
      expect(firstNameValue).not.toContain('<script');
    });
  });
});
