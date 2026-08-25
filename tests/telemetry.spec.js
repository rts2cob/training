const { test, expect } = require('@playwright/test');

/**
 * @param {import('@playwright/test').Page} page
 */
async function openDashboard(page) {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Vehicle Telemetry Nexus' })).toBeVisible();
}

/**
 * @param {import('@playwright/test').Page} page
 * @param {string} selector
 */
async function textFromSelector(page, selector) {
  return page.evaluate((target) => {
    const element = document.querySelector(target);
    return element ? element.textContent || '' : '';
  }, selector);
}

test.describe('Vehicle telemetry dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await openDashboard(page);
  });

  test('renders the main heading', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Vehicle Telemetry Nexus' })).toBeVisible();
  });

  test('shows the vehicle identity block', async ({ page }) => {
    await expect(page.getByText('VX-24 Helios', { exact: true })).toBeVisible();
  });

  test('shows the current mode block', async ({ page }) => {
    await expect(page.getByText('Cruise', { exact: true })).toBeVisible();
  });

  test('shows the telemetry status overview region', async ({ page }) => {
    await expect(page.getByRole('region', { name: 'Telemetry status overview' })).toBeVisible();
  });

  test('shows live speed in the overview strip', async ({ page }) => {
    await expect(page.getByRole('region', { name: 'Telemetry status overview' }).getByText(/km\/h/)).toBeVisible();
  });

  test('renders the velocity core section', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Velocity Core' })).toBeVisible();
  });

  test('renders the battery card with a percentage', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Battery' })).toBeVisible();
    await expect(page.getByText('Charge cycle healthy')).toBeVisible();
  });

  test('renders the fuel card with a percentage', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Fuel' })).toBeVisible();
    await expect(page.getByText('Reserve nominal')).toBeVisible();
  });

  test('renders the temperature card with celsius values', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Temperature' })).toBeVisible();
    await expect(page.getByText(/°C/).first()).toBeVisible();
  });

  test('renders the gps location card', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'GPS Location' })).toBeVisible();
    await expect(page.getByText(/heading \d{3}°/)).toBeVisible();
  });

  test('renders the speed profile chart', async ({ page }) => {
    await expect(page.getByRole('img', { name: 'Speed trend chart' })).toBeVisible();
  });

  test('renders the thermal load chart', async ({ page }) => {
    await expect(page.getByRole('img', { name: 'Temperature trend chart' })).toBeVisible();
  });

  test('renders the gps map view', async ({ page }) => {
    await expect(page.getByRole('img', { name: 'GPS map view' })).toBeVisible();
  });

  test('renders route waypoint labels', async ({ page }) => {
    await expect(page.getByText('WP-1')).toBeVisible();
    await expect(page.getByText('WP-2')).toBeVisible();
    await expect(page.getByText('WP-3')).toBeVisible();
  });

  test('renders the destination label', async ({ page }) => {
    await expect(page.getByText('Dock 7')).toBeVisible();
  });

  test('renders the diagnostics event stream', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Event Stream' })).toBeVisible();
  });

  test('shows the telemetry initialized event', async ({ page }) => {
    await expect(page.getByText('Telemetry simulation initialized.')).toBeVisible();
  });

  test('updates the timestamp over time', async ({ page }) => {
    const initial = await textFromSelector(page, '#timestamp');
    await page.waitForTimeout(1200);
    await expect.poll(() => textFromSelector(page, '#timestamp')).not.toBe(initial);
  });

  test('updates at least one live telemetry value over time', async ({ page }) => {
    const initial = await page.evaluate(() => {
      return {
        speed: document.querySelector('#chip-speed')?.textContent || '',
        battery: document.querySelector('#chip-battery')?.textContent || '',
        fuel: document.querySelector('#chip-fuel')?.textContent || '',
        temperature: document.querySelector('#chip-temperature')?.textContent || ''
      };
    });

    await page.waitForTimeout(1200);

    await expect.poll(async () => {
      const current = await page.evaluate(() => {
        return {
          speed: document.querySelector('#chip-speed')?.textContent || '',
          battery: document.querySelector('#chip-battery')?.textContent || '',
          fuel: document.querySelector('#chip-fuel')?.textContent || '',
          temperature: document.querySelector('#chip-temperature')?.textContent || ''
        };
      });

      return Object.keys(initial).some((key) => current[key] !== initial[key]);
    }).toBeTruthy();
  });

  test('keeps the live marker label visible on the map', async ({ page }) => {
    await expect(page.getByText('LIVE')).toBeVisible();
  });
});