import { spawn } from 'child_process';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const USER_DATA = path.resolve('C:\\Users\\qeema\\.gemini\\antigravity\\scratch\\chrome_qa_profile_admin');

async function run() {
    const chrome = spawn(CHROME_PATH, [
        '--headless=new',
        '--disable-gpu',
        '--remote-debugging-port=9226',
        `--user-data-dir=${USER_DATA}`,
        'about:blank'
    ]);
    await new Promise(r => setTimeout(r, 1500));
    const targets = await fetch('http://127.0.0.1:9226/json').then(r => r.json());
    const ws = new WebSocket(targets[0].webSocketDebuggerUrl);
    await new Promise(r => ws.onopen = r);

    await new Promise(res => {
        ws.send(JSON.stringify({
            id: 1,
            method: 'Emulation.setDeviceMetricsOverride',
            params: { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false }
        }));
        ws.send(JSON.stringify({ id: 2, method: 'Page.navigate', params: { url: 'http://127.0.0.1:8000/admin' } }));
        setTimeout(res, 2500);
    });

    const testFixCode = `(() => {
        const stat = document.querySelector('.fi-wi-stats-overview-stat');
        let curr = stat;
        const chain = [];
        while (curr && !curr.classList.contains('fi-page')) {
            chain.push({
                tag: curr.tagName,
                cls: curr.className,
                display: window.getComputedStyle(curr).display,
                gridCols: window.getComputedStyle(curr).gridTemplateColumns
            });
            curr = curr.parentElement;
        }
        return chain;
    })()`;

    ws.onmessage = (e) => {
        const msg = JSON.parse(e.data);
        if (msg.id === 3) {
            console.log('=== DOM HIERARCHY & BOUNDING BOXES AT 1440px ===');
            console.log(msg.result.result.value);
            chrome.kill();
            process.exit(0);
        }
    };

    ws.send(JSON.stringify({
        id: 3,
        method: 'Runtime.evaluate',
        params: { expression: testFixCode, returnByValue: true }
    }));
}

run().catch(console.error);
