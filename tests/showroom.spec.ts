import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
test.beforeEach(async ({ page }) => {
  await page.route('https://qfbimmkymgdpwwtorekq.supabase.co/**', (route) =>
    route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: JSON.stringify({ message: 'Database unavailable for offline validation' }),
    }),
  );
});
test('home renders, images load and no horizontal overflow', async ({ page }) => {
  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: 'More than a car. A way forward.' }),
  ).toBeVisible();
  await expect(page.getByRole('link', { name: 'View all cars' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  await expect(page.locator('.tour-player')).toBeVisible();
  await page
    .locator('img')
    .evaluateAll((imgs: HTMLImageElement[]) => imgs.forEach((i) => (i.loading = 'eager')));
  await page.waitForFunction(() => [...document.images].every((i) => i.complete));
  await page.screenshot({ path: `/tmp/clemxod-${test.info().project.name}.png`, fullPage: true });
});
test('filters combine budget, engine, brand and reset', async ({ page }, info) => {
  await page.goto('/cars');
  await expect(page.locator('.car-card')).toHaveCount(5);
  if (info.project.name === 'mobile')
    await page.getByRole('button', { name: 'Filters', exact: true }).click();
  await page.locator('.filters').getByLabel('Make / brand').selectOption('Toyota');
  await expect(page.locator('.car-card')).toHaveCount(2);
  await page.locator('.filters').getByLabel('Maximum budget').selectOption('25000');
  await expect(page.locator('.car-card')).toHaveCount(1);
  await expect(page.locator('.car-title')).toHaveText('Toyota Camry LE');
  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  await expect(page.locator('.car-card')).toHaveCount(5);
  await page.getByRole('textbox', { name: 'Search cars' }).fill('BMW');
  await expect(page.locator('.car-card')).toHaveCount(1);
});
test('saved cars persist after reload and can be removed', async ({ page }) => {
  await page.goto('/cars');
  await page.getByRole('button', { name: 'Save BMW X1 xDrive28i', exact: true }).click();
  await page.goto('/saved');
  await expect(page.locator('.car-card')).toHaveCount(1);
  await page.reload();
  await expect(page.locator('.car-card')).toHaveCount(1);
  await page.getByRole('button', { name: 'Unsave BMW X1 xDrive28i' }).click();
  await expect(page.locator('.car-card')).toHaveCount(0);
});
test('all five supplied YouTube IDs and contextual booking links', async ({ page }) => {
  await page.goto('/cars/bmw-x1-2019');
  await expect(page.locator('iframe')).toHaveAttribute(
    'src',
    'https://www.youtube-nocookie.com/embed/S5w-lD15gHY',
  );
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  await expect(page.locator('.detail-specs')).toContainText('167,468 km (photo)');
  await page.getByRole('link', { name: 'Book a viewing & test drive' }).click();
  await expect(page.locator('select').nth(1)).toHaveValue('0c460cff-257e-5637-b132-3e4e88b68244');
  await page.goto('/cars/toyota-venza-2024');
  await expect(page.locator('iframe')).toHaveAttribute(
    'src',
    'https://www.youtube-nocookie.com/embed/865McO71WQs',
  );
  for (const [slug, video] of [
    ['toyota-camry-2017', 'KmE5svjB-ts'],
    ['mercedes-ml350-2014', 'gs6VIdT3HKY'],
    ['lexus-rx350-2015', '34pTweZYMhU'],
  ]) {
    await page.goto(`/cars/${slug}`);
    await expect(page.locator('iframe')).toHaveAttribute(
      'src',
      `https://www.youtube-nocookie.com/embed/${video}`,
    );
    await expect(page.getByRole('link', { name: 'Book a viewing & test drive' })).toBeVisible();
  }
  await page.goto('/cars');
  await expect(page.locator('.video-tag')).toHaveCount(5);
});
test('concierge filters recommendations and explains booking', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Open car concierge' }).click();
  await page.getByRole('button', { name: 'Show me SUVs', exact: true }).click();
  await expect(page.locator('.chat-car')).toHaveCount(3);
  await expect(page.locator('.chat-messages')).toContainText(
    'Confirm availability with the dealer',
  );
  await page.getByRole('button', { name: 'Book a test drive', exact: true }).click();
  await expect(page.locator('.chat-messages')).toContainText(
    'I can’t confirm appointments in chat',
  );
});
test('booking errors never report a successful submission', async ({ page }) => {
  await page.goto('/book');
  await page.getByLabel('Your name', { exact: true }).fill('Test Customer');
  await page.getByLabel('Email address', { exact: true }).fill('test@example.com');
  const date = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
  await page.getByLabel('Preferred date', { exact: true }).fill(date);
  await page
    .getByRole('combobox', { name: 'Preferred time', exact: true })
    .selectOption({ index: 1 });
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Send my request' }).click();
  await expect(page.getByRole('alert')).toContainText('Database unavailable');
  await expect(page.getByRole('heading', { name: 'You’re one step closer.' })).toHaveCount(0);
});
test('accessory categories, service links, and protected pages', async ({ page }) => {
  await page.goto('/accessories');
  await page.getByRole('button', { name: 'Electronics', exact: true }).click();
  await expect(page.locator('.accessory-card')).toHaveCount(2);
  await page.goto('/services');
  await expect(page.locator('.service-card')).toHaveCount(4);
  await page.goto('/dashboard');
  await expect(page.getByRole('heading', { name: 'Welcome to My Garage.' })).toBeVisible();
  await page.goto('/admin');
  await expect(page.getByRole('heading', { name: 'Dealer access only.' })).toBeVisible();
});

