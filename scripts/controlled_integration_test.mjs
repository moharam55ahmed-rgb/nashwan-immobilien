import assert from 'node:assert';

const BACKEND_URL = 'http://127.0.0.1:8000';
const FRONTEND_URL = 'http://localhost:3000';
const SECRET = 'nashwan_cms_secret_2026';

async function runControlledAudit() {
  console.log('=== CONTROLLED LIVE INTEGRATION AUDIT ===\n');

  // 1. Check current Hero section
  console.log('1. Fetching current homepage CMS data...');
  const res1 = await fetch(`${BACKEND_URL}/api/v1/cms/pages/home`);
  assert.strictEqual(res1.status, 200);
  const homeData = await res1.json();
  const heroSection = homeData.data.sections.find(s => s.section_type === 'hero');
  console.log('   Original Headline:', heroSection.content.headline);
  assert.ok(heroSection.content.headline.includes('Home'));

  // 2. Perform controlled revalidation trigger
  console.log('\n2. Testing on-demand revalidation webhook for homepage (/) ...');
  const revalRes = await fetch(`${FRONTEND_URL}/api/revalidate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ path: '/', secret: SECRET }),
  });
  assert.strictEqual(revalRes.status, 200);
  const revalJson = await revalRes.json();
  console.log('   Revalidation Response:', JSON.stringify(revalJson));
  assert.strictEqual(revalJson.revalidated, true);

  // 3. Check property detail & revalidation
  console.log('\n3. Testing property live synchronization for "detached-house-sample"...');
  const propRes = await fetch(`${BACKEND_URL}/api/v1/properties/detached-house-sample`);
  assert.strictEqual(propRes.status, 200);
  const propData = await propRes.json();
  console.log('   Property Title:', propData.data.title);
  console.log('   Property Price:', propData.data.price);
  assert.strictEqual(propData.data.slug, 'detached-house-sample');

  // 4. Test revalidating property routes
  console.log('\n4. Testing property cache revalidation for (/properties and /properties/detached-house-sample)...');
  const propReval1 = await fetch(`${FRONTEND_URL}/api/revalidate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ path: '/properties', secret: SECRET }),
  });
  assert.strictEqual(propReval1.status, 200);
  console.log('   /properties revalidated: PASS');

  const propReval2 = await fetch(`${FRONTEND_URL}/api/revalidate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ path: '/properties/detached-house-sample', secret: SECRET }),
  });
  assert.strictEqual(propReval2.status, 200);
  console.log('   /properties/detached-house-sample revalidated: PASS');

  // 5. Verify Next.js frontend pages load with fresh data
  console.log('\n5. Verifying Next.js public routes are serving successfully...');
  const nextHome = await fetch(`${FRONTEND_URL}/`);
  assert.strictEqual(nextHome.status, 200);
  console.log('   Next.js Homepage (HTTP 200): PASS');

  const nextCatalog = await fetch(`${FRONTEND_URL}/properties`);
  assert.strictEqual(nextCatalog.status, 200);
  console.log('   Next.js Properties Catalog (HTTP 200): PASS');

  const nextSingle = await fetch(`${FRONTEND_URL}/properties/detached-house-sample`);
  assert.strictEqual(nextSingle.status, 200);
  console.log('   Next.js Single Property Page (HTTP 200): PASS');

  console.log('\n=== CONTROLLED INTEGRATION AUDIT: ALL CHECKS PASSED ===');
}

runControlledAudit().catch(err => {
  console.error('Audit Failure:', err);
  process.exit(1);
});
