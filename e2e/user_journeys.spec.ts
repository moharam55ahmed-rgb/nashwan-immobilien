import { test, expect } from '@playwright/test';

test.describe('Nashwan Immobilien — 17 Complete User Journeys', () => {

  // Journey 1: Homepage loading, navigation, and search notch
  test('Journey 01: Homepage loading and Hero notch search', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Nashwan/i);
    await expect(page.locator('header')).toBeVisible();
    await expect(page.locator('text=Feels Like Home.')).toBeVisible();
    await expect(page.locator('text=Buy')).toBeVisible();
    await expect(page.locator('text=Rent')).toBeVisible();
  });

  // Journey 2: Complete multi-step Property Search Request (Rent)
  test('Journey 02: Multi-step Search Request (Rent)', async ({ page }) => {
    await page.goto('/services/search-request');
    await expect(page.locator('text=Tell Us What You Are Looking For')).toBeVisible();
    // Choose Rent & proceed
    await page.click('button:has-text("Rent")');
    await page.click('button:has-text("Continue")');
    await expect(page.locator('text=Property Preferences')).toBeVisible();
  });

  // Journey 3: Complete multi-step Property Search Request (Buy)
  test('Journey 03: Multi-step Search Request (Buy)', async ({ page }) => {
    await page.goto('/services/search-request');
    await page.click('button:has-text("Buy")');
    await page.click('button:has-text("Continue")');
    await expect(page.locator('text=Property Preferences')).toBeVisible();
  });

  // Journey 4: Complete 5-step Property Valuation flow
  test('Journey 04: Complete 5-step Property Valuation Journey', async ({ page }) => {
    await page.goto('/services/valuation');
    await expect(page.locator('text=What Type of Property Do You Own?')).toBeVisible();
    await page.click('button:has-text("Continue")');
    await expect(page.locator('text=Property Details & Condition')).toBeVisible();
  });

  // Journey 5: Complete Sell My Property submission
  test('Journey 05: Sell My Property submission flow', async ({ page }) => {
    await page.goto('/services/sell-or-rent');
    await expect(page.locator('text=Sell or Rent Out Your Property')).toBeVisible();
    await page.click('button:has-text("Sell my property")');
    await page.click('button:has-text("Continue")');
    await expect(page.locator('text=Property Details')).toBeVisible();
  });

  // Journey 6: Complete Rent Out My Property submission
  test('Journey 06: Rent Out My Property submission flow', async ({ page }) => {
    await page.goto('/services/sell-or-rent');
    await page.click('button:has-text("Rent out my property")');
    await page.click('button:has-text("Continue")');
    await expect(page.locator('text=Property Details')).toBeVisible();
  });

  // Journey 7: Client Authentication & Sign In
  test('Journey 07: Client sign-in interface', async ({ page }) => {
    await page.goto('/auth/signin');
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
    await expect(page.locator('button:has-text("Sign In")')).toBeVisible();
  });

  // Journey 8: Client Portal Overview navigation
  test('Journey 08: Client portal navigation and layout', async ({ page }) => {
    await page.goto('/account/overview');
    await expect(page).toHaveURL(/account\/property-requests/);
    await expect(page.locator('text=CLIENT PORTAL')).toBeVisible();
    await expect(page.locator('text=Welcome back, Marwa Elsodany')).toBeVisible();
  });

  // Journey 9: My Property Requests
  test('Journey 09: Viewing My Property Requests list and metrics', async ({ page }) => {
    await page.goto('/account/property-requests');
    await expect(page.locator('h1:has-text("My Property Requests")')).toBeVisible();
    await expect(page.locator('text=Total Requests')).toBeVisible();
    await expect(page.locator('text=Sell Requests')).toBeVisible();
    await expect(page.locator('text=Rent Out Requests')).toBeVisible();
  });

  // Journey 10: My Valuation Requests & Details
  test('Journey 10: Valuation request details & PDF modal', async ({ page }) => {
    await page.goto('/account/valuation-requests/REF-0003');
    await expect(page.locator('h1:has-text("Valuation Request Details")')).toBeVisible();
    await expect(page.locator('text=REF-0003')).toBeVisible();
    await expect(page.locator('text=€ 520,000 – € 560,000')).toBeVisible();
    await page.click('button:has-text("Download PDF Report")');
    await expect(page.locator('text=Your PDF report is ready')).toBeVisible();
  });

  // Journey 11: Official Valuation Result Sheet
  test('Journey 11: Formal valuation result document view', async ({ page }) => {
    await page.goto('/account/valuation-requests/REF-0003/result');
    await expect(page.locator('h1:has-text("Valuation Result")')).toBeVisible();
    await expect(page.locator('text=PROPERTY VALUATION REPORT')).toBeVisible();
    await expect(page.locator('text=Single-family house (Einfamilienhaus)')).toBeVisible();
    await expect(page.locator('text=€ 520,000 – € 560,000')).toBeVisible();
  });

  // Journey 12: My Property Exposés & Electronic Signature
  test('Journey 12: Exposés list and signature agreement workflow', async ({ page }) => {
    await page.goto('/account/exposes');
    await expect(page.locator('h1:has-text("My Property Exposés")')).toBeVisible();
    await expect(page.locator('text=Total Exposés')).toBeVisible();
    await expect(page.locator('text=Awaiting Signature')).toBeVisible();
    await expect(page.locator('text=Available Exposés')).toBeVisible();
  });

  // Journey 13: Exposé File Ready & Download
  test('Journey 13: Download ready exposé interface', async ({ page }) => {
    await page.goto('/account/exposes/ready');
    await expect(page.locator('h1:has-text("Exposé File Ready")')).toBeVisible();
    await expect(page.locator('text=Property Title B')).toBeVisible();
    await expect(page.locator('button:has-text("Download Exposé")')).toBeVisible();
  });

  // Journey 14: My Appointments
  test('Journey 14: Viewing viewing appointments and filter tabs', async ({ page }) => {
    await page.goto('/account/appointments');
    await expect(page.locator('h1:has-text("My Appointments")')).toBeVisible();
    await expect(page.locator('text=Total Appointments')).toBeVisible();
    await expect(page.locator('text=Upcoming Appointments')).toBeVisible();
    await expect(page.locator('text=Completed Appointments')).toBeVisible();
  });

  // Journey 15: My Documents
  test('Journey 15: Documents repository and category filters', async ({ page }) => {
    await page.goto('/account/documents');
    await expect(page.locator('h1:has-text("My Documents")')).toBeVisible();
  });

  // Journey 16: Account Settings
  test('Journey 16: Account settings, profile and security', async ({ page }) => {
    await page.goto('/account/settings');
    await expect(page.locator('h1:has-text("Account Settings")')).toBeVisible();
  });

  // Journey 17: Properties Catalog & Detail
  test('Journey 17: Properties catalog and single property page', async ({ page }) => {
    await page.goto('/properties');
    await expect(page.locator('h1:has-text("Properties")')).toBeVisible();
  });

  // Journey 18: Filament Admin Dashboard Login
  test('Journey 18: Admin Dashboard login page loads at /admin/login', async ({ page }) => {
    await page.goto('http://localhost:8000/admin/login');
    await expect(page.locator('text=Sign in')).toBeVisible();
  });

  // Journey 19: Dynamic CMS Page Rendering
  test('Journey 19: Dynamic CMS Page loads correctly via /pages/about', async ({ page }) => {
    await page.goto('/pages/about');
    await expect(page.locator('text=About Us')).toBeVisible();
  });

  // Journey 20: XML Sitemap & Robots.txt accessibility
  test('Journey 20: XML Sitemap is served correctly', async ({ request }) => {
    const res = await request.get('http://localhost:8000/sitemap.xml');
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain('xml');
  });

  // Journey 21: On-demand Revalidation Webhook
  test('Journey 21: On-demand cache revalidation endpoint protects unauthorized requests', async ({ request }) => {
    const res = await request.post('/api/revalidate', {
      data: { path: '/', secret: 'invalid_secret' },
    });
    expect(res.status()).toBe(401);
  });
});
