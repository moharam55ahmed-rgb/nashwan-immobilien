// Real-browser acceptance test for the Filament admin: grid geometry, dark mode via real clicks,
// theme persistence, and horizontal-overflow checks. Exits non-zero on any failed assertion.
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PROFILE = 'C:\\Users\\qeema\\.gemini\\antigravity\\scratch\\chrome_qa_profile_grid';
const SHOTS = path.resolve('docs/screenshots');
const ART = 'C:\\Users\\qeema\\.gemini\\antigravity\\brain\\603a8840-70d4-435f-9b46-6466f7c76fc7';
const BASE = 'http://127.0.0.1:8000';
const PORT = 9241;
fs.mkdirSync(SHOTS, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
function check(name, ok, detail = '') {
    results.push({ name, ok, detail });
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  -> ' + detail : ''}`);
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

async function shot(c, name, full = false) {
    let params = { format: 'png' };
    if (full) {
        const m = await c.send('Page.getLayoutMetrics');
        const h = Math.ceil(m.cssContentSize.height), w = Math.ceil(m.cssContentSize.width);
        params = { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: w, height: h, scale: 1 } };
    }
    const r = await c.send('Page.captureScreenshot', params);
    const buf = Buffer.from(r.data, 'base64');
    fs.writeFileSync(path.join(SHOTS, name), buf);
    fs.writeFileSync(path.join(ART, name), buf);
}

async function viewport(c, w, h, mobile = false) {
    await c.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile });
}
async function go(c, url, wait = 2500) {
    await c.send('Page.navigate', { url });
    await sleep(wait);
}
async function click(c, selector) {
    const p = await c.eval(`(() => { const e = document.querySelector(${JSON.stringify(selector)}); if(!e) return null; const r = e.getBoundingClientRect(); return {x: r.left + r.width/2, y: r.top + r.height/2}; })()`);
    if (!p) throw new Error('click target missing: ' + selector);
    for (const type of ['mousePressed', 'mouseReleased']) {
        await c.send('Input.dispatchMouseEvent', { type, x: p.x, y: p.y, button: 'left', clickCount: 1 });
    }
}

// Collect computed background colours of the major surfaces.
const surfaces = `(() => {
    const bg = (sel) => { const e = document.querySelector(sel); return e ? getComputedStyle(e).backgroundColor : null; };
    return {
        html: document.documentElement.classList.contains('dark') ? 'dark' : 'light',
        stored: localStorage.getItem('filament:theme:mode'),
        body: bg('body'),
        sidebar: bg('.fi-sidebar'),
        topbar: bg('.fi-topbar'),
        statCard: bg('.fi-wi-stats-overview-stat'),
        quickActions: bg('.quick-actions-card'),
        section: bg('.fi-section:not(.fi-section-not-contained)'),
        tableCtn: bg('.fi-ta-ctn'),
        tableHead: bg('.fi-ta-header-cell'),
        input: bg('.fi-input-wrp'),
        toggleIcon: document.querySelector('#theme-toggle-sun') && getComputedStyle(document.querySelector('#theme-toggle-sun')).display !== 'none' ? 'sun' : 'moon',
    };
})()`;

const geometry = `(() => {
    const R = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height }; };
    const content = document.querySelector('.fi-page-content');
    const cards = [...document.querySelectorAll('.fi-wi-stats-overview-stat')].map(R);
    const rows = {};
    cards.forEach((c) => { const k = Math.round(c.t); (rows[k] = rows[k] || []).push(c); });
    const rowList = Object.keys(rows).map(Number).sort((a, b) => a - b).map((k) => rows[k]);
    const charts = [...document.querySelectorAll('.fi-wi-chart')].map(R);
    const quick = document.querySelector('.quick-actions-card');
    const table = document.querySelector('.fi-wi-table, .fi-ta');
    const activity = [...document.querySelectorAll('.fi-wi-widget')].find((w) => /Live Client Activity/.test(w.innerText));
    return {
        content: R(content),
        cardCount: cards.length,
        rowSizes: rowList.map((r) => r.length),
        rowSpans: rowList.map((r) => ({ l: Math.min(...r.map((c) => c.l)), r: Math.max(...r.map((c) => c.r)) })),
        cardWidths: cards.map((c) => Math.round(c.w)),
        charts,
        quick: quick ? R(quick) : null,
        table: table ? R(table) : null,
        activity: activity ? R(activity) : null,
        docScrollW: document.documentElement.scrollWidth,
        winW: window.innerWidth,
    };
})()`;

