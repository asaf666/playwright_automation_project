import { test, expect } from '../../fixtures/test';
import { validUser, invalidUser, lockedOutUser } from '../../fixtures/users';

test.describe('Login Suite', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('TC-LOGIN-001: Successful login with valid user', async ({ loginPage, page }) => {
    await loginPage.login(validUser.username, validUser.password);
    await expect(page).toHaveURL(/inventory.html/);
  });

  test('TC-LOGIN-002: Login fails with invalid password', async ({ loginPage }) => {
    await loginPage.login(invalidUser.username, invalidUser.password);
    await loginPage.expectError('Username and password do not match any user in this service');
  });

  test('TC-LOGIN-003: Locked-out user receives correct error', async ({ loginPage }) => {
    await loginPage.login(lockedOutUser.username, lockedOutUser.password);
    await loginPage.expectError('Sorry, this user has been locked out.');
  });

  test('TC-LOGIN-004: Required fields validation', async ({ loginPage }) => {
    await loginPage.login('', '');
    await loginPage.expectError('Username is required');
  });
});
