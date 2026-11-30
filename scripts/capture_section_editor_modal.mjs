import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const USER_DATA = path.resolve('C:\\Users\\qeema\\.gemini\\antigravity\\scratch\\chrome_qa_profile_section_modal');
const SCREENSHOT_DIR = path.resolve('docs/screenshots');
const ARTIFACT_DIR = 'C:\\Users\\qeema\\.gemini\\antigravity\\brain\\603a8840-70d4-435f-9b46-6466f7c76fc7';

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
    fs.writeFileSync(path.join(SCREENSHOT_DIR, name), dataBuffer);
    if (fs.existsSync(ARTIFACT_DIR)) {
        fs.writeFileSync(path.join(ARTIFACT_DIR, name), dataBuffer);
    }
    console.log(`Saved screenshot: ${name}`);
}

async function run() {
    const chrome = spawn(CHROME_PATH, [
        '--headless=new',
        '--disable-gpu',
        '--remote-debugging-port=9227',
        `--user-data-dir=${USER_DATA}`,
        '--no-first-run',
        '--no-default-browser-check',
        'about:blank'
    ]);

    await new Promise(r => setTimeout(r, 1500));

    const targets = await fetch('http://127.0.0.1:9227/json').then(r => r.json());
    const pageTarget = targets.find(t => t.type === 'page') || targets[0];

    const client = new CDPClient(pageTarget.webSocketDebuggerUrl);
    await client.connect();

    await client.send('Page.enable');
    await client.send('Runtime.enable');
    await client.send('DOM.enable');

    await client.send('Emulation.setDeviceMetricsOverride', {
        width: 1440,
        height: 1000,
        deviceScaleFactor: 1,
        mobile: false
    });

    // 1. Login
    await client.send('Page.navigate', { url: 'http://127.0.0.1:8000/admin/login' });
    await new Promise(r => setTimeout(r, 2000));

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

    for (let i = 0; i < 20; i++) {
        await new Promise(r => setTimeout(r, 500));
        const url = await client.evaluate('window.location.href');
        if (url && url.includes('/admin') && !url.includes('/login')) break;
    }

    await new Promise(r => setTimeout(r, 2000));

    // 2. Navigate to About Us Editor
    await client.send('Page.navigate', { url: 'http://127.0.0.1:8000/admin/pages/2/edit' });
    await new Promise(r => setTimeout(r, 3000));

    // Scroll down to the Sections table
    await client.evaluate('window.scrollTo(0, 520)');
    await new Promise(r => setTimeout(r, 1000));

    const shotTable = await client.send('Page.captureScreenshot', { format: 'png' });
    saveScreenshot('admin_cms_sections_table.png', Buffer.from(shotTable.data, 'base64'));

    // 3. Click "Edit" on one of the sections to open the slideover / modal
    console.log('Clicking Edit action on section...');
    const clickEdit = await client.evaluate(`
        (() => {
            const editButtons = Array.from(document.querySelectorAll('table tbody tr button, table tbody tr a')).filter(b => b.innerText.trim() === 'Edit');
            if (editButtons.length > 0) {
                editButtons[1].click(); // Click Edit on second section
                return { success: true, count: editButtons.length };
            }
            return { success: false };
        })()
    `);
    console.log('Click edit result:', clickEdit);

    await new Promise(r => setTimeout(r, 2500));

    const shotModal = await client.send('Page.captureScreenshot', { format: 'png' });
    saveScreenshot('admin_cms_section_edit_modal.png', Buffer.from(shotModal.data, 'base64'));

    client.ws.close();
    chrome.kill();
    console.log('--- CAPTURED SECTIONS TABLE AND SECTION EDIT MODAL ---');
}

run().catch(console.error);