const overflowProbe = `(() => {
    const W = window.innerWidth;
    const bad = [];
    for (const el of document.querySelectorAll('body *')) {
        let p = el.parentElement, inScroll = false;
        while (p && p !== document.body) { const o = getComputedStyle(p).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden' || o === 'clip') { inScroll = true; break; } p = p.parentElement; }
        if (inScroll) continue;
        const cs = getComputedStyle(el);
        if (cs.position === 'fixed' || cs.display === 'none' || cs.visibility === 'hidden') continue;
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0 && r.right > W + 1) bad.push((el.className || el.tagName).toString().slice(0, 50) + '@' + Math.round(r.right));
    }
    return { scrollW: document.documentElement.scrollWidth, W, bodyScrollW: document.body.scrollWidth, bad: bad.slice(0, 4), badCount: bad.length };
})()`;

async function run() {
    const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${PORT}`, `--user-data-dir=${PROFILE}`, '--no-first-run', 'about:blank']);
    await sleep(2000);
    try {
        const targets = await fetch(`http://127.0.0.1:${PORT}/json`).then((r) => r.json());
        const c = new CDP((targets.find((t) => t.type === 'page') || targets[0]).webSocketDebuggerUrl);
        await c.connect();
        await c.send('Page.enable'); await c.send('Runtime.enable');
        await viewport(c, 1440, 900);

        // ---- login ----
        await go(c, `${BASE}/admin/login`, 2500);
        if (await c.eval(`location.pathname.includes('login')`)) {
            await c.eval(`(() => { const set=(el,v)=>{el.value=v; el.dispatchEvent(new Event('input',{bubbles:true}));};
                set(document.querySelector('input[type=email]'),'admin@nashwan-immobilien.de');
                set(document.querySelector('input[type=password]'),'password123');
                document.querySelector('button[type=submit]').click(); })()`);
            await sleep(3500);
        }
        // reset theme state so default (light) is tested
        await c.eval(`localStorage.removeItem('filament:theme:mode'); localStorage.removeItem('theme');`);

        // ================= TASK 1: dashboard grid =================
        for (const [w, h] of [[1440, 900], [1920, 1080]]) {
            await viewport(c, w, h);
            await go(c, `${BASE}/admin`, 3000);
            const g = await c.eval(geometry);
            const cw = g.content.w;
            check(`[${w}] 8 KPI cards`, g.cardCount === 8, `count=${g.cardCount}`);
            check(`[${w}] exactly 4 KPI cards per row, 2 rows`, JSON.stringify(g.rowSizes) === '[4,4]', JSON.stringify(g.rowSizes));
            const maxW = Math.max(...g.cardWidths), minW = Math.min(...g.cardWidths);
            check(`[${w}] KPI cards equal width`, maxW - minW <= 2, `${minW}-${maxW}px`);
            check(`[${w}] KPI row spans full content width (no empty right region)`, g.rowSpans.every((s) => s.l - g.content.l <= 2 && g.content.r - s.r <= 2), `content ${Math.round(g.content.l)}-${Math.round(g.content.r)}, rows ${JSON.stringify(g.rowSpans.map((s) => [Math.round(s.l), Math.round(s.r)]))}`);
            check(`[${w}] KPI card width >= 180px (not squeezed)`, minW >= 180, `${minW}px`);
            check(`[${w}] Quick Operations full width`, g.quick && Math.abs(g.quick.w - cw) <= 2, `quick=${g.quick && Math.round(g.quick.w)} content=${Math.round(cw)}`);
            check(`[${w}] two charts side by side, equal width`, g.charts.length === 2 && Math.abs(g.charts[0].t - g.charts[1].t) <= 2 && Math.abs(g.charts[0].w - g.charts[1].w) <= 2, JSON.stringify(g.charts.map((x) => [Math.round(x.l), Math.round(x.w), Math.round(x.t)])));
            check(`[${w}] charts fill the row`, g.charts.length === 2 && Math.abs(g.charts[0].l - g.content.l) <= 2 && Math.abs(g.charts[1].r - g.content.r) <= 2);
            check(`[${w}] Recent Properties table full width`, g.table && Math.abs(g.table.w - cw) <= 2, g.table && `${Math.round(g.table.w)} vs ${Math.round(cw)}`);
            check(`[${w}] Recent Activity full width`, g.activity && Math.abs(g.activity.w - cw) <= 2, g.activity && `${Math.round(g.activity.w)} vs ${Math.round(cw)}`);
            check(`[${w}] no horizontal body overflow`, g.docScrollW <= g.winW, `${g.docScrollW}/${g.winW}`);
            if (w === 1920) await shot(c, `grid_dashboard_${w}px_light.png`);
        }
        // tablet / mobile KPI columns
        for (const [w, h, mobile, expectCols] of [[768, 1024, false, 2], [390, 844, true, 1]]) {
            await viewport(c, w, h, mobile);
            await go(c, `${BASE}/admin`, 3000);
            const g = await c.eval(geometry);
            check(`[${w}] KPI grid is ${expectCols}-column`, g.rowSizes.every((n) => n === expectCols), JSON.stringify(g.rowSizes));
            check(`[${w}] charts stacked`, g.charts.length === 2 && g.charts[1].t > g.charts[0].b - 2);
            check(`[${w}] no horizontal body overflow`, g.docScrollW <= g.winW, `${g.docScrollW}/${g.winW}`);
            await shot(c, `grid_dashboard_${w}px_light.png`);
        }

        // ================= TASK 2/4: dark mode via real clicks =================
        await viewport(c, 1440, 900);
        await go(c, `${BASE}/admin`, 3000);
        await c.eval(`window.scrollTo(0, 0)`);
        await sleep(300);
        const light = await c.eval(surfaces);
        check('default theme is Light', light.html === 'light', JSON.stringify({ html: light.html, stored: light.stored }));
        check('light body bg = #F8F7F5', light.body === 'rgb(248, 247, 245)', light.body);
        check('light sidebar bg = #FFFFFF', light.sidebar === 'rgb(255, 255, 255)', light.sidebar);
        check('light toggle shows Moon', light.toggleIcon === 'moon', light.toggleIcon);
        const logoVisible = await c.eval(`(() => { const s = document.querySelector('.fi-sidebar-header-logo-ctn img'); const t = document.querySelector('.fi-topbar .fi-logo'); return { sidebarLogo: !!s && s.getBoundingClientRect().width > 50, topbarLogoHidden: !t || getComputedStyle(t).display === 'none' }; })()`);
        check('desktop shows brand logo in sidebar header only (no duplicate in topbar)', logoVisible.sidebarLogo && logoVisible.topbarLogoHidden, JSON.stringify(logoVisible));
        await shot(c, 'darkmode_dashboard_light_1440.png');
        await shot(c, 'grid_dashboard_1440px_light.png');

        await click(c, '#theme-toggle-btn');
        await sleep(800);
        const dark = await c.eval(surfaces);
        check('click Moon -> html.dark applied immediately', dark.html === 'dark');
        check('stored preference = dark (filament:theme:mode)', dark.stored === 'dark', dark.stored);
        check('dark body bg = #121214', dark.body === 'rgb(18, 18, 20)', dark.body);
        check('dark sidebar bg = #18181B', dark.sidebar === 'rgb(24, 24, 27)', dark.sidebar);
        check('dark topbar bg = #18181B', dark.topbar === 'rgb(24, 24, 27)', dark.topbar);
        check('dark KPI card bg = #1E1E22', dark.statCard === 'rgb(30, 30, 34)', dark.statCard);
        check('dark Quick Ops card bg = #1E1E22', dark.quickActions === 'rgb(30, 30, 34)', dark.quickActions);
        check('dark chart/section card bg = #1E1E22', dark.section === 'rgb(30, 30, 34)', dark.section);
        check('toggle shows Sun in dark', dark.toggleIcon === 'sun', dark.toggleIcon);
        for (const k of ['body', 'sidebar', 'topbar', 'statCard', 'quickActions', 'section']) {
            check(`computed ${k} bg changed light->dark`, light[k] !== dark[k], `${light[k]} -> ${dark[k]}`);
        }
        await shot(c, 'darkmode_dashboard_dark_1440.png');
        await shot(c, 'grid_dashboard_1440px_dark_full.png');

        // refresh
        await go(c, `${BASE}/admin`, 3000);
        const afterReload = await c.eval(surfaces);
        check('dark persists after refresh', afterReload.html === 'dark' && afterReload.body === 'rgb(18, 18, 20)', JSON.stringify({ html: afterReload.html, body: afterReload.body }));
        check('toggle icon correct after refresh (Sun)', afterReload.toggleIcon === 'sun');

        // SPA navigation via real sidebar click (Livewire wire:navigate)
        await click(c, '.fi-sidebar a[href$="/admin/pages"]');
        await sleep(3000);
        const spaPages = await c.eval(surfaces);
        check('dark persists after in-app (SPA) navigation to /admin/pages', (await c.eval('location.pathname')).endsWith('/admin/pages') && spaPages.html === 'dark' && spaPages.body === 'rgb(18, 18, 20)', JSON.stringify({ html: spaPages.html, body: spaPages.body }));
        check('dark table container bg on /admin/pages', spaPages.tableCtn === 'rgb(30, 30, 34)', spaPages.tableCtn);
        check('dark table header bg on /admin/pages', spaPages.tableHead === 'rgb(18, 18, 20)', spaPages.tableHead);
        await shot(c, 'darkmode_pages_dark_1440.png');
        await click(c, '.fi-sidebar a[href$="/admin/properties"]');
        await sleep(3000);
        const spaProps = await c.eval(surfaces);
        check('dark persists after SPA navigation to /admin/properties', (await c.eval('location.pathname')).endsWith('/admin/properties') && spaProps.html === 'dark', JSON.stringify({ html: spaProps.html }));
        await shot(c, 'darkmode_properties_dark_1440.png');
        // hard navigation
        await go(c, `${BASE}/admin/pages`, 3000);
        check('dark persists after full page load /admin/pages', (await c.eval(surfaces)).html === 'dark');

        // form inputs + media library + modal in dark
        await go(c, `${BASE}/admin/properties/create`, 3500);
        const form = await c.eval(surfaces);
        check('dark form input bg = #24242A', form.input === 'rgb(36, 36, 42)', form.input);
        await shot(c, 'darkmode_form_dark_1440.png');
        await go(c, `${BASE}/admin/media-items`, 3500);
        check('dark media library page is dark', (await c.eval(surfaces)).body === 'rgb(18, 18, 20)');
        await shot(c, 'darkmode_media_dark_1440.png');

        // toggle back to light
        await go(c, `${BASE}/admin`, 3000);
        await click(c, '#theme-toggle-btn');
        await sleep(800);
        const back = await c.eval(surfaces);
        check('click Sun -> Light restored', back.html === 'light' && back.body === 'rgb(248, 247, 245)' && back.sidebar === 'rgb(255, 255, 255)' && back.statCard === 'rgb(255, 255, 255)', JSON.stringify({ html: back.html, body: back.body }));
        check('stored preference = light', back.stored === 'light', back.stored);
        check('toggle shows Moon again', back.toggleIcon === 'moon');
        await go(c, `${BASE}/admin/properties`, 3000);
        check('light persists after navigation', (await c.eval(surfaces)).html === 'light');
        await shot(c, 'darkmode_dashboard_light_restored_1440.png');

        // ================= TASK 3: overflow across all admin pages =================
        const routes = ['', '/pages', '/media-items', '/properties', '/site-settings', '/valuation-requests', '/property-requests', '/search-requests', '/appointments', '/property-exposes', '/contact-inquiries', '/redirects', '/analytics', '/users', '/properties/create', '/pages/create'];
        const vps = [[1920, 1080, false], [1440, 900, false], [1280, 800, false], [1024, 768, false], [768, 1024, false], [390, 844, true]];
        for (const mode of ['light', 'dark']) {
            await c.eval(`localStorage.setItem('filament:theme:mode', '${mode}')`);
            for (const route of routes) {
                for (const [w, h, m] of vps) {
                    if (mode === 'dark' && ![1440, 390].includes(w)) continue;
                    await viewport(c, w, h, m);
                    await go(c, `${BASE}/admin${route}`, route === '' ? 2500 : 1800);
                    const o = await c.eval(overflowProbe);
                    check(`overflow ${mode} /admin${route} @${w}`, o.scrollW <= o.W && o.bodyScrollW <= o.W && o.badCount === 0, `scroll=${o.scrollW}/${o.W}${o.badCount ? ' bad=' + o.bad.join(';') : ''}`);
                }
            }
        }
        // Properties table contained scroll
        await c.eval(`localStorage.setItem('filament:theme:mode', 'light')`);
        await viewport(c, 1440, 900);
        await go(c, `${BASE}/admin/properties`, 3000);
        const ts = await c.eval(`(() => { const s = document.querySelector('.fi-ta-content-ctn'); const t = document.querySelector('.fi-ta-table'); return { client: s.clientWidth, scroll: s.scrollWidth, ox: getComputedStyle(s).overflowX, table: Math.round(t.getBoundingClientRect().width), actionsInView: (() => { const a = document.querySelector('.fi-ta-actions-cell'); return !!a; })() }; })()`);
        check('Properties table scrolls inside its own container', ts.ox === 'auto' && ts.scroll > ts.client, JSON.stringify(ts));
        await shot(c, 'grid_properties_1440px_light.png');
    } finally {
        chrome.kill();
    }
    const failed = results.filter((r) => !r.ok);
    console.log(`\n==== ${results.length - failed.length}/${results.length} assertions passed, ${failed.length} failed ====`);
    failed.forEach((f) => console.log('  FAILED:', f.name, f.detail));
    fs.writeFileSync(path.resolve('docs/screenshots/grid_darkmode_test_results.json'), JSON.stringify(results, null, 2));
    process.exit(failed.length ? 1 : 0);
}
run().catch((e) => { console.error(e); process.exit(2); });
