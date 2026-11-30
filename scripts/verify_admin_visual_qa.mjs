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

function saveScreenshot(name, dataBuffer) {
    const docPath = path.join(SCREENSHOT_DIR, name);
    fs.writeFileSync(docPath, dataBuffer);
    if (fs.existsSync(ARTIFACT_DIR)) {
        const artPath = path.join(ARTIFACT_DIR, name);
        fs.writeFileSync(artPath, dataBuffer);
    }
    console.log(`Saved screenshot: ${name}`);
}

async function run() {
    console.log('--- STARTING ADMIN DASHBOARD & MEDIA LIBRARY VISUAL QA ---');
    
    const chrome = spawn(CHROME_PATH, [
        '--headless=new',
        '--disable-gpu',
        '--remote-debugging-port=9223',
        `--user-data-dir=${USER_DATA}`,
        '--no-first-run',
        '--no-default-browser-check',
        'about:blank'
    ]);

    await new Promise(r => setTimeout(r, 1500));

    const targets = await fetch('http://127.0.0.1:9223/json').then(r => r.json());
    const pageTarget = targets.find(t => t.type === 'page') || targets[0];
    console.log('Connecting to Page target:', pageTarget.webSocketDebuggerUrl);

    const client = new CDPClient(pageTarget.webSocketDebuggerUrl);
    await client.connect();

    await client.send('Page.enable');
    await client.send('Runtime.enable');
    await client.send('DOM.enable');

    // 1. Navigate to Admin Login
    console.log('1. Navigating to Laravel Admin Login: http://127.0.0.1:8000/admin/login...');
    await client.send('Emulation.setDeviceMetricsOverride', {
        width: 1440,
        height: 900,
        deviceScaleFactor: 1,
        mobile: false
    });
    await client.send('Page.navigate', { url: 'http://127.0.0.1:8000/admin/login' });
    await new Promise(r => setTimeout(r, 2000));

    // Fill in credentials using Livewire/Alpine compatible input setting
    console.log('Submitting Admin credentials...');
    const fillResult = await client.evaluate(`
        (() => {
            const email = document.getElementById('form.email');
            const password = document.getElementById('form.password');
            const submitBtn = document.querySelector('button[type="submit"]') || document.querySelector('form button');

            if (!email || !password || !submitBtn) {
                return { success: false, error: 'Elements not found' };
            }

            email.focus();
            email.value = 'admin@nashwan-immobilien.de';
            email.dispatchEvent(new Event('input', { bubbles: true }));
            email.dispatchEvent(new Event('change', { bubbles: true }));

            password.focus();
            password.value = 'password123';
            password.dispatchEvent(new Event('input', { bubbles: true }));
            password.dispatchEvent(new Event('change', { bubbles: true }));

            submitBtn.click();
            return { success: true };
        })()
    `);

    console.log('Waiting for login redirect to /admin...');
    let loggedIn = false;
    for (let i = 0; i < 20; i++) {
        await new Promise(r => setTimeout(r, 500));
        const url = await client.evaluate('window.location.href');
        if (url && url.includes('/admin') && !url.includes('/login')) {
            console.log(`Successfully navigated to: ${url}`);
            loggedIn = true;
            break;
        }
    }

    if (!loggedIn) {
        console.error('Login failed.');
        chrome.kill();
        process.exit(1);
    }

    await new Promise(r => setTimeout(r, 2500));

    // 2. Comprehensive DOM, Layout & Spacing Inspection on Dashboard
    console.log('2. Inspecting Live Admin Dashboard DOM, Layout, and Spacing...');
    const metrics = await client.evaluate(`
        (() => {
            const sidebar = document.querySelector('.fi-sidebar') || document.querySelector('aside');
            const sidebarRect = sidebar ? sidebar.getBoundingClientRect() : null;
            const topbar = document.querySelector('.fi-topbar') || document.querySelector('header');
            const topbarRect = topbar ? topbar.getBoundingClientRect() : null;
            const main = document.querySelector('.fi-main') || document.querySelector('main');
            const mainStyle = main ? window.getComputedStyle(main) : null;

            const sidebarNav = document.querySelector('.fi-sidebar-nav');
            const navStyle = sidebarNav ? window.getComputedStyle(sidebarNav) : null;

            const kpiCards = Array.from(document.querySelectorAll('.fi-wi-stats-overview-stat')).map(c => {
                const r = c.getBoundingClientRect();
                return { w: Math.round(r.width), h: Math.round(r.height) };
            });

            const activeItem = document.querySelector('.fi-sidebar-item-active') || document.querySelector('.fi-sidebar-item[aria-current="page"]');
            const activeStyle = activeItem ? window.getComputedStyle(activeItem.querySelector('a') || activeItem) : null;

            return {
                sidebarWidth: sidebarRect ? Math.round(sidebarRect.width) : null,
                sidebarBg: sidebar ? window.getComputedStyle(sidebar).backgroundColor : null,
                sidebarScrollbarWidth: navStyle ? navStyle.scrollbarWidth : null,
                activeItemBg: activeStyle ? activeStyle.backgroundColor : null,
                activeItemColor: activeStyle ? activeStyle.color : null,
                topbarHeight: topbarRect ? Math.round(topbarRect.height) : null,
                topbarBg: topbar ? window.getComputedStyle(topbar).backgroundColor : null,
                mainBg: mainStyle ? mainStyle.backgroundColor : null,
                bodyOverflowX: document.documentElement.scrollWidth > window.innerWidth,
                kpiCount: kpiCards.length,
                kpiHeights: kpiCards.map(c => c.h),
            };
        })()
    `);

    console.log('====================================================');
    console.log('LIVE ADMIN DASHBOARD AUDIT RESULTS:');
    console.log('====================================================');
    console.log('Sidebar Width:', metrics.sidebarWidth, 'px (Target: 272px)');
    console.log('Sidebar Background:', metrics.sidebarBg, '(Target: rgb(255, 255, 255))');
    console.log('Sidebar Scrollbar Hidden:', metrics.sidebarScrollbarWidth === 'none' ? 'PASSED (none)' : metrics.sidebarScrollbarWidth);
    console.log('Active Nav Item Background:', metrics.activeItemBg, '(Target: rgb(255, 241, 241))');
    console.log('Active Nav Item Color:', metrics.activeItemColor, '(Target: rgb(209, 1, 1))');
    console.log('Topbar Height:', metrics.topbarHeight, 'px (Target: ~80px)');
    console.log('Topbar Background:', metrics.topbarBg, '(Target: rgb(255, 255, 255))');
    console.log('Main Page Background:', metrics.mainBg, '(Target: rgb(248, 247, 245))');
    console.log('Horizontal Body Overflow:', metrics.bodyOverflowX ? 'FAILED' : 'PASSED (0 overflow)');
    console.log('KPI Cards Count:', metrics.kpiCount, '(Target: 8 cards)');
    console.log('KPI Card Heights:', metrics.kpiHeights);
    console.log('====================================================');

    // 3. Multi-viewport Screenshots of Dashboard
    const viewports = [
        { name: 'desktop_1440x900', w: 1440, h: 900 },
        { name: 'laptop_1280x800', w: 1280, h: 800 },
        { name: 'tablet_landscape_1024x768', w: 1024, h: 768 },
        { name: 'tablet_portrait_768x1024', w: 768, h: 1024 },
        { name: 'mobile_modern_390x844', w: 390, h: 844 },
        { name: 'mobile_small_320x720', w: 320, h: 720 },
    ];

    for (const vp of viewports) {
        await client.send('Emulation.setDeviceMetricsOverride', {
            width: vp.w,
            height: vp.h,
            deviceScaleFactor: 1,
            mobile: vp.w < 768
        });
        await new Promise(r => setTimeout(r, 1000));

        const shot = await client.send('Page.captureScreenshot', { format: 'png' });
        saveScreenshot(`admin_${vp.name}.png`, Buffer.from(shot.data, 'base64'));
    }

    // 4. Navigate to Media Library (/admin/media-items)
    console.log('4. Navigating to Media Library: http://127.0.0.1:8000/admin/media-items...');
    await client.send('Emulation.setDeviceMetricsOverride', {
        width: 1440,
        height: 900,
        deviceScaleFactor: 1,
        mobile: false
    });
    await client.send('Page.navigate', { url: 'http://127.0.0.1:8000/admin/media-items' });
    await new Promise(r => setTimeout(r, 3000));

    const mediaMetrics = await client.evaluate(`
        (() => {
            const cards = document.querySelectorAll('.group.relative');
            const tabs = Array.from(document.querySelectorAll('button[role=\"tab\"], .fi-tabs-item')).map(t => t.innerText.trim());
            const uploadBtn = Array.from(document.querySelectorAll('a, button')).find(b => b.innerText.includes('Upload'));

            return {
                cardsCount: cards.length,
                tabsFound: tabs,
                hasUploadBtn: !!uploadBtn
            };
        })()
    `);
    console.log('Media Library Audit:', mediaMetrics);

    const mediaShot = await client.send('Page.captureScreenshot', { format: 'png' });
    saveScreenshot('admin_media_library_grid.png', Buffer.from(mediaShot.data, 'base64'));

    // 5. Navigate to Media Item Details/Edit Page (/admin/media-items/2/edit)
    console.log('5. Navigating to Media Item Details: http://127.0.0.1:8000/admin/media-items/2/edit...');
    await client.send('Page.navigate', { url: 'http://127.0.0.1:8000/admin/media-items/2/edit' });
    await new Promise(r => setTimeout(r, 2500));

    const detailShot = await client.send('Page.captureScreenshot', { format: 'png' });
    saveScreenshot('admin_media_details_page.png', Buffer.from(detailShot.data, 'base64'));

    client.ws.close();
    chrome.kill();
    console.log('--- COMPLETED ALL VISUAL QA AND CAPTURE RUNS ---');
}

run().catch(console.error);
