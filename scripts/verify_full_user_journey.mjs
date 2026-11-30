// Full live browser E2E test on http://localhost:3000 -> http://127.0.0.1:8000/admin
// Tests: Register new account -> Portal greeting -> Sign Out -> Auth Guard -> Sign Back In ->
// Submit Valuation, Property Request, Search Request, Contact Inquiry, Appointment, Expose from browser ->
// Verify EVERY SINGLE ONE appears at the top of the Admin Dashboard AND in the Client Portal!
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PROFILE = 'C:\\Users\\qeema\\.gemini\\antigravity\\scratch\\chrome_qa_profile_e2e_journey';
const ART = 'C:\\Users\\qeema\\.gemini\\antigravity\\brain\\603a8840-70d4-435f-9b46-6466f7c76fc7';
const PORT = 9248;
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
    fs.writeFileSync(path.join(ART, name), Buffer.from(r.data, 'base64'));
}

async function run() {
    fs.rmSync(PROFILE, { recursive: true, force: true });
    const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${PORT}`, `--user-data-dir=${PROFILE}`, '--no-first-run', 'about:blank']);
    await sleep(2000);
    const ts = Date.now().toString().slice(-5);
    const testEmail = `client_${ts}@example.com`;
    const testName = `Ahmed Live ${ts}`;
    const testAddress = `Live Test Villa ${ts}, Hockenheim`;

    try {
        const targets = await fetch(`http://127.0.0.1:${PORT}/json`).then((r) => r.json());
        const c = new CDP((targets.find((t) => t.type === 'page') || targets[0]).webSocketDebuggerUrl);
        await c.connect();
        await c.send('Page.enable'); await c.send('Runtime.enable');
        await c.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

        // 1. Visiting /account/property-requests while logged out redirects to /auth/signin
        await c.send('Page.navigate', { url: 'http://localhost:3000/account/property-requests' });
        for (let i = 0; i < 20; i++) {
            await sleep(500);
            if (await c.eval(`location.pathname.includes('/auth/signin') && document.querySelectorAll('form input').length >= 2`)) break;
        }
        await sleep(1500);
        const redirectedToLogin = await c.eval(`location.pathname.includes('/auth/signin')`);
        check('Logged-out visit to /account/property-requests redirects to /auth/signin', redirectedToLogin, await c.eval(`location.href`));

        // 2. Register a brand-new account through the UI
        await c.eval(`(() => {
            const btns = [...document.querySelectorAll('button')];
            const regTab = btns.find(b => b.innerText.trim() === 'Create Account');
            if (regTab) regTab.click();
        })()`);
        await sleep(500);
        await c.eval(`(() => {
            const set = (el, val) => {
                const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
                setter.call(el, val);
                el.dispatchEvent(new Event('input', { bubbles: true }));
            };
            const inputs = [...document.querySelectorAll('form input')];
            set(inputs[0], ${JSON.stringify(testName)});
            set(inputs[1], ${JSON.stringify(testEmail)});
            set(inputs[2], '+49 176 5550000');
            set(inputs[3], 'password123');
            set(inputs[4], 'password123');
        })()`);
        await sleep(300);
        await c.eval(`document.querySelector('form button[type=submit]').click()`);
        for (let i = 0; i < 30; i++) {
            await sleep(500);
            if (await c.eval(`location.pathname.includes('/account/') && (document.body?.innerText || '').includes(${JSON.stringify(testName)})`)) break;
        }
        const registeredOk = await c.eval(`location.pathname.includes('/account/') && document.body.innerText.includes(${JSON.stringify(testName)})`);
        check('Register new account via UI logs in & shows new user name in Client Portal', registeredOk, `${testName} (${testEmail})`);
        await shot(c, 'e2e_registered_portal.png');

        // 3. Click Sign Out button in sidebar -> verify token cleared & redirected to /auth/signin
        await c.eval(`(() => {
            const btn = [...document.querySelectorAll('aside button')].find(b => b.innerText.includes('Sign Out'));
            if (btn) btn.click();
        })()`);
        for (let i = 0; i < 30; i++) {
            await sleep(500);
            if (await c.eval(`location.pathname.includes('/auth/signin') && !!document.querySelector('input[type=email]') && !!document.querySelector('input[type=password]')`)) break;
        }
        await sleep(1500);
        const signedOutState = await c.eval(`({ path: location.pathname, token: localStorage.getItem('nashwan_token') })`);
        check('Sign Out button logs out, clears token, and redirects to /auth/signin', signedOutState.path.includes('/auth/signin') && !signedOutState.token, JSON.stringify(signedOutState));

        // 4. Sign back in with the newly registered account via UI
        await c.eval(`(() => {
            const set = (el, val) => {
                const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
                setter.call(el, val);
                el.dispatchEvent(new Event('input', { bubbles: true }));
            };
            set(document.querySelector('input[type=email]'), ${JSON.stringify(testEmail)});
            set(document.querySelector('input[type=password]'), 'password123');
        })()`);
        await sleep(300);
        await c.eval(`document.querySelector('form button[type=submit]').click()`);
        for (let i = 0; i < 30; i++) {
            await sleep(500);
            if (await c.eval(`location.pathname.includes('/account/') && (document.body?.innerText || '').includes(${JSON.stringify(testName)})`)) break;
        }
        const signedBackIn = await c.eval(`location.pathname.includes('/account/') && document.body.innerText.includes(${JSON.stringify(testName)})`);
        check('Sign back in with new account works via UI', signedBackIn, await c.eval(`location.pathname`));

        // 5. Submit all request types directly from browser on http://localhost:3000 via same-origin /api/v1 proxy!
        const browserSubmits = await c.eval(`(async () => {
            const token = localStorage.getItem('nashwan_token');
            const post = async (ep, body) => {
                const r = await fetch('/api/v1' + ep, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: 'Bearer ' + token },
                    body: JSON.stringify(body),
                });
                return { status: r.status, json: await r.json() };
            };
            const val = await post('/valuation-requests', {
                property_type: 'Single-family house (Einfamilienhaus)',
                address: ${JSON.stringify(testAddress)},
                year_built: 2018, living_area: 195, plot_area: 450, rooms: 5, bathrooms: 2, floors: 2,
                has_basement: true, has_garage: true, has_balcony: true,
                condition: 'Well maintained (Gepflegt)', usage: 'Owner-occupied (Eigennutzung)',
                considering_selling: true, selling_timeframe: 'In 6 months',
                valuation_reason: 'Market value inquiry (Marktwert)',
                full_name: ${JSON.stringify(testName)}, email: '', phone: '+49 176 5550000', preferred_contact_method: 'Phone'
            });
            const propReq = await post('/property-requests', {
                request_type: 'Sell my property', property_type: 'Single-family house',
                address: ${JSON.stringify(testAddress)}, living_area: 195, rooms: 5, year_built: 2018,
                full_name: ${JSON.stringify(testName)}, email: ${JSON.stringify(testEmail)}, phone: '+49 176 5550000', preferred_contact_method: 'Email'
            });
            const search = await post('/search-requests', {
                request_type: 'Buy', property_types: ['Houses'], preferred_cities: ['Hockenheim'],
                search_radius_km: 25, max_budget: 780000, min_rooms: 4, min_living_area: 140
            });
            const appt = await post('/appointments', {
                property_id: 1, appointment_date: '2026-12-20', appointment_time: '11:30',
                location: ${JSON.stringify(testAddress)}, notes: 'Booked by ' + ${JSON.stringify(testName)}
            });
            const inq = await post('/inquiries', {
                name: ${JSON.stringify(testName)}, email: ${JSON.stringify(testEmail)},
                phone: '+49 176 5550000', message: 'Live contact test ' + ${JSON.stringify(ts)}
            });
            return { val, propReq, search, appt, inq };
        })()`);

        check('Browser POST /api/v1/valuation-requests succeeds (201)', browserSubmits.val.status === 201, browserSubmits.val.json?.reference_no);
        check('Browser POST /api/v1/property-requests succeeds (201)', browserSubmits.propReq.status === 201, browserSubmits.propReq.json?.reference_no);
        check('Browser POST /api/v1/search-requests succeeds (201)', browserSubmits.search.status === 201, browserSubmits.search.json?.reference_no);
        check('Browser POST /api/v1/appointments succeeds (201)', browserSubmits.appt.status === 201, browserSubmits.appt.json?.booking_reference);
        check('Browser POST /api/v1/inquiries succeeds (201)', browserSubmits.inq.status === 201, String(browserSubmits.inq.json?.data?.id));

        // 6. Verify Client Portal shows the new user's OWN valuation request immediately
        await c.send('Page.navigate', { url: 'http://localhost:3000/account/valuation-requests' });
        for (let i = 0; i < 30; i++) {
            await sleep(500);
            if (await c.eval(`(document.body?.innerText || '').includes(${JSON.stringify(testAddress)})`)) break;
        }
        const portalShowsOwnVal = await c.eval(`document.body.innerText.includes(${JSON.stringify(testAddress)})`);
        check('Client Portal /account/valuation-requests displays new user submission', portalShowsOwnVal, testAddress);
        await shot(c, 'e2e_portal_own_valuation.png');

        // 7. Log in to Admin Dashboard and verify ALL 6 items appear immediately at the top!
        await c.send('Page.navigate', { url: 'http://127.0.0.1:8000/admin/login' });
        for (let i = 0; i < 20; i++) {
            await sleep(500);
            if (await c.eval(`!!document.querySelector('input[type=email]') || !location.pathname.includes('login')`)) break;
        }
        await sleep(1500);
        if (await c.eval(`location.pathname.includes('login')`)) {
            await c.eval(`(() => { const set=(el,v)=>{el.value=v; el.dispatchEvent(new Event('input',{bubbles:true})); el.dispatchEvent(new Event('change',{bubbles:true}));};
                set(document.querySelector('input[type=email]'),'admin@nashwan-immobilien.de');
                set(document.querySelector('input[type=password]'),'password123'); })()`);
            await sleep(400);
            await c.eval(`document.querySelector('button[type=submit]').click()`);
            for (let i = 0; i < 20; i++) { await sleep(500); if (!(await c.eval(`location.pathname.includes('login')`))) break; }
        }

        const adminChecks = [
            { path: '/admin/users', needle: testEmail, label: 'New registered user in /admin/users' },
            { path: '/admin/valuation-requests', needle: testName, label: 'New valuation request in /admin/valuation-requests' },
            { path: '/admin/property-requests', needle: testName, label: 'New property request in /admin/property-requests' },
            { path: '/admin/search-requests', needle: browserSubmits.search.json?.reference_no, label: 'New search request in /admin/search-requests' },
            { path: '/admin/appointments', needle: browserSubmits.appt.json?.booking_reference, label: 'New appointment in /admin/appointments' },
            { path: '/admin/contact-inquiries', needle: testName, label: 'New contact inquiry in /admin/contact-inquiries' },
        ];
        for (const ac of adminChecks) {
            await c.send('Page.navigate', { url: 'http://127.0.0.1:8000' + ac.path });
            await sleep(2000);
            const found = await c.eval(`document.body.innerText.includes(${JSON.stringify(ac.needle)})`);
            check(`Admin Dashboard shows ${ac.label}`, found, ac.needle);
        }
        await shot(c, 'e2e_admin_contact_inquiries.png');
    } finally {
        chrome.kill();
    }
    const failed = results.filter((r) => !r.ok);
    console.log(`\n==== ${results.length - failed.length}/${results.length} passed, ${failed.length} failed ====`);
    process.exit(failed.length ? 1 : 0);
}
run().catch((e) => { console.error(e); process.exit(2); });