test('live inventory galleries switch through multiple photos', async ({ page }) => {
  await page.route('**/rest/v1/cars*', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([
        {
          id: 'gallery-test',
          brand: 'Toyota',
          model: 'Gallery fixture',
          year: 2024,
          price: 30000,
          body: 'SUV',
          engine: '2.5L',
          fuel: 'Hybrid',
          transmission: 'Automatic',
          mileage: 1000,
          seats: 5,
          color: 'White',
          images: [
            '/images/inventory/bmw-x1-2019/78039696_Image_1.jpg',
            '/images/inventory/bmw-x1-2019/78039696_Image_2.jpg',
            '/images/inventory/bmw-x1-2019/78039696_Image_3.jpg',
          ],
          video_id: null,
          description: 'Gallery test fixture',
          features: ['Reverse camera'],
          status: 'available',
        },
      ]),
    }),
  );
  await page.goto('/cars/gallery-test');
  await expect(page.locator('.gallery-main img')).toHaveAttribute(
    'src',
    '/images/inventory/bmw-x1-2019/78039696_Image_1.jpg',
  );
  await page.getByRole('button', { name: 'Next photo', exact: true }).click();
  await expect(page.locator('.gallery-main img')).toHaveAttribute(
    'src',
    '/images/inventory/bmw-x1-2019/78039696_Image_2.jpg',
  );
  await page.getByRole('button', { name: 'View photo 3', exact: true }).click();
  await expect(page.locator('.gallery-main img')).toHaveAttribute(
    'src',
    '/images/inventory/bmw-x1-2019/78039696_Image_3.jpg',
  );
  await expect(page.locator('.photo-count')).toHaveText('3 / 3 photos');
});

test('dealer edits preserve price estimates and photo mileage provenance', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      'sb-qfbimmkymgdpwwtorekq-auth-token',
      JSON.stringify({
        access_token: 'test.access.token',
        refresh_token: 'test-refresh',
        token_type: 'bearer',
        expires_at: Math.floor(Date.now() / 1000) + 3600,
        expires_in: 3600,
        user: {
          id: '11111111-1111-1111-1111-111111111111',
          aud: 'authenticated',
          role: 'authenticated',
          email: 'fixture@example.invalid',
          app_metadata: {},
          user_metadata: {},
          created_at: '2026-01-01T00:00:00Z',
        },
      }),
    );
  });
  await page.route('**/rest/v1/rpc/is_admin', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: 'true' }),
  );
  let updated: Record<string, unknown> | undefined;
  await page.route('**/rest/v1/cars?*', async (route) => {
    if (route.request().method() === 'PATCH') {
      updated = route.request().postDataJSON();
      await route.fulfill({ status: 204 });
    } else await route.fallback();
  });
  await page.goto('/admin');
  await expect(page.getByRole('heading', { name: 'Vehicle inventory', exact: true })).toBeVisible();
  await page
    .locator('.admin-inventory article')
    .first()
    .getByRole('button', { name: 'Edit', exact: true })
    .click();
  await expect(
    page.getByRole('checkbox', { name: 'This is an estimated asking price' }),
  ).toBeChecked();
  await expect(page.getByLabel('Photographed mileage label, with original units')).toHaveValue(
    '167,468 km (photo)',
  );
  await page.getByRole('button', { name: 'Save vehicle', exact: true }).click();
  await expect.poll(() => updated?.price_is_estimate).toBe(true);
  expect(updated?.mileage_display).toBe('167,468 km (photo)');
  expect(updated?.price_source).toBe('https://www.edmunds.com/bmw/x1/2019/appraisal-value/');
});

