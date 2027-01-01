const { test, expect } = require('@playwright/test');
const { readFile } = require('node:fs/promises');

test.use({
  actionTimeout: 5000,
  baseURL: process.env.METER_E2E_URL,
  timezoneId: 'UTC',
  viewport: { width: 390, height: 844 },
  trace: 'retain-on-failure',
  screenshot: 'only-on-failure',
});

const history = [
  'Water;2023-12-01;90;MEASURE',
  'Water;2024-01-01;100;MEASURE',
  'Water;2024-02-01;112.5;MEASURE',
  'Electricity;2024-02-02;345;MEASURE',
];

async function upload(page, lines, mode = 'Full') {
  await page.goto('/admin');
  await page.locator(`ion-radio[value="${mode}"]`).click();
  await page.locator('input[type=file]').setInputFiles({
    name: 'readings.csv', mimeType: 'text/csv', buffer: Buffer.from(lines.join('\n')),
  });
  await page.getByText('Submit', { exact: true }).click();
  await expect(page.getByText(`${lines.length} record(s) imported`)).toBeVisible();
}

async function checkExport(page, expected) {
  await page.locator('ion-tab-button[tab=admin]').click();
  const pending = page.waitForEvent('download');
  await page.getByText('Export CSV', { exact: true }).click();
  const download = await pending;
  const csv = await readFile(await download.path(), 'utf8');
  expect(csv.trim().split(/\r?\n/).sort()).toEqual([...expected].sort());
}

async function checkMeters(page, water, electricity) {
  await page.locator('ion-tab-button[tab=meters]').click();
  const meters = page.locator('app-meters ion-item');
  await expect(meters).toHaveCount(2);
  await expect(meters.filter({ hasText: 'Water' }).locator('[slot=end]')).toHaveText(water);
  await expect(meters.filter({ hasText: 'Electricity' }).locator('[slot=end]')).toHaveText(electricity);
}

test('meters show the latest measurement by date, including zero, or an empty state', async ({ page }) => {
  await upload(page, [
    'Water;2024-02-01;0;MEASURE',
    'Water;2024-01-01;100;MEASURE',
    'Water;2024-03-01;100;OFFSET',
  ]);
  await checkMeters(page, '0 m³', 'No readings yet');
});

test('configured meters, imported history and a manual reading survive reload and export', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2024-03-05T12:00:00Z'));
  await page.goto('/');
  await expect(page).toHaveURL(/\/readings$/);
  await upload(page, history);
  await checkMeters(page, '112.5 m³', '345 kWh');
  await page.locator('ion-tab-button[tab=readings]').click();
  const rows = page.locator('ion-item-sliding');
  await expect(rows).toHaveCount(4);
  await expect(rows.filter({ hasText: '01.02.2024' })).toHaveText(/Water.*112\.5 m³/s);
  await expect(rows.filter({ hasText: '02.02.2024' })).toHaveText(/Electricity.*345 kWh/s);

  await page.locator('ion-fab-button').click();
  const water = page.locator('ion-item').filter({ hasText: 'Water' }).locator('input[type=number]');
  const submit = page.getByRole('button', { name: 'Submit' });
  await water.fill('-1');
  await expect(submit).toBeDisabled();
  await water.fill('128.75');
  await submit.click();
  await expect(page.getByText('1 reading(s) saved')).toBeVisible();
  await expect(page).toHaveURL(/\/readings$/);
  await checkMeters(page, '128.75 m³', '345 kWh');
  await page.locator('ion-tab-button[tab=readings]').click();
  await expect(page).toHaveURL(/\/readings$/);
  await page.reload();
  await expect(rows).toHaveCount(5);
  await expect(rows.filter({ hasText: '05.03.2024' })).toHaveText(/Water.*128\.75 m³/s);
  await checkExport(page, [...history, 'Water;2024-03-05;128.75;MEASURE']);
});

test('incremental import retains history and full import replaces it', async ({ page }) => {
  const extra = ['Electricity;2024-04-01;400;MEASURE'];
  await upload(page, history);
  await upload(page, extra, 'Incremental');
  await checkExport(page, [...history, ...extra]);
  await upload(page, extra);
  await checkExport(page, extra);
});

test('filter history by meter and year and display the consumption chart', async ({ page }) => {
  await upload(page, history);
  await page.goto('/readings');
  const rows = page.locator('ion-item-sliding');
  await expect(rows).toHaveCount(4);
  for (const [filter, option, count] of [['Meters', 'Water', 3], ['Years', '2023', 2]]) {
    await page.locator(`ion-select[placeholder=${filter}]`).click();
    const dialog = page.locator('ion-alert');
    await dialog.getByText(option, { exact: true }).click();
    await dialog.getByText('OK', { exact: true }).click();
    await expect(rows).toHaveCount(count);
  }
  await expect(rows).toHaveText([/Water.*01\.02\.2024/s, /Water.*01\.01\.2024/s]);
  await page.locator('ion-tab-button[tab=chart]').click();
  await expect(page.getByRole('tab', { name: 'Water', selected: true })).toBeVisible();
  const [response] = await Promise.all([
    page.waitForResponse(/\/api\/aggregation\/month\?/, { timeout: 7000 }),
    page.locator('ion-segment-button').filter({ hasText: /^month$/ }).click(),
  ]);
  expect(response.ok()).toBe(true);
  expect(await response.json()).toContainEqual(expect.objectContaining({ year: 2024, month: 1, value: '12.5' }));
  const chart = page.locator('canvas');
  await expect(chart).toBeVisible();
  await expect.poll(() => chart.evaluate(canvas => {
    const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
    return pixels.data.some(value => value !== 0);
  })).toBe(true);
});

test('swiping and confirming deletion removes only the chosen reading', async ({ page }) => {
  await upload(page, history);
  await page.goto('/readings');
  const row = page.locator('ion-item-sliding').filter({ hasText: '345 kWh' });
  await row.hover();
  const { x, y, width, height } = await row.boundingBox();
  await page.mouse.move(x + width - 20, y + height / 2);
  await page.mouse.down();
  await page.mouse.move(x + 40, y + height / 2, { steps: 15 });
  await page.mouse.up();
  await row.locator('ion-icon[name=trash]').click();
  await expect(page.getByText('Delete reading?')).toBeVisible();
  await page.getByRole('button', { name: 'OK', exact: true }).click();
  await expect(page.getByText('reading deleted')).toBeVisible();
  await expect(row).toHaveCount(0);
  await checkMeters(page, '112.5 m³', 'No readings yet');
  await checkExport(page, history.slice(0, 3));
});
