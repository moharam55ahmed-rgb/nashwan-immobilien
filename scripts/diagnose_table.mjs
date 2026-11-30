import { spawn } from 'child_process';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const USER_DATA = path.resolve('C:\\Users\\qeema\\.gemini\\antigravity\\scratch\\chrome_qa_profile_admin');

async function run() {
    const chrome = spawn(CHROME_PATH, [
        '--headless=new',
        '--disable-gpu',
        '--remote-debugging-port=9228',
        `--user-data-dir=${USER_DATA}`,
        'about:blank'
    ]);
    await new Promise(r => setTimeout(r, 1500));
    const targets = await fetch('http://127.0.0.1:9228/json').then(r => r.json());
    const ws = new WebSocket(targets[0].webSocketDebuggerUrl);
    await new Promise(r => ws.onopen = r);

    await new Promise(res => {
        ws.send(JSON.stringify({ id: 1, method: 'Emulation.setDeviceMetricsOverride', params: { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false } }));
        ws.send(JSON.stringify({ id: 2, method: 'Page.navigate', params: { url: 'http://127.0.0.1:8000/admin/properties' } }));
        setTimeout(res, 3000);
    });

    const code = `(() => {
        const table = document.querySelector('.fi-ta-table');
        let curr = table;
        const parents = [];
        while (curr && !curr.classList.contains('fi-page')) {
            parents.push({
                tag: curr.tagName,
                cls: curr.className,
                overflow: window.getComputedStyle(curr).overflow,
                overflowX: window.getComputedStyle(curr).overflowX,
                width: Math.round(curr.getBoundingClientRect().width)
            });
            curr = curr.parentElement;
        }
        return parents;
    })()`;

    ws.onmessage = (e) => {
        const msg = JSON.parse(e.data);
        if (msg.id === 3) {
            console.log('Properties Table Diagnosis:');
            console.log(JSON.stringify(msg.result.result.value, null, 2));
            chrome.kill();
            process.exit(0);
        }
    };

    ws.send(JSON.stringify({
        id: 3,
        method: 'Runtime.evaluate',
        params: { expression: code, returnByValue: true }
    }));
}

run().catch(console.error);
