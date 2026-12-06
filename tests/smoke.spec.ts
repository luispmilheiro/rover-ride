import { test, expect } from '@playwright/test';

test('o Kiosk do Rover Ride abre em localhost:3000', async ({ page }) => {
  const response = await page.goto('http://localhost:3000');
  expect(response?.ok()).toBeTruthy();
});
