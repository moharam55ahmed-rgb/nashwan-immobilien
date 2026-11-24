import { test, expect } from '@playwright/test';

test.describe('Nashwan Immobilien — Admin Dashboard & CMS E2E Suite', () => {

  test('Admin Journey 01: Secure Login, Topbar Identity, and Client Portal Theming', async ({ page }) => {
    await page.goto('http://localhost:8000/admin/login');
    await expect(page).toHaveTitle(/Nashwan/i);

    // Fill credentials
    await page.fill('input[type="email"]', 'admin@nashwan-immobilien.de');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');

    // Verify redirected to dashboard
    await expect(page).toHaveURL(/.*\/admin/);

    // Verify Topbar Identity elements
    await expect(page.locator('text=ADMIN PORTAL')).toBeVisible();
    await expect(page.locator('text=Welcome back, Admin Staff')).toBeVisible();

    // Verify White Sidebar with Client Portal Styled Navigation Groups
    await expect(page.locator('text=OVERVIEW')).toBeVisible();
    await expect(page.locator('text=CONTENT MANAGEMENT')).toBeVisible();
    await expect(page.locator('text=REAL ESTATE')).toBeVisible();
    await expect(page.locator('text=CLIENT REQUESTS')).toBeVisible();
    await expect(page.locator('text=ADMINISTRATION')).toBeVisible();

    // Verify Assistance card in sidebar
    await expect(page.locator('text=Need assistance?')).toBeVisible();
    await expect(page.locator('text=+49 176 63262176')).toBeVisible();
  });

  test('Admin Journey 02: Dashboard KPIs, Quick Actions, and Activity Feed', async ({ page }) => {
    await page.goto('http://localhost:8000/admin/login');
    await page.fill('input[type="email"]', 'admin@nashwan-immobilien.de');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/.*\/admin/);

    // Verify Real Database KPI Cards
    await expect(page.locator('text=Total Properties')).toBeVisible();
    await expect(page.locator('text=Published Properties')).toBeVisible();
    await expect(page.locator('text=Registered Clients')).toBeVisible();
    await expect(page.locator('text=Pending Valuations')).toBeVisible();
    await expect(page.locator('text=Upcoming Appointments')).toBeVisible();

    // Verify Quick Operations Widget
    await expect(page.locator('text=Quick Operations')).toBeVisible();
    await expect(page.locator('text=Add Property')).toBeVisible();
    await expect(page.locator('text=Review Valuations')).toBeVisible();
    await expect(page.locator('text=Edit Pages')).toBeVisible();
    await expect(page.locator('text=View Analytics')).toBeVisible();

    // Verify Live Activity Feed Widget
    await expect(page.locator('text=Live Client Activity Feed')).toBeVisible();
  });

  test('Admin Journey 03: CMS Pages Catalog and Visual Sections List', async ({ page }) => {
    await page.goto('http://localhost:8000/admin/login');
    await page.fill('input[type="email"]', 'admin@nashwan-immobilien.de');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');

    // Navigate to Pages
    await page.goto('http://localhost:8000/admin/pages');
    await expect(page.locator('text=Home — Nashwan & Partner Immobilien')).toBeVisible();
    await expect(page.locator('text=About Us — Nashwan & Partner Immobilien')).toBeVisible();
    await expect(page.locator('text=Contact Us — Nashwan & Partner Immobilien')).toBeVisible();
  });

  test('Admin Journey 04: Real Estate Properties Inventory', async ({ page }) => {
    await page.goto('http://localhost:8000/admin/login');
    await page.fill('input[type="email"]', 'admin@nashwan-immobilien.de');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');

    // Navigate to Properties
    await page.goto('http://localhost:8000/admin/properties');
    await expect(page.locator('text=Detached House (Sample)')).toBeVisible();
  });

  test('Admin Journey 05: Dedicated Business Intelligence & Analytics Page', async ({ page }) => {
    await page.goto('http://localhost:8000/admin/login');
    await page.fill('input[type="email"]', 'admin@nashwan-immobilien.de');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');

    // Navigate to Analytics
    await page.goto('http://localhost:8000/admin/analytics');
    await expect(page.locator('text=Regional Brokerage Performance Dashboard')).toBeVisible();
    await expect(page.locator('text=GDPR Compliant · 100% First-Party Data')).toBeVisible();
    await expect(page.locator('text=Active Inventory')).toBeVisible();
    await expect(page.locator('text=Valuation Inquiries')).toBeVisible();
    await expect(page.locator('text=Viewing Conversion')).toBeVisible();
    await expect(page.locator('text=Exposé Engagement')).toBeVisible();
  });
});
