import { test, expect } from '@playwright/test';

test.describe('Login Validation - Request-based', () => {
  test('API-004: Homepage loads with valid response status @regression', async ({ request }) => {
    const response = await request.get('/');
    expect(response.ok()).toBeTruthy();
    expect(response.status()).toBe(200);

    const body = await response.text();
    expect(body).toContain('Swag Labs');
    expect(body).toContain('id="root"');
  });
});
