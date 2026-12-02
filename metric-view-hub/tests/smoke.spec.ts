import { expect, test } from '@playwright/test';
import { z } from 'zod';
import type { ProposalDetail, ProposalSummary } from '../client/src/lib/types';

const metricRequestSchema = z.object({ measures: z.array(z.string()), dimensions: z.array(z.string()).default([]) });

function responseGate() {
  let resolve!: () => void;
  const promise = new Promise<void>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

test('renders both in-app documentation guides and the reference marker', async ({ page }) => {
  await page.goto('/docs/app');

  await expect(page.getByRole('heading', { name: 'Metric View Hub Guide', exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Reference implementation', exact: true }).first()).toBeVisible();

  await page.getByRole('tab', { name: 'FDE Reference Guide', exact: true }).click();
  await expect(page).toHaveURL(/\/docs\/fde$/);
  await expect(page.getByRole('heading', { name: 'FDE Reference Guide', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Primitive and adaptation map', exact: true })).toBeVisible();
  await expect(page.getByText(/An FDE reference for building and adapting Databricks Apps/)).toBeVisible();
  await expect(page.getByText(/General workstation preparation.*separate colleague-led project/)).toBeVisible();
  await expect(page.getByRole('link', { name: /Local app configuration/ })).toHaveAttribute('href', /\/init\.md$/);

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByText(/General workstation preparation.*separate colleague-led project/)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.getByRole('tab', { name: 'Metric View Hub Guide', exact: true }).click();
  await expect(page).toHaveURL(/\/docs\/app$/);
  await expect(page.getByRole('heading', { name: 'Metric View Hub Guide', exact: true })).toBeVisible();
});

test('renders the Microsoft profile page with the current-user profile response', async ({ page }) => {
  await page.route('**/api/microsoft/profile', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        displayName: 'Example User',
        email: 'example@servco.com',
        jobTitle: 'Analyst',
        department: 'Digital',
        employeeId: null,
        officeLocation: 'Honolulu',
      }),
    })
  );
  await page.route('**/api/microsoft/profile/photo', (route) => route.fulfill({ status: 404 }));

  await page.goto('/profile');

  await expect(page.getByRole('heading', { name: 'My Microsoft profile' })).toBeVisible();
  await expect(page.getByText('Example User')).toBeVisible();
  await expect(page.getByText('Analyst')).toBeVisible();
  await expect(page.getByText('Not provided')).toBeVisible();
});

test('spaces the photo beside the permission explanation', async ({ page }) => {
  await page.route('**/api/microsoft/profile', (route) =>
    route.fulfill({
      status: 403,
      contentType: 'application/json',
      body: JSON.stringify({ code: 'permission_denied' }),
    })
  );
  await page.route('**/api/microsoft/profile/photo', (route) => route.fulfill({ status: 404 }));

  await page.goto('/profile');

  await expect(page.getByText('Profile details need permission')).toBeVisible();
  await expect(page.getByText(/delegated User\.Read permission/)).toBeVisible();
  await expect(page.getByText('ME', { exact: true })).toBeVisible();
  await expect(page.locator('[data-slot="card-content"]')).toHaveCSS('flex-direction', 'row');

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('[data-slot="card-content"]')).toHaveCSS('flex-direction', 'column');
});

test('switches catalog examples without mixing their queries or member lists', async ({ page }) => {
  const requestedKeys: string[] = [];
  await page.route('**/api/analytics/metric/**', async (route) => {
    const key = new URL(route.request().url()).pathname.split('/').at(-1)!;
    requestedKeys.push(key);
    const { measures, dimensions } = metricRequestSchema.parse(route.request().postDataJSON());
    const row = Object.fromEntries([
      ...measures.map((name): [string, string] => [name, key === 'sample_orders' ? '12345' : '9876']),
      ...dimensions.map((name): [string, string] => [name, name.endsWith('date') ? '1995-01-01' : 'Example category']),
    ]);
    await route.fulfill({
      contentType: 'text/event-stream',
      body: `data: ${JSON.stringify({ type: 'result', data: [row] })}\n\n`,
    });
  });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Auto Retail sales and F&I performance' })).toBeVisible();
  await expect(page.getByText('9876', { exact: true }).first()).toBeVisible();
  expect(requestedKeys.every((key) => key === 'auto_retail')).toBe(true);
  requestedKeys.length = 0;

  const selector = page.getByRole('combobox', { name: 'Metric view', exact: true });
  await selector.focus();
  await page.keyboard.press('ArrowDown');
  await page.getByRole('option', { name: 'Sample Orders · Not Servco data', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Sample Orders sales performance' })).toBeVisible();
  await expect(page.getByText('hawaii_dev.testing.vw__sample_orders_test', { exact: true })).toBeVisible();
  await expect(page.getByText('12345', { exact: true }).first()).toBeVisible();
  await expect(page.getByText('9876', { exact: true })).toHaveCount(0);
  await expect(page.getByText('Orders by market segment', { exact: true })).toBeVisible();
  await expect(page.getByText('Monthly order revenue', { exact: true })).toBeVisible();
  expect(requestedKeys.length).toBeGreaterThanOrEqual(3);
  expect(requestedKeys.every((key) => key === 'sample_orders')).toBe(true);

  await page.getByRole('tab', { name: 'Measures', exact: true }).click();
  await expect(page.getByText('order_count', { exact: true })).toBeVisible();
  await expect(page.getByText('deal_count', { exact: true })).toHaveCount(0);
  await page.getByRole('tab', { name: 'Dimensions', exact: true }).click();
  await expect(page.getByText('market_segment', { exact: true })).toBeVisible();
  await expect(page.getByText('dealership_name', { exact: true })).toHaveCount(0);

  await page.route('**/api/proposals', (route) => route.fulfill({ json: [] }));
  await page.getByRole('link', { name: 'Proposals', exact: true }).click();
  await expect(page.getByRole('combobox', { name: 'Show proposals for' })).toHaveText('Sample Orders');
  await page.getByRole('link', { name: 'Documentation', exact: true }).click();
  await expect(selector).toHaveText(/Sample Orders/);
  await page.getByRole('link', { name: 'Metric catalog', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Sample Orders sales performance' })).toBeVisible();
  requestedKeys.length = 0;
  await page.reload();
  await expect(page.getByText('12345', { exact: true }).first()).toBeVisible();
  expect(requestedKeys.length).toBeGreaterThanOrEqual(3);
  expect(requestedKeys.every((key) => key === 'sample_orders')).toBe(true);

  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  requestedKeys.length = 0;
  await selector.click();
  await page.getByRole('option', { name: 'Auto Retail', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Auto Retail sales and F&I performance' })).toBeVisible();
  await expect(page.getByText('9876', { exact: true }).first()).toBeVisible();
  expect(requestedKeys.every((key) => key === 'auto_retail')).toBe(true);
});

test('uses Auto Retail for invalid saved state and ignores late results after switching views', async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('metric-view-hub.active-view', 'constructor'));
  const sampleRequested = responseGate();
  const releaseSample = responseGate();
  const sampleResponded = responseGate();

  await page.route('**/api/analytics/metric/**', async (route) => {
    const isSample = route.request().url().endsWith('/sample_orders');
    const { measures } = metricRequestSchema.parse(route.request().postDataJSON());
    const isSampleSummary = isSample && measures.includes('order_count') && measures.length > 1;
    if (isSampleSummary) {
      sampleRequested.resolve();
      await releaseSample.promise;
    }
    const row = Object.fromEntries(measures.map((measure) => [measure, isSample ? '12345' : '9876']));
    try {
      await route.fulfill({
        contentType: 'text/event-stream',
        body: `data: ${JSON.stringify({ type: 'result', data: [row] })}\n\n`,
      });
    } catch (error) {
      if (!isSampleSummary || !route.request().failure()) throw error;
    } finally {
      if (isSampleSummary) sampleResponded.resolve();
    }
  });

  await page.goto('/');
  const selector = page.getByRole('combobox', { name: 'Metric view', exact: true });
  await expect(selector).toHaveText('Auto Retail');
  await selector.click();
  await page.getByRole('option', { name: /Sample Orders/ }).click();
  await sampleRequested.promise;
  try {
    await selector.click();
    await page.getByRole('option', { name: 'Auto Retail', exact: true }).click();
    await expect(page.getByText('9876', { exact: true }).first()).toBeVisible();
  } finally {
    releaseSample.resolve();
  }
  await sampleResponded.promise;
  await expect(page.getByText('12345', { exact: true })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Auto Retail sales and F&I performance' })).toBeVisible();
});

test('scopes proposals by target and keeps direct records available across views', async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('metric-view-hub.active-view', 'sample_orders'));
  const autoRetail: ProposalSummary = {
    id: 'retail',
    title: 'Retail change',
    business_area: 'Auto Retail',
    change_type: 'change_existing',
    target_metric_view: 'hawaii_prod.testing.vw__metrics_test',
    target_name: 'hawaii_dev.testing.retail_candidate',
    owner_email: 'example@servco.com',
    status: 'draft',
    current_version: 1,
    created_by: 'example@servco.com',
    created_at: '2026-11-01T00:00:00Z',
    updated_at: '2026-11-01T00:00:00Z',
  };
  const sample = {
    ...autoRetail,
    id: 'orders',
    title: 'Sample change',
    target_metric_view: 'HAWAII_DEV.testing.vw__sample_orders_test',
  };
  const unmatched = {
    ...autoRetail,
    id: 'unmatched',
    title: 'Unmatched change',
    target_metric_view: 'elsewhere.testing.vw__sample_orders_test',
    target_name: 'hawaii_dev.testing.vw__sample_orders_test',
  };
  const detail: ProposalDetail = {
    proposal: {
      ...autoRetail,
      source_fqn: 'hawaii_prod.testing.retail_source',
      purpose: 'Review the retail definition.',
      acceptance_criteria: [],
      rationale: 'Maintain consistency with reporting.',
      desired_date: null,
      approved_by: null,
    },
    versions: [],
    comments: [],
    auditEvents: [],
  };
  await page.route('**/api/proposals', (route) => route.fulfill({ json: [sample, unmatched, autoRetail] }));
  await page.route('**/api/proposals/retail', (route) => route.fulfill({ json: detail }));
  await page.route('**/api/me', (route) => route.fulfill({ json: { email: 'example@servco.com', role: 'reviewer' } }));
  await page.route('**/api/analytics/metric/**', (route) =>
    route.fulfill({ contentType: 'text/event-stream', body: 'data: {"type":"result","data":[]}\n\n' })
  );

  await page.goto('/proposals');
  const scope = page.getByRole('combobox', { name: 'Show proposals for' });
  const selector = page.getByRole('combobox', { name: 'Metric view', exact: true });
  await expect(scope).toHaveText('Sample Orders');
  await expect(page.getByRole('heading', { name: 'Sample change' })).toBeVisible();
  await expect(page.getByRole('heading', { name: /Retail change|Unmatched change/ })).toHaveCount(0);

  await scope.click();
  await page.getByRole('option', { name: 'All proposals' }).click();
  await expect(page.getByRole('heading', { name: /Sample change|Unmatched change|Retail change/ })).toHaveText([
    'Sample change',
    'Unmatched change',
    'Retail change',
  ]);
  await page.getByRole('link', { name: /Retail change/ }).click();
  await expect(page.getByRole('heading', { name: 'Retail change' })).toBeVisible();
  await expect(page.getByText(autoRetail.target_metric_view, { exact: true })).toBeVisible();
  await expect(selector).toHaveText(/Sample Orders/);

  await page.goto('/proposals/retail');
  await expect(page.getByRole('heading', { name: 'Retail change' })).toBeVisible();
  await page.getByRole('link', { name: 'Metric catalog', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Sample Orders sales performance' })).toBeVisible();
});

test('starts drafts in the active view and asks before discarding edits', async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('metric-view-hub.active-view', 'sample_orders'));
  await page.goto('/proposals/new');

  const selector = page.getByRole('combobox', { name: 'Metric view', exact: true });
  const title = page.getByLabel('Proposal title');
  const criterion = page.getByPlaceholder('State the expected result and how to verify it.');
  const target = page.getByLabel('Published view being changed');
  await expect(page.getByLabel('Business area')).toHaveValue('Sample Orders');
  await expect(target).toHaveValue('hawaii_dev.testing.vw__sample_orders_test');
  await expect(page.getByLabel('Source table or view')).toBeEmpty();
  await expect(page.getByLabel('Candidate target name')).toBeEmpty();
  await expect(page.getByPlaceholder('Dimension name')).toBeEmpty();
  await expect(page.getByPlaceholder('Measure name')).toBeEmpty();
  await title.fill('Sample Orders draft');
  await criterion.fill('Order count matches the reference.');

  await selector.click();
  await page.getByRole('option', { name: 'Auto Retail', exact: true }).click();
  const dialog = page.getByRole('alertdialog', { name: 'Discard this draft and switch views?' });
  await expect(dialog.getByRole('button', { name: 'Keep editing' })).toBeFocused();
  await dialog.getByRole('button', { name: 'Keep editing' }).click();
  await expect(selector).toBeFocused();
  await expect(selector).toHaveText(/Sample Orders/);
  await expect(title).toHaveValue('Sample Orders draft');
  await expect(criterion).toHaveValue('Order count matches the reference.');

  await selector.click();
  await page.getByRole('option', { name: 'Auto Retail', exact: true }).click();
  await dialog.getByRole('button', { name: 'Discard and switch' }).click();
  await expect(selector).toHaveText('Auto Retail');
  await expect(target).toHaveValue('hawaii_prod.testing.vw__metrics_test');
  await expect(title).toBeEmpty();
  await expect(criterion).toBeEmpty();

  await selector.click();
  await page.getByRole('option', { name: /Sample Orders/ }).click();
  await expect(dialog).not.toBeVisible();
  await expect(target).toHaveValue('hawaii_dev.testing.vw__sample_orders_test');
});

test('keeps catalog selection available when Sample Orders has errors or no rows', async ({ page }) => {
  await page.route('**/api/analytics/metric/**', async (route) => {
    const { dimensions } = metricRequestSchema.parse(route.request().postDataJSON());
    const result = dimensions.includes('order_date')
      ? { type: 'error', message: 'Sample Orders query is unavailable' }
      : { type: 'result', data: [] };
    await route.fulfill({ contentType: 'text/event-stream', body: `data: ${JSON.stringify(result)}\n\n` });
  });
  await page.goto('/');
  await page.getByRole('combobox', { name: 'Metric view', exact: true }).click();
  await page.getByRole('option', { name: 'Sample Orders · Not Servco data', exact: true }).click();
  await expect(page.getByText('Sample Orders query is unavailable', { exact: true })).toBeVisible();
  await expect(
    page.getByText('No data returned. Try another metric view or check source access.').first()
  ).toBeVisible();
  await expect(page.getByRole('combobox', { name: 'Metric view', exact: true })).toBeEnabled();
  await expect(page.getByText('hawaii_dev.testing.vw__sample_orders_test', { exact: true })).toBeVisible();
});