test('home video carousel autoplays muted, loops each tour and wraps in both directions', async ({
  page,
}) => {
  // Exercise our carousel, not third-party network or YouTube playback permissions.
  await page.route('https://www.youtube-nocookie.com/**', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'text/html',
      body: '<!doctype html><html><body style="margin:0;background:#091729;color:#b99755;display:grid;place-items:center;height:100vh;font:14px sans-serif">YouTube player test fixture</body></html>',
    }),
  );
  await page.goto('/');
  const region = page.getByRole('region', { name: 'Featured vehicle tours' });
  const frame = region.locator('iframe');
  await expect(frame).toHaveCount(1);
  await expect(region.locator('.tour-pagination button')).toHaveCount(5);
  for (const id of ['S5w-lD15gHY', '865McO71WQs', 'KmE5svjB-ts', 'gs6VIdT3HKY', '34pTweZYMhU']) {
    await expect(frame).toHaveAttribute('src', new RegExp('/embed/' + id + '\\?'));
    const src = new URL((await frame.getAttribute('src'))!);
    expect(src.searchParams.get('autoplay')).toBe('1');
    expect(src.searchParams.get('mute')).toBe('1');
    expect(src.searchParams.get('loop')).toBe('1');
    expect(src.searchParams.get('playlist')).toBe(id);
    expect(src.searchParams.get('playsinline')).toBe('1');
    expect(src.searchParams.get('controls')).toBe('1');
    await region.getByRole('button', { name: 'Next car video', exact: true }).click();
  }
  await expect(frame).toHaveAttribute('title', '2019 BMW X1 xDrive28i — video tour');
  await region.getByRole('button', { name: 'Previous car video', exact: true }).click();
  await expect(frame).toHaveAttribute('title', '2015 Lexus RX 350 Base — video tour');
  await expect(region.getByRole('link', { name: 'Explore this vehicle' })).toHaveAttribute(
    'href',
    '/cars/lexus-rx350-2015',
  );
  await region.focus();
  await page.keyboard.press('ArrowRight');
  await expect(frame).toHaveAttribute('title', '2019 BMW X1 xDrive28i — video tour');
  await region.getByRole('button', { name: 'Show 2024 Toyota Venza XLE video' }).click();
  await expect(frame).toHaveCount(1);
  await expect(
    region.getByRole('button', { name: 'Show 2024 Toyota Venza XLE video' }),
  ).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
});

test('blocked YouTube shows a useful fallback and can retry', async ({ page }) => {
  await page.route('https://www.youtube-nocookie.com/**', (route) => route.abort('failed'));
  await page.goto('/');
  const region = page.getByRole('region', { name: 'Featured vehicle tours' });
  await expect(region.getByText('YouTube couldn’t load on this connection.')).toBeVisible();
  await expect(region.getByRole('link', { name: 'Watch on YouTube' })).toHaveAttribute(
    'href',
    'https://www.youtube.com/watch?v=S5w-lD15gHY',
  );
  await page.route('https://www.youtube-nocookie.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/html', body: 'Player fixture' }),
  );
  await region.getByRole('button', { name: 'Retry video', exact: true }).click();
  await expect(region.locator('iframe')).toHaveCount(1);
});

test('hero follows live listing video changes and handles no available tours', async ({ page }) => {
  const catalogue = JSON.parse(readFileSync('src/lib/inventory.json', 'utf8'));
  const camry = catalogue.find((car: { slug: string }) => car.slug === 'toyota-camry-2017');
  await page.route('https://www.youtube-nocookie.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/html', body: 'Player fixture' }),
  );
  await page.route('**/rest/v1/cars?*', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([camry]) }),
  );
  await page.goto('/');
  await expect(page.locator('.hero-tour-frame')).toHaveAttribute(
    'title',
    '2017 Toyota Camry LE — video tour',
  );
  await expect(page.locator('.video-carousel .tour-pagination button')).toHaveCount(1);
  await page.route('**/rest/v1/cars?*', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: '[]' }),
  );
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Explore your next possibility.' })).toBeVisible();
  await expect(page.locator('.hero-tour-frame')).toHaveCount(0);
});
