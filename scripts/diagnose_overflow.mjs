import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const USER_DATA = path.resolve('C:\\Users\\qeema\\.gemini\\antigravity\\scratch\\chrome_qa_profile_admin');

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

async function run() {
    console.log('=== STARTING DIAGNOSTIC FOR HORIZONTAL OVERFLOW ===');

    const chrome = spawn(CHROME_PATH, [
        '--headless=new',
        '--disable-gpu',
        '--remote-debugging-port=9225',
        `--user-data-dir=${USER_DATA}`,
        '--no-first-run',
        '--no-default-browser-check',
        'about:blank'
    ]);

    await new Promise(r => setTimeout(r, 1500));

    try {
        const targets = await fetch('http://127.0.0.1:9225/json').then(r => r.json());
        const pageTarget = targets.find(t => t.type === 'page') || targets[0];
        const client = new CDPClient(pageTarget.webSocketDebuggerUrl);
        await client.connect();

        await client.send('Page.enable');
        await client.send('Runtime.enable');
        await client.send('DOM.enable');

        // Set initial desktop viewport
        await client.send('Emulation.setDeviceMetricsOverride', {
            width: 1440,
            height: 900,
            deviceScaleFactor: 1,
            mobile: false
        });

        // Navigate to Admin Login
        await client.send('Page.navigate', { url: 'http://127.0.0.1:8000/admin/login' });
        await new Promise(r => setTimeout(r, 2000));

        // Submit login if present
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

        const viewports = [
            { w: 1920, h: 1080 },
            { w: 1600, h: 900 },
            { w: 1440, h: 900 },
            { w: 1366, h: 768 },
            { w: 1280, h: 800 },
            { w: 1024, h: 768 },
            { w: 768, h: 1024 },
            { w: 390, h: 844, mobile: true }
        ];

        const urls = [
            { name: 'Dashboard', url: 'http://127.0.0.1:8000/admin' },
            { name: 'Properties', url: 'http://127.0.0.1:8000/admin/properties' }
        ];

        for (const targetUrl of urls) {
            console.log(`\n--- TESTING PAGE: ${targetUrl.name} (${targetUrl.url}) ---`);
            await client.send('Page.navigate', { url: targetUrl.url });
            await new Promise(r => setTimeout(r, 2500));

            for (const vp of viewports) {
                await client.send('Emulation.setDeviceMetricsOverride', {
                    width: vp.w,
                    height: vp.h,
                    deviceScaleFactor: 1,
                    mobile: !!vp.mobile
                });
                await new Promise(r => setTimeout(r, 1000));

                const overflowInfo = await client.evaluate(`(() => {
                    const docWidth = document.documentElement.clientWidth;
                    const scrollWidth = document.documentElement.scrollWidth;
                    const bodyScrollWidth = document.body.scrollWidth;
                    const winWidth = window.innerWidth;
                    
                    const overflowingElements = [];
                    const all = document.querySelectorAll('*');
                    for (const el of all) {
                        const rect = el.getBoundingClientRect();
                        if (rect.right > winWidth + 1) { // 1px threshold for subpixel rounding
                            // Ignore fixed fullwidth elements or hidden elements
                            const style = window.getComputedStyle(el);
                            if (style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0) {
                                overflowingElements.push({
                                    tag: el.tagName,
                                    id: el.id,
                                    className: (el.className || '').toString().slice(0, 100),
                                    right: Math.round(rect.right),
                                    width: Math.round(rect.width),
                                    excess: Math.round(rect.right - winWidth)
                                });
                            }
                        }
                    }

                    // Check sidebar and main widths
                    const sidebar = document.querySelector('aside.fi-sidebar') || document.querySelector('.fi-sidebar');
                    const main = document.querySelector('.fi-main') || document.querySelector('main');
                    const kpiContainer = document.querySelector('.fi-wi-stats-overview');
                    const tableContainer = document.querySelector('.fi-ta-ctn');

                    return {
                        viewport: winWidth + 'x' + window.innerHeight,
                        scrollWidth,
                        bodyScrollWidth,
                        docWidth,
                        hasOverflow: scrollWidth > winWidth || bodyScrollWidth > winWidth,
                        overflowCount: overflowingElements.length,
                        topOverflowing: overflowingElements.sort((a,b) => b.excess - a.excess).slice(0, 5),
                        sidebar: sidebar ? {
                            width: Math.round(sidebar.getBoundingClientRect().width),
                            right: Math.round(sidebar.getBoundingClientRect().right),
                            display: window.getComputedStyle(sidebar).display
                        } : null,
                        main: main ? {
                            width: Math.round(main.getBoundingClientRect().width),
                            left: Math.round(main.getBoundingClientRect().left),
                            right: Math.round(main.getBoundingClientRect().right),
                            maxWidth: window.getComputedStyle(main).maxWidth
                        } : null,
                        kpi: kpiContainer ? {
                            width: Math.round(kpiContainer.getBoundingClientRect().width),
                            right: Math.round(kpiContainer.getBoundingClientRect().right)
                        } : null,
                        table: tableContainer ? {
                            width: Math.round(tableContainer.getBoundingClientRect().width),
                            right: Math.round(tableContainer.getBoundingClientRect().right)
                        } : null
                    };
                })()`);

                console.log(`[${vp.w}x${vp.h}] Overflow: ${overflowInfo.hasOverflow ? 'YES (scrollWidth=' + overflowInfo.scrollWidth + ', win=' + vp.w + ')' : 'NO (clean)'}`);
                if (overflowInfo.sidebar) {
                    console.log(`  Sidebar: w=${overflowInfo.sidebar.width}, r=${overflowInfo.sidebar.right}`);
                }
                if (overflowInfo.main) {
                    console.log(`  Main: left=${overflowInfo.main.left}, w=${overflowInfo.main.width}, right=${overflowInfo.main.right}, maxW=${overflowInfo.main.maxWidth}`);
                }
                if (overflowInfo.kpi) {
                    console.log(`  KPI: w=${overflowInfo.kpi.width}, right=${overflowInfo.kpi.right}`);
                }
                if (overflowInfo.table) {
                    console.log(`  Table: w=${overflowInfo.table.width}, right=${overflowInfo.table.right}`);
                }
                if (overflowInfo.topOverflowing.length > 0) {
                    console.log(`  Top overflowing elements (${overflowInfo.overflowCount} total):`);
                    overflowInfo.topOverflowing.forEach(o => {
                        console.log(`    - <${o.tag} class="${o.className}"> w=${o.width}, right=${o.right}, excess=+${o.excess}px`);
                    });
                }
            }
        }

    } finally {
        chrome.kill();
    }
}

run().catch(console.error);
