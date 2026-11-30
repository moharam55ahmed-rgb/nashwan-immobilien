import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const USER_DATA = path.resolve('C:\\Users\\qeema\\.gemini\\antigravity\\scratch\\chrome_qa_profile_admin');
const SCREENSHOT_DIR = path.resolve('docs/screenshots');
const ARTIFACT_DIR = 'C:\\Users\\qeema\\.gemini\\antigravity\\brain\\603a8840-70d4-435f-9b46-6466f7c76fc7';

if (!fs.existsSync(SCREENSHOT_DIR)) {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

class CDPClient {
    constructor(wsUrl) {
        this.wsUrl = wsUrl;
        this.id = 1;
        this.callbacks = new Map();
    }

    async connect() {
        return new Promise((resolve, reject) => {
            this.ws = new WebSocket(this.wsUrl);
            this.ws.onopen = () => resolve();
            this.ws.onerror = (e) => reject(e);
            this.ws.onmessage = (event) => {
                const msg = JSON.parse(event.data);
                if (msg.id && this.callbacks.has(msg.id)) {
                    const { resolve, reject } = this.callbacks.get(msg.id);
                    this.callbacks.delete(msg.id);
                    if (msg.error) reject(msg.error);
                    else resolve(msg.result);
                }
            };
        });
    }

    send(method, params = {}) {
        return new Promise((resolve, reject) => {
            const id = this.id++;
            this.callbacks.set(id, { resolve, reject });
            this.ws.send(JSON.stringify({ id, method, params }));
        });
    }

    async evaluate(expression) {
        const res = await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
        return res.result?.value;
    }
}

function saveScreenshot(name, base64Data) {
    const buf = Buffer.from(base64Data, 'base64');
    const docPath = path.join(SCREENSHOT_DIR, name);
    fs.writeFileSync(docPath, buf);
    if (fs.existsSync(ARTIFACT_DIR)) {
        const artPath = path.join(ARTIFACT_DIR, name);
        fs.writeFileSync(artPath, buf);
    }
    console.log(`  -> Saved Screenshot: ${name}`);
}

async function run() {
    console.log('=== VERIFYING RESPONSIVE LAYOUT & HORIZONTAL OVERFLOW FIX ===\n');

    const chrome = spawn(CHROME_PATH, [
        '--headless=new',
        '--disable-gpu',
        '--remote-debugging-port=9230',
        `--user-data-dir=${USER_DATA}`,
        '--no-first-run',
        '--no-default-browser-check',
        'about:blank'
    ]);

    await new Promise(r => setTimeout(r, 1500));

    try {
        const targets = await fetch('http://127.0.0.1:9230/json').then(r => r.json());
        const pageTarget = targets.find(t => t.type === 'page') || targets[0];
        const client = new CDPClient(pageTarget.webSocketDebuggerUrl);
        await client.connect();

        await client.send('Page.enable');
        await client.send('Runtime.enable');
        await client.send('DOM.enable');

        // Set initial desktop
        await client.send('Emulation.setDeviceMetricsOverride', {
            width: 1440,
            height: 900,
            deviceScaleFactor: 1,
            mobile: false
        });

        // Ensure logged in
        await client.send('Page.navigate', { url: 'http://127.0.0.1:8000/admin' });
        await new Promise(r => setTimeout(r, 2500));

        const isLoginPage = await client.evaluate(`window.location.href.includes('/login')`);
        if (isLoginPage) {
            console.log('Logging in...');
            await client.evaluate(`(() => {
                const emailInput = document.querySelector('input[type="email"]') || document.querySelector('input[name*="email"]');
                const passInput = document.querySelector('input[type="password"]') || document.querySelector('input[name*="password"]');
                const btn = document.querySelector('button[type="submit"]');
                if (emailInput && passInput && btn) {
                    emailInput.value = 'admin@nashwan-immobilien.de';
                    emailInput.dispatchEvent(new Event('input', { bubbles: true }));
                    passInput.value = 'password123';
                    passInput.dispatchEvent(new Event('input', { bubbles: true }));
                    btn.click();
                }
            })()`);
            await new Promise(r => setTimeout(r, 2500));
        }

        const viewports = [
            { w: 1920, h: 1080, capture: true, name: '1920x1080' },
            { w: 1600, h: 900, capture: false, name: '1600x900' },
            { w: 1440, h: 900, capture: true, name: '1440x900' },
            { w: 1366, h: 768, capture: false, name: '1366x768' },
            { w: 1280, h: 800, capture: true, name: '1280x800' },
            { w: 1024, h: 768, capture: false, name: '1024x768' },
            { w: 768, h: 1024, capture: false, name: '768x1024' },
            { w: 390, h: 844, capture: true, mobile: true, name: '390x844' }
        ];

        const pagesToTest = [
            { name: 'Dashboard', url: 'http://127.0.0.1:8000/admin', slug: 'dashboard' },
            { name: 'Properties Table', url: 'http://127.0.0.1:8000/admin/properties', slug: 'properties' },
            { name: 'CMS Pages', url: 'http://127.0.0.1:8000/admin/pages', slug: 'pages' },
            { name: 'Media Library', url: 'http://127.0.0.1:8000/admin/media-items', slug: 'media' },
            { name: 'Analytics Page', url: 'http://127.0.0.1:8000/admin/analytics', slug: 'analytics' }
        ];

        const summaryResults = [];

        for (const testPage of pagesToTest) {
            console.log(`\n============================================================`);
            console.log(`AUDITING: ${testPage.name} (${testPage.url})`);
            console.log(`============================================================`);

            await client.send('Page.navigate', { url: testPage.url });
            await new Promise(r => setTimeout(r, 2500));

            for (const vp of viewports) {
                await client.send('Emulation.setDeviceMetricsOverride', {
                    width: vp.w,
                    height: vp.h,
                    deviceScaleFactor: 1,
                    mobile: !!vp.mobile
                });
                await new Promise(r => setTimeout(r, 800));

                const metrics = await client.evaluate(`(() => {
                    const winW = window.innerWidth;
                    const docW = document.documentElement.clientWidth;
                    const scrollW = document.documentElement.scrollWidth;
                    const bodyScrollW = document.body.scrollWidth;

                    const main = document.querySelector('.fi-main') || document.querySelector('main');
                    const mainCtn = document.querySelector('.fi-main-ctn');
                    const page = document.querySelector('.fi-page');
                    const kpi = document.querySelector('.fi-wi-stats-overview');
                    const tableCtn = document.querySelector('.fi-ta-ctn');
                    const tableContent = document.querySelector('.fi-ta-content-ctn');
                    const sidebar = document.querySelector('aside.fi-sidebar') || document.querySelector('.fi-sidebar');

                    // Check for any visible element exceeding viewport
                    const overflowingElements = [];
                    const all = document.querySelectorAll('*');
                    for (const el of all) {
                        // Ignore children inside scrollable containers (overflow-x: auto/scroll)
                        let isInsideScrollable = false;
                        let p = el.parentElement;
                        while (p && p !== document.body && p !== document.documentElement) {
                            const o = window.getComputedStyle(p).overflowX;
                            if (o === 'auto' || o === 'scroll') {
                                isInsideScrollable = true;
                                break;
                            }
                            p = p.parentElement;
                        }

                        if (!isInsideScrollable) {
                            const rect = el.getBoundingClientRect();
                            if (rect.right > winW + 1 && rect.width > 0 && rect.height > 0) {
                                const style = window.getComputedStyle(el);
                                if (style.display !== 'none' && style.visibility !== 'hidden') {
                                    overflowingElements.push({
                                        tag: el.tagName,
                                        cls: (el.className || '').toString().slice(0, 60),
                                        right: Math.round(rect.right),
                                        width: Math.round(rect.width),
                                        excess: Math.round(rect.right - winW)
                                    });
                                }
                            }
                        }
                    }

                    return {
                        winW,
                        scrollW,
                        bodyScrollW,
                        hasRootOverflow: scrollW > winW || bodyScrollW > winW,
                        overflowCount: overflowingElements.length,
                        overflowElements: overflowingElements.slice(0, 3),
                        sidebar: sidebar ? {
                            width: Math.round(sidebar.getBoundingClientRect().width),
                            right: Math.round(sidebar.getBoundingClientRect().right)
                        } : null,
                        main: main ? {
                            left: Math.round(main.getBoundingClientRect().left),
                            width: Math.round(main.getBoundingClientRect().width),
                            right: Math.round(main.getBoundingClientRect().right)
                        } : null,
                        page: page ? {
                            left: Math.round(page.getBoundingClientRect().left),
                            width: Math.round(page.getBoundingClientRect().width),
                            right: Math.round(page.getBoundingClientRect().right)
                        } : null,
                        kpi: kpi ? {
                            left: Math.round(kpi.getBoundingClientRect().left),
                            width: Math.round(kpi.getBoundingClientRect().width),
                            right: Math.round(kpi.getBoundingClientRect().right)
                        } : null,
                        tableCtn: tableCtn ? {
                            left: Math.round(tableCtn.getBoundingClientRect().left),
                            width: Math.round(tableCtn.getBoundingClientRect().width),
                            right: Math.round(tableCtn.getBoundingClientRect().right),
                            isScrollable: tableContent ? window.getComputedStyle(tableContent).overflowX : null
                        } : null
                    };
                })()`);

                const pass = !metrics.hasRootOverflow && metrics.overflowCount === 0;
                console.log(`[${vp.name}] Status: ${pass ? 'PASS (Zero Overflow)' : 'FAIL (' + metrics.overflowCount + ' items)'}`);
                if (metrics.sidebar) {
                    console.log(`   Sidebar: r=${metrics.sidebar.right}`);
                }
                if (metrics.main) {
                    console.log(`   Main: l=${metrics.main.left}, w=${metrics.main.width}, r=${metrics.main.right} (viewport: ${vp.w})`);
                }
                if (metrics.kpi) {
                    console.log(`   KPI: l=${metrics.kpi.left}, w=${metrics.kpi.width}, r=${metrics.kpi.right}`);
                }
                if (metrics.tableCtn) {
                    console.log(`   Table Container: l=${metrics.tableCtn.left}, w=${metrics.tableCtn.width}, r=${metrics.tableCtn.right} (scrollable: ${metrics.tableCtn.isScrollable})`);
                }
                if (metrics.overflowCount > 0) {
                    console.log(`   Overflowing Elements:`, metrics.overflowElements);
                }

                summaryResults.push({
                    page: testPage.name,
                    viewport: vp.name,
                    pass,
                    mainRight: metrics.main?.right,
                    viewportWidth: vp.w
                });

                // Capture screenshots at requested viewports (1920, 1440, 1280, 390)
                if (vp.capture) {
                    const snap = await client.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
                    saveScreenshot(`admin_${testPage.slug}_${vp.w}px.png`, snap.data);
                }
            }
        }

        // Test Dark Mode on Dashboard at 1440px
        console.log('\n--- VERIFYING DARK MODE ON DASHBOARD (1440px) ---');
        await client.send('Page.navigate', { url: 'http://127.0.0.1:8000/admin' });
        await new Promise(r => setTimeout(r, 2000));
        await client.evaluate(`(() => {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        })()`);
        await new Promise(r => setTimeout(r, 500));
        const darkSnap = await client.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
        saveScreenshot('admin_dashboard_dark_1440px_verified.png', darkSnap.data);

        // Switch back to light
        await client.evaluate(`(() => {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        })()`);

        console.log('\n============================================================');
        console.log('AUDIT SUMMARY TABLE');
        console.log('============================================================');
        console.table(summaryResults);

    } finally {
        chrome.kill();
    }
}

run().catch(console.error);
