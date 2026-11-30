import { spawn } from 'child_process';

async function inspect() {
    try {
        const targets = await fetch('http://127.0.0.1:9223/json').then(r => r.json());
        const pageTarget = targets.find(t => t.type === 'page') || targets[0];
        if (!pageTarget) {
            console.log('No Chrome target on 9223');
            return;
        }
        const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
        ws.onopen = () => {
            ws.send(JSON.stringify({
                id: 1,
                method: 'Runtime.evaluate',
                params: {
                    expression: `(() => {
                        const widgets = document.querySelectorAll('.fi-widget, .fi-wi');
                        const widgetInfos = Array.from(widgets).map(w => ({
                            classes: w.className,
                            tag: w.tagName,
                            width: w.getBoundingClientRect().width,
                            height: w.getBoundingClientRect().height,
                            top: w.getBoundingClientRect().top
                        }));
                        const grid = document.querySelector('.fi-widgets-grid') || document.querySelector('[class*="grid"]');
                        return {
                            count: widgets.length,
                            widgetInfos,
                            gridClasses: grid ? grid.className : 'no grid'
                        };
                    })()`,
                    returnByValue: true
                }
            }));
        };
        ws.onmessage = (e) => {
            const data = JSON.parse(e.data);
            console.log(JSON.stringify(data.result?.result?.value, null, 2));
            ws.close();
        };
    } catch (err) {
        console.error('Error:', err.message);
    }
}
inspect();
