import { spawn } from 'child_process';
import http from 'http';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const USER_DATA = path.resolve('C:\\Users\\qeema\\.gemini\\antigravity\\scratch\\chrome_qa_profile');

async function run() {
    console.log('Launching Chrome with remote debugging on port 9222...');
    const chrome = spawn(CHROME_PATH, [
        '--headless=new',
        '--disable-gpu',
        '--remote-debugging-port=9222',
        `--user-data-dir=${USER_DATA}`,
        '--no-first-run',
        '--no-default-browser-check',
        'about:blank'
    ]);

    await new Promise(r => setTimeout(r, 1500));

    // Get WebSocket debugger URL from http://127.0.0.1:9222/json/version
    const versionRes = await fetch('http://127.0.0.1:9222/json/version').then(r => r.json());
    console.log('Chrome connected. Browser:', versionRes.Browser);
    console.log('WebSocket Debugger URL:', versionRes.webSocketDebuggerUrl);

    chrome.kill();
    console.log('Chrome stopped cleanly.');
}

run().catch(console.error);
