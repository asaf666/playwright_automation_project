import { test, expect } from '@playwright/test';

const expectedProductNames = [
  'Sauce Labs Backpack',
  'Sauce Labs Bike Light',
  'Sauce Labs Bolt T-Shirt',
  'Sauce Labs Fleece Jacket',
  'Sauce Labs Onesie',
];

function extractMainJsUrl(html: string): string {
  const match = html.match(/<script[^>]+src="([^"]*main[^"]*\.js)"/);
  return match?.[1] ?? '';
}

function extractProductNamesFromJs(scriptText: string): string[] {
  const names = new Set<string>();
  const regex = /"(Sauce Labs [^"\\]+)"/g;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(scriptText)) !== null) {
    names.add(match[1]);
  }

  return [...names].sort();
}

test.describe('API Suite', () => {
  test('API-001: Homepage request returns 200 with React root element @smoke', async ({ request }) => {
    const response = await request.get('/');
    expect(response.ok()).toBeTruthy();

    const body = await response.text();
    expect(body).toContain('id="root"');
    expect(body).toContain('Swag Labs');
  });

  test('API-002: Main JavaScript bundle is available and contains product names @regression', async ({ request }) => {
    const homepage = await request.get('/');
    expect(homepage.ok()).toBeTruthy();

    const html = await homepage.text();
    const mainJs = extractMainJsUrl(html);
    expect(mainJs).toBeTruthy();

    const bundleResponse = await request.get(mainJs);
    expect(bundleResponse.ok()).toBeTruthy();

    const bundleText = await bundleResponse.text();
    const productNames = extractProductNamesFromJs(bundleText);
    for (const expectedName of expectedProductNames) {
      expect(productNames).toContain(expectedName);
    }
  });

  test('API-003: Products load on the UI @regression', async ({ page }) => {
    await page.goto('/');
    await page.fill('#user-name', 'standard_user');
    await page.fill('#password', 'secret_sauce');
    await page.click('#login-button');
    await page.waitForSelector('.inventory_item');

    const uiProducts = await page.locator('.inventory_item').count();
    expect(uiProducts).toBeGreaterThan(0);
    
    const firstProduct = await page.locator('.inventory_item').first().textContent();
    expect(firstProduct).toBeTruthy();
  });
});
