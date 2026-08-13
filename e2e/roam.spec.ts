import { expect, test } from '@playwright/test';

test('first launch creates a trip and itinerary item', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'Every trip, in one place.' })).toBeVisible();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Create your first trip' }).click();

  await page.getByRole('textbox', { name: 'Where are you going?' }).fill('Tokyo');
  await page.getByRole('textbox', { name: 'Starts' }).fill('2026-12-04');
  await page.getByRole('textbox', { name: 'Ends', exact: true }).fill('2026-12-09');
  await page.getByRole('button', { name: 'Create trip' }).click();
  await expect(page.getByRole('heading', { name: 'Tokyo' })).toBeVisible();

  await page.getByRole('link', { name: 'Itinerary', exact: true }).click();
  await page.getByRole('button', { name: 'Add a plan' }).click();
  await page.getByRole('textbox', { name: 'What’s happening?' }).fill('Sushi reservation');
  await page.getByRole('textbox', { name: 'Starts' }).fill('19:30');
  await page.getByRole('textbox', { name: 'Confirmation number' }).fill('ABC123');
  await page.getByRole('button', { name: 'Add to itinerary' }).click();
  await expect(page.getByRole('heading', { name: 'Sushi reservation' })).toBeVisible();
  await expect(page.getByText('ABC123')).toBeVisible();

  await page.reload();
  await expect(page.getByRole('heading', { name: 'Sushi reservation' })).toBeVisible();
});

test('direct SPA routes and PWA manifest remain available', async ({ page }) => {
  await page.goto('/privacy', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'Privacy' })).toBeVisible();
  const manifest = await page.request.get('/manifest.webmanifest');
  expect(manifest.ok()).toBeTruthy();
  await expect(manifest.json()).resolves.toMatchObject({ name: 'Roam — Personal Travel OS', display: 'standalone' });
});
