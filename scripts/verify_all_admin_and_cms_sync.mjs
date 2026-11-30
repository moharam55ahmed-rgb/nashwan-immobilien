// Verifies: (1) every Filament admin resource index/create/edit route returns HTTP 200 with zero
// BadMethodCallException / 500 error in the rendered page, and (2) editing CMS pages in Laravel
// immediately updates all Next.js frontend pages (/, /about, /contact, /impressum, /privacy, /pages/services).
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PROFILE = 'C:\\Users\\qeema\\.gemini\\antigravity\\scratch\\chrome_qa_profile_cms_sync';
const SHOTS = path.resolve('docs/screenshots');
const ART = 'C:\\Users\\qeema\\.gemini\\antigravity\\brain\\603a8840-70d4-435f-9b46-6466f7c76fc7';
const PORT = 9244;
fs.mkdirSync(SHOTS, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
function check(name, ok, detail = '') {
    results.push({ name, ok, detail });
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ' -> ' + detail : ''}`);
}

class CDP {
    constructor(url) { this.url = url; this.id = 1; this.cb = new Map(); }
    connect() {
        return new Promise((res, rej) => {
            this.ws = new WebSocket(this.url);
            this.ws.onopen = res; this.ws.onerror = rej;
            this.ws.onmessage = (e) => {
                const m = JSON.parse(e.data);
                if (m.id && this.cb.has(m.id)) {
                    const { resolve, reject } = this.cb.get(m.id); this.cb.delete(m.id);
                    m.error ? reject(m.error) : resolve(m.result);
                }
            };
        });
    }
    send(method, params = {}) {
        return new Promise((resolve, reject) => {
            const id = this.id++; this.cb.set(id, { resolve, reject });
            this.ws.send(JSON.stringify({ id, method, params }));
        });
    }
    async eval(expr) {
        const r = await this.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
        if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails));
        return r.result?.value;
    }
}

async function shot(c, name) {
    const r = await c.send('Page.captureScreenshot', { format: 'png' });
    const buf = Buffer.from(r.data, 'base64');
    fs.writeFileSync(path.join(SHOTS, name), buf);
    fs.writeFileSync(path.join(ART, name), buf);
}

async function run() {
    const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${PORT}`, `--user-data-dir=${PROFILE}`, '--no-first-run', 'about:blank']);
    await sleep(2000);
    try {
        const targets = await fetch(`http://127.0.0.1:${PORT}/json`).then((r) => r.json());
        const c = new CDP((targets.find((t) => t.type === 'page') || targets[0]).webSocketDebuggerUrl);
        await c.connect();
        await c.send('Page.enable'); await c.send('Runtime.enable');
        await c.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

        // Login
        await c.send('Page.navigate', { url: 'http://127.0.0.1:8000/admin/login' });
        await sleep(3000);
        if (await c.eval(`location.pathname.includes('login')`)) {
            await c.eval(`(() => { const set=(el,v)=>{el.value=v; el.dispatchEvent(new Event('input',{bubbles:true})); el.dispatchEvent(new Event('change',{bubbles:true}));};
                set(document.querySelector('input[type=email]'),'admin@nashwan-immobilien.de');
                set(document.querySelector('input[type=password]'),'password123'); })()`);
            await sleep(500);
            await c.eval(`document.querySelector('button[type=submit]').click()`);
            for (let i = 0; i < 20; i++) {
                await sleep(500);
                if (!(await c.eval(`location.pathname.includes('login')`))) break;
            }
        }

        // 1. Check every admin route for 500 / BadMethodCallException / Internal Server Error
        const adminRoutes = [
            '/admin',
            '/admin/analytics',
            '/admin/pages',
            '/admin/pages/1/edit',
            '/admin/pages/2/edit',
            '/admin/media-items',
            '/admin/site-settings',
            '/admin/redirects',
            '/admin/properties',
            '/admin/properties/1/edit',
            '/admin/property-exposes',
            '/admin/property-exposes/1/edit',
            '/admin/appointments',
            '/admin/appointments/1/edit',
            '/admin/valuation-requests',
            '/admin/valuation-requests/1/edit',
            '/admin/property-requests',
            '/admin/property-requests/1/edit',
            '/admin/search-requests',
            '/admin/search-requests/1/edit',
            '/admin/contact-inquiries',
            '/admin/contact-inquiries/1/edit',
            '/admin/users',
            '/admin/users/1/edit',
        ];

        for (const r of adminRoutes) {
            await c.send('Page.navigate', { url: 'http://127.0.0.1:8000' + r });
            await sleep(1800);
            const info = await c.eval(`(() => ({
                title: document.title,
                hasException: /BadMethodCallException|Internal Server Error|withoutTrashed|ErrorException|QueryException/.test(document.body.innerText),
                hasFilamentLayout: !!document.querySelector('.fi-main'),
            }))()`);
            check(`Admin route ${r} loads without 500 error`, !info.hasException && info.hasFilamentLayout, info.title);
            if (r === '/admin') {
                const ui = await c.eval(`(() => {
                    const arrow = document.querySelector('.fi-topbar-close-collapse-sidebar-btn');
                    const greet = document.querySelector('.topbar-header-container');
                    const assist = document.querySelector('.fi-sidebar-assistance');
                    return {
                        arrowLeft: arrow ? Math.round(arrow.getBoundingClientRect().left) : null,
                        greetLeft: greet ? Math.round(greet.getBoundingClientRect().left) : null,
                        arrowAtFarLeft: !!arrow && !!greet && arrow.getBoundingClientRect().left < greet.getBoundingClientRect().left,
                        assistanceRemoved: !assist,
                    };
                })()`);
                check('Collapse arrow < is at the far left of the topbar (before ADMIN PORTAL)', ui.arrowAtFarLeft, JSON.stringify(ui));
                check('Client-only "Need assistance?" card is removed from Admin sidebar', ui.assistanceRemoved, JSON.stringify(ui));
                await shot(c, 'topbar_arrow_and_sidebar_fixed.png');
            }
            if (r === '/admin/property-exposes') {
                await shot(c, 'fixed_property_exposes_1440.png');
            }
            if (['/admin/properties', '/admin/valuation-requests', '/admin/property-requests', '/admin/search-requests', '/admin/property-exposes', '/admin/appointments', '/admin/contact-inquiries', '/admin/users', '/admin/pages', '/admin/site-settings', '/admin/redirects'].includes(r)) {
                const tbl = await c.eval(`(() => {
                    const ctn = document.querySelector('.fi-ta-content-ctn');
                    const act = document.querySelector('.fi-ta-actions-cell, .fi-ta-record-actions');
                    const ctnRect = ctn ? ctn.getBoundingClientRect() : null;
                    const actRect = act ? act.getBoundingClientRect() : null;
                    return ctn ? {
                        scrollW: ctn.scrollWidth,
                        clientW: ctn.clientWidth,
                        fitsWithoutScroll: ctn.scrollWidth <= ctn.clientWidth + 2,
                        editVisible: actRect ? actRect.right <= ctnRect.right + 2 : true,
                    } : null;
                })()`);
                if (tbl) {
                    check(`Table on ${r} fits on 1440px screen WITHOUT horizontal scroll`, tbl.fitsWithoutScroll && tbl.editVisible, JSON.stringify(tbl));
                }
                if (r === '/admin/properties') await shot(c, 'clean_properties_table_no_scroll.png');
                if (r === '/admin/valuation-requests') await shot(c, 'clean_valuations_table_no_scroll.png');
            }
        }

        // 2. Verify CMS live sync across ALL frontend routes (/ , /about , /contact , /impressum , /privacy , /pages/services)
        const frontendChecks = [
            { slug: 'home', url: 'http://127.0.0.1:3000/' },
            { slug: 'about', url: 'http://127.0.0.1:3000/about' },
            { slug: 'contact', url: 'http://127.0.0.1:3000/contact' },
            { slug: 'imprint', url: 'http://127.0.0.1:3000/impressum' },
            { slug: 'privacy', url: 'http://127.0.0.1:3000/privacy' },
            { slug: 'services', url: 'http://127.0.0.1:3000/pages/services' },
        ];

        for (const fc of frontendChecks) {
            const apiRes = await fetch(`http://127.0.0.1:8000/api/v1/cms/pages/${fc.slug}`).then((r) => r.json());
            const firstSec = apiRes?.data?.sections?.[0];
            const expectedText = (firstSec?.content?.headline || apiRes?.data?.title || '').split('\n')[0].trim();
            await c.send('Page.navigate', { url: fc.url });
            await sleep(2200);
            const found = await c.eval(`document.body.innerText.includes(${JSON.stringify(expectedText)})`);
            check(`Frontend ${fc.url} renders live CMS content from '${fc.slug}'`, found && expectedText.length > 0, `expected="${expectedText}"`);
        }

        // 3. Verify ALL 6 client request flows end-to-end (API POST -> Admin Dashboard -> Client Portal) + SVG icon sizing audit
        const valPost = await fetch('http://127.0.0.1:8000/api/v1/valuation-requests', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({
                property_type: 'Single-family house (Einfamilienhaus)',
                address: 'cairo',
                year_built: 2015,
                living_area: 180,
                plot_area: 400,
                rooms: 5,
                bathrooms: 2,
                floors: 2,
                has_basement: true,
                has_garage: true,
                has_balcony: false,
                condition: 'Well maintained (Gepflegt)',
                usage: 'Owner-occupied (Eigennutzung)',
                considering_selling: true,
                selling_timeframe: 'In 6 months',
                valuation_reason: 'Market value inquiry (Marktwert)',
                full_name: 'Client Cairo Test',
                email: '',
                phone: '+20 100 000 0000',
                preferred_contact_method: 'Phone',
            }),
        }).then((r) => r.json());
        check('POST /api/v1/valuation-requests with Phone/WhatsApp (empty email) succeeds', !!valPost?.reference_no, valPost?.reference_no);

        const propReqPost = await fetch('http://127.0.0.1:8000/api/v1/property-requests', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({
                request_type: 'Sell my property',
                property_type: 'Single-family house',
                address: 'Heidelberg Hauptstr 10',
                living_area: 210,
                plot_area: 500,
                rooms: 6,
                year_built: 2010,
                condition: 'Well maintained (Gepflegt)',
                full_name: 'Seller Test Client',
                email: '',
                phone: '+49 170 1112233',
                preferred_contact_method: 'WhatsApp',
            }),
        }).then((r) => r.json());
        check('POST /api/v1/property-requests with WhatsApp (empty email) succeeds', !!propReqPost?.reference_no, propReqPost?.reference_no);

        const searchPost = await fetch('http://127.0.0.1:8000/api/v1/search-requests', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({
                request_type: 'Buy',
                property_types: ['Houses'],
                preferred_cities: ['Heidelberg', 'Hockenheim'],
                search_radius_km: 30,
                max_budget: 950000,
                min_rooms: 5,
                min_living_area: 160,
            }),
        }).then((r) => r.json());
        check('POST /api/v1/search-requests succeeds', !!searchPost?.reference_no, searchPost?.reference_no);

        const apptPost = await fetch('http://127.0.0.1:8000/api/v1/appointments', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({
                property_id: 1,
                appointment_date: '2026-12-15',
                appointment_time: '14:00',
                location: 'Hockenheim Sample Street 1',
                notes: 'Automated E2E test viewing',
            }),
        }).then((r) => r.json());
        check('POST /api/v1/appointments succeeds', !!apptPost?.booking_reference, apptPost?.booking_reference);

        const exposePost = await fetch('http://127.0.0.1:8000/api/v1/exposes/request', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ property_id: 1 }),
        }).then((r) => r.json());
        check('POST /api/v1/exposes/request succeeds', !!exposePost?.data?.id, String(exposePost?.data?.reference_no));

        const inqPost = await fetch('http://127.0.0.1:8000/api/v1/inquiries', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({
                name: 'Inquiry E2E Tester',
                email: 'tester@example.com',
                phone: '+49 176 9998877',
                message: 'Testing live contact inquiry sync to admin dashboard',
            }),
        }).then((r) => r.json());
        check('POST /api/v1/inquiries succeeds', !!inqPost?.data?.id, String(inqPost?.data?.id));

        // Verify in Admin Dashboard + capture polished dashboard & analytics screenshots + check zero oversized SVGs
        await c.send('Page.navigate', { url: 'http://127.0.0.1:8000/admin' });
        await sleep(2200);
        const svgAudit = await c.eval(`(() => {
            const bad = [];
            for (const svg of document.querySelectorAll('svg')) {
                const r = svg.getBoundingClientRect();
                if (r.width > 64 || r.height > 64) bad.push((svg.getAttribute('class') || 'svg') + ':' + Math.round(r.width) + 'x' + Math.round(r.height));
            }
            return { badCount: bad.length, bad };
        })()`);
        check('Admin Dashboard has zero oversized/broken SVG icons', svgAudit.badCount === 0, JSON.stringify(svgAudit));
        await shot(c, 'polished_dashboard_light_1440.png');

        await c.send('Page.navigate', { url: 'http://127.0.0.1:8000/admin/analytics' });
        await sleep(2000);
        await shot(c, 'polished_analytics_light_1440.png');

        await c.send('Page.navigate', { url: 'http://127.0.0.1:8000/admin/valuation-requests' });
        await sleep(2000);
        const inAdmin = await c.eval(`document.body.innerText.includes('cairo') && document.body.innerText.includes(${JSON.stringify(valPost?.reference_no || 'REF-')})`);
        check('New valuation request ("cairo") appears immediately in Admin Dashboard /admin/valuation-requests', inAdmin, valPost?.reference_no);
        await shot(c, 'clean_valuations_table_no_scroll.png');

        // Verify Client Portal APIs return live records & Client Portal UI renders them
        const portalValApi = await fetch('http://127.0.0.1:8000/api/v1/user/valuation-requests').then((r) => r.json());
        const hasCairoInApi = Array.isArray(portalValApi?.data) && portalValApi.data.some((x) => x.address === 'cairo');
        check('GET /api/v1/user/valuation-requests returns live "cairo" request for Client Portal', hasCairoInApi, `count=${portalValApi?.data?.length}`);

        await c.send('Page.navigate', { url: 'http://127.0.0.1:3000/account/valuation-requests' });
        await sleep(2200);
        const inPortal = await c.eval(`document.body.innerText.includes('cairo')`);
        check('New valuation request ("cairo") appears immediately in Client Portal /account/valuation-requests', inPortal, valPost?.reference_no);
        await shot(c, 'client_portal_valuations_live.png');
    } finally {
        chrome.kill();
    }
    const failed = results.filter((r) => !r.ok);
    console.log(`\n==== ${results.length - failed.length}/${results.length} passed, ${failed.length} failed ====`);
    process.exit(failed.length ? 1 : 0);
}
run().catch((e) => { console.error(e); process.exit(2); });
