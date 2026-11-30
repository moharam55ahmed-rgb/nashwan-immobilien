import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const USER_DATA = path.resolve('C:\\Users\\qeema\\.gemini\\antigravity\\scratch\\chrome_qa_profile_admin_cms');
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
    console.log('--- STARTING ADMIN DARK MODE & CMS EDITOR QA ---');

    const chrome = spawn(CHROME_PATH, [
        '--headless=new',
        '--disable-gpu',
        '--remote-debugging-port=9224',
        `--user-data-dir=${USER_DATA}`,
        '--no-first-run',
        '--no-default-browser-check',
        'about:blank'
    ]);

    await new Promise(r => setTimeout(r, 1500));

    const targets = await fetch('http://127.0.0.1:9224/json').then(r => r.json());
    const pageTarget = targets.find(t => t.type === 'page') || targets[0];
    console.log('Connecting to Page target:', pageTarget.webSocketDebuggerUrl);

    const client = new CDPClient(pageTarget.webSocketDebuggerUrl);
    await client.connect();

    await client.send('Page.enable');
    await client.send('Runtime.enable');
    await client.send('DOM.enable');

    await client.send('Emulation.setDeviceMetricsOverride', {
        width: 1440,
        height: 900,
        deviceScaleFactor: 1,
        mobile: false
    });

    // 1. Navigate to Admin Login
    console.log('1. Navigating to Laravel Admin Login: http://127.0.0.1:8000/admin/login...');
    await client.send('Page.navigate', { url: 'http://127.0.0.1:8000/admin/login' });
    await new Promise(r => setTimeout(r, 2000));

    // Submit login
    await client.evaluate(`
        (() => {
            const email = document.getElementById('form.email');
            const password = document.getElementById('form.password');
            const submitBtn = document.querySelector('button[type="submit"]') || document.querySelector('form button');

            if (email && password && submitBtn) {
                email.value = 'admin@nashwan-immobilien.de';
                email.dispatchEvent(new Event('input', { bubbles: true }));
                email.dispatchEvent(new Event('change', { bubbles: true }));

                password.value = 'password123';
                password.dispatchEvent(new Event('input', { bubbles: true }));
                password.dispatchEvent(new Event('change', { bubbles: true }));

                submitBtn.click();
            }
        })()
    `);

    console.log('Waiting for login redirect to /admin...');
    for (let i = 0; i < 20; i++) {
        await new Promise(r => setTimeout(r, 500));
        const url = await client.evaluate('window.location.href');
        if (url && url.includes('/admin') && !url.includes('/login')) {
            console.log(`Successfully navigated to: ${url}`);
            break;
        }
    }

    await new Promise(r => setTimeout(r, 2500));

    // 2. Ensure Light Mode for Baseline Capture
    await client.evaluate(`
        (() => {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
            if (typeof updateThemeToggleUI === 'function') updateThemeToggleUI();
        })()
    `);
    await new Promise(r => setTimeout(r, 1000));
    console.log('2. Capturing Admin Dashboard (Light Mode)...');
    const shotLight = await client.send('Page.captureScreenshot', { format: 'png' });
    saveScreenshot('admin_dashboard_light.png', Buffer.from(shotLight.data, 'base64'));

    // 3. Switch to Dark Mode
    console.log('3. Triggering Dark Mode...');
    const themeSwitched = await client.evaluate(`
        (() => {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
            if (typeof updateThemeToggleUI === 'function') updateThemeToggleUI();
            const bodyBg = window.getComputedStyle(document.body).backgroundColor;
            const sidebar = document.querySelector('.fi-sidebar') || document.querySelector('aside');
            const sidebarBg = sidebar ? window.getComputedStyle(sidebar).backgroundColor : null;
            return { isDark: document.documentElement.classList.contains('dark'), bodyBg, sidebarBg };
        })()
    `);
    console.log('Theme toggle result:', themeSwitched);
    await new Promise(r => setTimeout(r, 1500));

    // Capture Admin Dashboard in Dark Mode
    console.log('Capturing Admin Dashboard (Dark Mode)...');
    const shotDark = await client.send('Page.captureScreenshot', { format: 'png' });
    saveScreenshot('admin_dashboard_dark.png', Buffer.from(shotDark.data, 'base64'));

    // 4. Navigate to Pages Resource (/admin/pages)
    console.log('4. Navigating to Pages List: http://127.0.0.1:8000/admin/pages...');
    await client.send('Page.navigate', { url: 'http://127.0.0.1:8000/admin/pages' });
    await new Promise(r => setTimeout(r, 2500));

    const pagesListShot = await client.send('Page.captureScreenshot', { format: 'png' });
    saveScreenshot('admin_pages_list_dark.png', Buffer.from(pagesListShot.data, 'base64'));

    // Find the ID of About Us page
    const pageRows = await client.evaluate(`
        (() => {
            const rows = Array.from(document.querySelectorAll('table tbody tr')).map(tr => {
                const text = tr.innerText;
                const link = tr.querySelector('a[href*="/edit"]')?.getAttribute('href') || '';
                return { text, link };
            });
            return rows;
        })()
    `);
    console.log('Pages found in CMS table:', pageRows);

    const aboutPage = pageRows.find(p => p.text.toLowerCase().includes('about')) || pageRows[1] || { link: '/admin/pages/2/edit' };
    const aboutEditUrl = aboutPage.link.startsWith('http') ? aboutPage.link : `http://127.0.0.1:8000${aboutPage.link}`;

    // 5. Navigate to About Us Page Editor
    console.log(`5. Navigating to About Us Editor: ${aboutEditUrl}...`);
    await client.send('Page.navigate', { url: aboutEditUrl });
    await new Promise(r => setTimeout(r, 3000));

    // Inspect sections relation manager table
    const aboutSections = await client.evaluate(`
        (() => {
            const sectionRows = Array.from(document.querySelectorAll('table tbody tr')).map(tr => tr.innerText.trim().replace(/\\s+/g, ' '));
            const headings = Array.from(document.querySelectorAll('h2, h3, .fi-section-header-heading')).map(h => h.innerText.trim());
            return {
                sectionRows,
                headings
            };
        })()
    `);
    console.log('About Page CMS Editor Audit:', aboutSections);

    const aboutEditorShot = await client.send('Page.captureScreenshot', { format: 'png' });
    saveScreenshot('admin_cms_about_editor.png', Buffer.from(aboutEditorShot.data, 'base64'));

    // 6. Navigate to Home Page Editor
    const homePage = pageRows.find(p => p.text.toLowerCase().includes('home')) || pageRows[0] || { link: '/admin/pages/1/edit' };
    const homeEditUrl = homePage.link.startsWith('http') ? homePage.link : `http://127.0.0.1:8000${homePage.link}`;
    console.log(`6. Navigating to Home Editor: ${homeEditUrl}...`);
    await client.send('Page.navigate', { url: homeEditUrl });
    await new Promise(r => setTimeout(r, 3000));

    const homeEditorShot = await client.send('Page.captureScreenshot', { format: 'png' });
    saveScreenshot('admin_cms_home_editor.png', Buffer.from(homeEditorShot.data, 'base64'));

    // 7. Navigate to Next.js Frontend Homepage (http://localhost:3000)
    console.log('7. Navigating to Next.js Frontend Homepage: http://localhost:3000...');
    await client.send('Page.navigate', { url: 'http://localhost:3000' });
    await new Promise(r => setTimeout(r, 3000));

    const frontHomeShot = await client.send('Page.captureScreenshot', { format: 'png' });
    saveScreenshot('frontend_home_live.png', Buffer.from(frontHomeShot.data, 'base64'));

    // 8. Navigate to Next.js Frontend About Us (http://localhost:3000/about)
    console.log('8. Navigating to Next.js Frontend About Page: http://localhost:3000/about...');
    await client.send('Page.navigate', { url: 'http://localhost:3000/about' });
    await new Promise(r => setTimeout(r, 3000));

    const frontAboutShot = await client.send('Page.captureScreenshot', { format: 'png' });
    saveScreenshot('frontend_about_live.png', Buffer.from(frontAboutShot.data, 'base64'));

    client.ws.close();
    chrome.kill();
    console.log('--- COMPLETED ALL DARK MODE, CMS & FRONTEND QA RUNS ---');
}

run().catch(console.error);
