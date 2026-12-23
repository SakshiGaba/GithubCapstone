const { test, expect } = require('@playwright/test');

const apiUrl = 'http://localhost:5000/api/items';

async function deleteItemFromPage(page, row) {
  const responsePromise = page.waitForResponse((response) => (
    response.request().method() === 'DELETE'
    && new URL(response.url()).pathname.startsWith('/api/items/')
  ));
  await row.getByRole('button', { name: 'Delete' }).click();
  const response = await responsePromise;
  expect(response.status()).toBe(200);
  expect(await response.json()).toMatchObject({ deleted: 1 });
}

test('homepage loads with heading', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toHaveText('Items');
});

test('can add a new item', async ({ page }) => {
  await page.goto('/');
  const uniqueName = `Test Item ${Date.now()}`;

  await page.fill('input[placeholder="New item name"]', uniqueName);
  await page.click('button:has-text("Add")');

  await expect(page.locator('.item-list')).toContainText(uniqueName);

  const row = page.locator('li', { hasText: uniqueName });
  await deleteItemFromPage(page, row);
  await expect(row).toHaveCount(0);
});

test('can delete an item', async ({ page }) => {
  await page.goto('/');
  const uniqueName = `Delete Me ${Date.now()}`;

  await page.fill('input[placeholder="New item name"]', uniqueName);
  await page.click('button:has-text("Add")');
  await expect(page.locator('.item-list')).toContainText(uniqueName);

  const row = page.locator('li', { hasText: uniqueName });
  await deleteItemFromPage(page, row);

  await expect(row).toHaveCount(0);
});

test('cannot add an empty item', async ({ page }) => {
  let postAttempted = false;
  await page.route('**/api/items', async (route) => {
    if (route.request().method() === 'POST') {
      postAttempted = true;
    }
    await route.continue();
  });

  await page.goto('/');
  await expect(page.getByText('Loading...')).toHaveCount(0);

  await page.fill('input[placeholder="New item name"]', '   ');
  await page.click('button:has-text("Add")');

  await expect(page.getByRole('alert')).toHaveText('Name is required');
  expect(postAttempted).toBe(false);
});

test('deleting a non-existent item returns 404', async ({ request }) => {
  const response = await request.delete(`${apiUrl}/999999`);
  expect(response.status()).toBe(404);

  const body = await response.json();
  expect(body.error).toBe('Item not found');
});

test('rejects a request without a name', async ({ request }) => {
  const response = await request.post(apiUrl, { data: {} });

  expect(response.status()).toBe(400);
  const body = await response.json();
  expect(body.error).toBe('Name is required');
});

test('rejects a non-string item name', async ({ request }) => {
  const response = await request.post(apiUrl, { data: { name: 42 } });

  expect(response.status()).toBe(400);
  const body = await response.json();
  expect(body.error).toBe('Name must be a string');
});

test('accepts an item name with 200 characters', async ({ request }) => {
  const name = 'x'.repeat(200);
  const response = await request.post(apiUrl, { data: { name } });

  expect(response.status()).toBe(201);
  const item = await response.json();
  expect(item.name).toBe(name);

  const deleteResponse = await request.delete(`${apiUrl}/${item.id}`);
  expect(deleteResponse.status()).toBe(200);
});

test('rejects item names longer than 200 characters', async ({ request }) => {
  const response = await request.post(apiUrl, {
    data: { name: 'x'.repeat(201) },
  });

  expect(response.status()).toBe(400);
  const body = await response.json();
  expect(body.error).toBe('Name must be 200 characters or fewer');
});

test('items remain available after reloading the page', async ({ page }) => {
  await page.goto('/');
  const uniqueName = `Persistent Item ${Date.now()}`;

  await page.fill('input[placeholder="New item name"]', uniqueName);
  await page.click('button:has-text("Add")');
  await expect(page.locator('.item-list')).toContainText(uniqueName);

  await page.reload();
  await expect(page.locator('.item-list')).toContainText(uniqueName);

  const row = page.locator('li', { hasText: uniqueName });
  await deleteItemFromPage(page, row);
  await expect(row).toHaveCount(0);
});

test('does not restore a deleted item from an older list response', async ({ page }) => {
  let releaseInitialFetch;
  let releaseInitialResponse;
  let resolveInitialResponseFetched;
  const initialFetchGate = new Promise((resolve) => { releaseInitialFetch = resolve; });
  const initialResponseGate = new Promise((resolve) => { releaseInitialResponse = resolve; });
  const initialResponseFetched = new Promise((resolve) => {
    resolveInitialResponseFetched = resolve;
  });
  let holdFirstListRequest = true;

  await page.route('**/api/items', async (route) => {
    if (route.request().method() === 'GET' && holdFirstListRequest) {
      holdFirstListRequest = false;
      await initialFetchGate;
      const response = await route.fetch();
      resolveInitialResponseFetched();
      await initialResponseGate;
      await route.fulfill({ response });
      return;
    }

    await route.continue();
  });

  try {
    await page.goto('/');
    const uniqueName = `Concurrent Item ${Date.now()}`;
    await page.fill('input[placeholder="New item name"]', uniqueName);
    await page.click('button:has-text("Add")');
    await expect(page.locator('.item-list')).toContainText(uniqueName);

    releaseInitialFetch();
    await initialResponseFetched;

    const row = page.locator('li', { hasText: uniqueName });
    await deleteItemFromPage(page, row);
    releaseInitialResponse();

    await expect(row).toHaveCount(0);
  } finally {
    releaseInitialFetch();
    releaseInitialResponse();
  }
});

test('shows a friendly message when loading items fails', async ({ page }) => {
  await page.route('**/api/items', (route) => route.fulfill({
    status: 500,
    contentType: 'application/json',
    body: JSON.stringify({ error: 'Database file path must not be shown' }),
  }));

  await page.goto('/');

  await expect(page.getByRole('alert')).toHaveText(
    'Something went wrong loading items. Please try again.'
  );
  await expect(page.getByText('Database file path must not be shown')).toHaveCount(0);
  await expect(page.getByText('Loading...')).toHaveCount(0);
});

test('allows cross-origin requests only from the local client', async ({ request }) => {
  const allowed = await request.get('http://localhost:5000/api/health', {
    headers: { origin: 'http://localhost:3000' },
  });
  expect(allowed.headers()['access-control-allow-origin']).toBe('http://localhost:3000');

  const blocked = await request.get('http://localhost:5000/api/health', {
    headers: { origin: 'https://untrusted.example' },
  });
  expect(blocked.headers()['access-control-allow-origin']).toBeUndefined();
});

test('renders a 100-item list in under one second', async ({ page, request }) => {
  const prefix = `Performance Item ${Date.now()} `;
  const itemIds = [];

  try {
    for (let index = 0; index < 100; index += 1) {
      const response = await request.post(apiUrl, {
        data: { name: `${prefix}${index}` },
      });
      expect(response.status()).toBe(201);
      itemIds.push((await response.json()).id);
    }

    const startedAt = Date.now();
    await page.goto('/');
    await expect(page.locator('li', { hasText: prefix })).toHaveCount(100);
    const loadDuration = Date.now() - startedAt;

    console.log(`100-item list rendered in ${loadDuration}ms`);
    expect(loadDuration).toBeLessThan(1000);
  } finally {
    await Promise.all(itemIds.map((id) => request.delete(`${apiUrl}/${id}`)));
  }
});