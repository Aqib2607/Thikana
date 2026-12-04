const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const CHROME_PATH = "C:\\Users\\Elightbook 840\\.cache\\hyperframes\\chrome\\chrome-headless-shell\\win64-152.0.7977.30\\chrome-headless-shell-win64\\chrome-headless-shell.exe";
const PORT = 9223;

async function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function run() {
  const chrome = spawn(CHROME_PATH, [
    `--remote-debugging-port=${PORT}`,
    '--headless',
    '--disable-gpu',
    '--no-sandbox',
    '--hide-scrollbars',
    'http://localhost:8080/'
  ], { stdio: 'ignore' });

  console.log('Chrome headless launched on port', PORT);
  await sleep(2500);

  try {
    const listRes = await fetch(`http://127.0.0.1:${PORT}/json`);
    const tabs = await listRes.json();
    console.log('Open tabs:', tabs.length);
    const target = tabs.find(t => t.type === 'page') || tabs[0];
    if (!target) throw new Error('No target page found');

    const ws = new WebSocket(target.webSocketDebuggerUrl);
    let msgId = 1;
    const callbacks = new Map();

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.id && callbacks.has(data.id)) {
        const { resolve, reject } = callbacks.get(data.id);
        callbacks.delete(data.id);
        if (data.error) reject(data.error);
        else resolve(data.result);
      }
    };

    await new Promise((res, rej) => {
      ws.onopen = res;
      ws.onerror = rej;
    });
    console.log('Connected to CDP');

    function send(method, params = {}) {
      return new Promise((resolve, reject) => {
        const id = msgId++;
        callbacks.set(id, { resolve, reject });
        ws.send(JSON.stringify({ id, method, params }));
      });
    }

    await send('Page.enable');
    await send('DOM.enable');
    
    // Set Mobile Viewport (412x915 @ 2x DPR for ultra-crisp Retina shots)
    await send('Emulation.setDeviceMetricsOverride', {
      width: 412,
      height: 915,
      deviceScaleFactor: 2,
      mobile: true
    });

    await sleep(2000); // let React render

    const outDir = path.join(__dirname, 'composition', 'assets', 'images');
    fs.mkdirSync(outDir, { recursive: true });

    // 1. Hero Shot (Scroll 0)
    console.log('Capturing Hero shot...');
    let shot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'mobile-hero.png'), Buffer.from(shot.data, 'base64'));

    // 2. Properties Feed Shot (Scroll to ~750)
    console.log('Capturing Properties feed...');
    await send('Runtime.evaluate', { expression: 'window.scrollTo(0, 780);' });
    await sleep(1000);
    shot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'mobile-properties.png'), Buffer.from(shot.data, 'base64'));

    // 3. Inspection Checklist Shot (Scroll to ~1600)
    console.log('Capturing Inspection checklist...');
    await send('Runtime.evaluate', { expression: 'window.scrollTo(0, 1600);' });
    await sleep(1000);
    shot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'mobile-inspection.png'), Buffer.from(shot.data, 'base64'));

    // 4. Landlord / Inquiry Shot (Scroll to ~2400)
    console.log('Capturing Landlord section...');
    await send('Runtime.evaluate', { expression: 'window.scrollTo(0, 2400);' });
    await sleep(1000);
    shot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'mobile-landlord.png'), Buffer.from(shot.data, 'base64'));

    console.log('All 4 mobile views captured successfully at 2x Retina resolution!');
    ws.close();
  } catch (err) {
    console.error('CDP Error:', err);
  } finally {
    chrome.kill();
  }
}

run();
