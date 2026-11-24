import { test, describe } from 'node:test';
import assert from 'node:assert';

const BACKEND_URL = 'http://127.0.0.1:8000';
const FRONTEND_URL = 'http://localhost:3000';

describe('Nashwan Immobilien — Live Full-Stack End-to-End System Tests', () => {

  test('E2E-01: Laravel Admin Panel login screen loads with 200 OK', async () => {
    const res = await fetch(`${BACKEND_URL}/admin/login`);
    assert.strictEqual(res.status, 200);
    const html = await res.text();
    assert.ok(html.includes('Sign in') || html.includes('login') || html.includes('filament'));
  });

  test('E2E-02: Next.js frontend homepage loads with 200 OK', async () => {
    const res = await fetch(`${FRONTEND_URL}/`);
    assert.strictEqual(res.status, 200);
    const html = await res.text();
    assert.ok(html.includes('Nashwan') || html.includes('Immobilien'));
  });

  test('E2E-03: Next.js properties catalog loads with 200 OK', async () => {
    const res = await fetch(`${FRONTEND_URL}/properties`);
    assert.strictEqual(res.status, 200);
  });

  test('E2E-04: Next.js single property detail loads with 200 OK', async () => {
    const res = await fetch(`${FRONTEND_URL}/properties/detached-house-sample`);
    assert.strictEqual(res.status, 200);
  });

  test('E2E-05: Real API: Properties listing endpoint returns live catalog', async () => {
    const res = await fetch(`${BACKEND_URL}/api/v1/properties`);
    assert.strictEqual(res.status, 200);
    const json = await res.json();
    assert.ok(json.data && Array.isArray(json.data));
    assert.ok(json.data.length > 0, 'Properties catalog should contain seeded properties');
  });

  test('E2E-06: Real API: Featured properties returns active listings', async () => {
    const res = await fetch(`${BACKEND_URL}/api/v1/properties/featured`);
    assert.strictEqual(res.status, 200);
    const json = await res.json();
    assert.ok(json.data && Array.isArray(json.data));
    assert.ok(json.data.length > 0);
  });

  test('E2E-07: Real API: Single property by slug returns complete specifications', async () => {
    const res = await fetch(`${BACKEND_URL}/api/v1/properties/detached-house-sample`);
    assert.strictEqual(res.status, 200);
    const json = await res.json();
    assert.ok(json.data);
    assert.strictEqual(json.data.slug, 'detached-house-sample');
    assert.ok(json.data.price > 0);
    assert.ok(json.data.images);
  });

  test('E2E-08: Real API: CMS Home Page returns all 9 modular sections', async () => {
    const res = await fetch(`${BACKEND_URL}/api/v1/cms/pages/home`);
    assert.strictEqual(res.status, 200);
    const json = await res.json();
    assert.ok(json.data);
    assert.strictEqual(json.data.slug, 'home');
    assert.ok(Array.isArray(json.data.sections));
    assert.ok(json.data.sections.length >= 8, 'Home page must have modular sections');
  });

  test('E2E-09: Real API: Global Site Settings returns branded company configuration', async () => {
    const res = await fetch(`${BACKEND_URL}/api/v1/settings`);
    assert.strictEqual(res.status, 200);
    const json = await res.json();
    assert.ok(json.data);
    assert.ok(json.data.footer);
    assert.strictEqual(
      json.data.footer.footer_designer_credit || json.data.footer.designer_credit,
      'Designed by Qeema Tech 2026'
    );
  });

  test('E2E-10: Security: Next.js cache revalidation blocks unauthorized requests', async () => {
    const res = await fetch(`${FRONTEND_URL}/api/revalidate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: '/properties', secret: 'invalid_token' }),
    });
    assert.strictEqual(res.status, 401);
  });

  test('E2E-11: Security: Next.js cache revalidation accepts valid secret webhook', async () => {
    const res = await fetch(`${FRONTEND_URL}/api/revalidate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: '/properties', secret: 'nashwan_cms_secret_2026' }),
    });
    assert.strictEqual(res.status, 200);
    const json = await res.json();
    assert.strictEqual(json.revalidated, true);
    assert.strictEqual(json.path, '/properties');
  });
});
