/*
 * Browser speed tests (rules 04 and 05). Needs Google Chrome and the site served locally, for example:
 *   TEST_DB=/tmp/uitk-browser.sqlite php -S 127.0.0.1:8099 -d include_path=tests/php -t .
 *   node tests/browser/speed.mjs http://127.0.0.1:8099 [out.json]
 * jQuery and SweetAlert2 normally come from CDNs; here they are served from local stand-ins, and
 * update_progress.php answers through a stub with set delays so timing and ordering are repeatable.
 */
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const base = process.argv[2] || 'http://127.0.0.1:8099';
const outFile = process.argv[3];
const JQ_PATHS = ['/usr/share/javascript/jquery/jquery.min.js'];
const JQ = JQ_PATHS.filter(existsSync).map(p => readFileSync(p))[0];
const SWAL = Buffer.from(`window.Swal={fire:function(){var d=document.createElement('div');d.className='swal2-container';document.body.appendChild(d);return new Promise(function(){});}};`);
const port = 9600 + Math.floor(Math.random() * 50);
const chrome = spawn('google-chrome', ['--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${port}`, `--user-data-dir=/tmp/cdp-speed${port}`, 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
for (let i = 0; i < 50; i++) { try { await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(); break; } catch { await sleep(200); } }
const tgt = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
const ws = new WebSocket(tgt.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const pend = new Map(); let images = new Map(); let progressPlan = [];
const send = (m, p = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
ws.onmessage = e => {
  const m = JSON.parse(e.data);
  if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); return; }
  if (m.method === 'Network.requestWillBeSent' && m.params.type === 'Image') images.set(m.params.requestId, { url: m.params.request.url.split('/').pop(), bytes: 0 });
  if (m.method === 'Network.loadingFinished' && images.has(m.params.requestId)) images.get(m.params.requestId).bytes = m.params.encodedDataLength;
  if (m.method === 'Fetch.requestPaused') {
    const { requestId, request } = m.params; const u = request.url;
    const ok = (body, type, delay = 0) => setTimeout(() => send('Fetch.fulfillRequest', { requestId, responseCode: 200, responseHeaders: [{ name: 'Content-Type', value: type }], body: Buffer.from(body).toString('base64') }), delay);
    if (u.includes('jquery') && JQ) ok(JQ, 'application/javascript');
    else if (u.includes('sweetalert2')) ok(SWAL, 'application/javascript');
    else if (u.includes('update_progress.php') && !m.params.responseStatusCode) { const next = progressPlan.shift() || { delay: 300, body: '{"status":"success","progress":25}' }; ok(next.body, 'text/html', next.delay); }

    else if (request.url.includes('.php') && m.params.responseStatusCode) {
      send('Fetch.getResponseBody', { requestId }).then((r) => {
        if (!r.result) { send('Fetch.continueRequest', { requestId }); return; }   // redirects have no body
        const html = Buffer.from(r.result.body, r.result.base64Encoded ? 'base64' : 'utf8').toString().replace(/ integrity="[^"]+" crossorigin="anonymous"/g, '');
        send('Fetch.fulfillRequest', { requestId, responseCode: m.params.responseStatusCode, responseHeaders: m.params.responseHeaders, body: Buffer.from(html).toString('base64') });
      });
    }
    else send('Fetch.continueRequest', { requestId });
  }
};
const ev = async x => { const r = await send('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }); return r.result?.exceptionDetails ? 'EXC ' + r.result.exceptionDetails.exception?.description : r.result?.result?.value; };
await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Fetch.enable', { patterns: [{ urlPattern: '*code.jquery.com*' }, { urlPattern: '*cdn.jsdelivr.net*' }, { urlPattern: '*update_progress.php*' }, { urlPattern: '*/php/*.php*', requestStage: 'Response' }] });

const out = { images: {}, optimistic: {} };
const sum = list => ({ count: list.length, kb: Math.round(list.reduce((a, b) => a + b.bytes, 0) / 1024), files: list.map(i => i.url) });

// ---------- Rule 04: images requested on first load, then after scrolling to the bottom ----------
const PAGES = ['index.html', 'home.html', 'resources.html', 'about.html', 'dashboard.html', 'learning.html?subject=201', 'login.html',
               'php/home.php', 'php/resources.php', 'php/about.php', 'php/learning.php'];
for (const [mode, w, h] of [['desktop', 1280, 900], ['mobile', 390, 844]]) {
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: mode === 'mobile' });
  for (const page of PAGES) {
    images = new Map();
    await send('Page.navigate', { url: `${base}/${page}` }); await sleep(1200);
    const first = sum([...images.values()]);
    const shift = await ev(`new Promise(r=>{let cls=0; new PerformanceObserver(l=>{for(const e of l.getEntries()) if(!e.hadRecentInput) cls+=e.value}).observe({type:'layout-shift',buffered:true}); setTimeout(()=>r(Math.round(cls*1000)/1000),50)})`);
    await ev(`(async()=>{for(let y=0;y<document.body.scrollHeight;y+=400){scrollTo(0,y);await new Promise(r=>setTimeout(r,60));}})()`); await sleep(700);
    const all = sum([...images.values()]);
    const missingSize = await ev(`[...document.images].filter(i=>!i.getAttribute('width')||!i.getAttribute('height')).length + ' of ' + document.images.length`);
    out.images[`${page} (${mode})`] = { firstLoad: first.count, firstKB: first.kb, afterScroll: all.count, afterScrollKB: all.kb, layoutShift: shift, imagesWithoutSize: missingSize };
  }
}

// ---------- Rule 05: tap-to-change on every eligible action ----------
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
const tap = (btnSel, textSel) => `new Promise(res=>{const b=document.querySelector(${JSON.stringify(btnSel)}); const t=document.querySelector(${JSON.stringify(textSel)});
  const b0=b.textContent, t0=t?t.textContent:''; const s=performance.now(); let bt=null, tt=null;
  const chk=()=>{const n=performance.now(); if(bt===null&&b.textContent!==b0) bt=Math.round(n-s); if(tt===null&&t&&t.textContent!==t0) tt=Math.round(n-s);
    if(n-s<2000&&(bt===null||tt===null)) requestAnimationFrame(chk); else res({buttonChangedMs:bt, progressTextChangedMs:tt});};
  b.click(); requestAnimationFrame(chk);})`;

// static site: mark as done / undo (stored in the browser)
await send('Page.navigate', { url: `${base}/learning.html?subject=203` }); await sleep(900);
await ev('localStorage.clear(); location.reload(); 1'); await sleep(900);
out.optimistic['static: mark part done'] = await ev(tap('.mark-done-btn[data-part="1"]', '#subject-progress'));
out.optimistic['static: undo part'] = await ev(tap('.mark-done-btn[data-part="1"]', '#subject-progress'));

// PHP: mark as done, server answers after 600 ms
progressPlan = [{ delay: 600, body: '{"status":"success","progress":25}' }];
await send('Page.navigate', { url: `${base}/php/learning.php` }); await sleep(1200);
out.optimistic['php: mark part done (server 600 ms)'] = await ev(tap('.mark-done-btn[data-part=\'1\'], .learning-block[data-card-id="1"] .mark-done-btn', '#subject-progress'));
await sleep(800);
out.optimistic['php: after server confirms'] = await ev(`document.querySelector('#subject-progress').textContent + ' | ' + document.querySelector('.learning-block[data-card-id="1"] .mark-done-btn').textContent.trim()`);

// PHP: failure rolls back
progressPlan = [{ delay: 400, body: 'Connection failed' }];
await send('Page.navigate', { url: `${base}/php/learning.php` }); await sleep(1200);
await ev(`document.querySelector('.learning-block[data-card-id="2"] .mark-done-btn').click(); 1`); await sleep(900);
out.optimistic['php: failed request rolls back'] = await ev(`document.querySelector('#subject-progress').textContent + ' | ' + document.querySelector('.learning-block[data-card-id="2"] .mark-done-btn').textContent.trim() + ' | disabled=' + document.querySelector('.learning-block[data-card-id="2"] .mark-done-btn').disabled + ' | error shown=' + !!document.querySelector('.swal2-container')`);

// PHP: two quick taps whose answers arrive in the wrong order (first answer is slower)
progressPlan = [{ delay: 900, body: '{"status":"success","progress":25}' }, { delay: 200, body: '{"status":"success","progress":50}' }];
await send('Page.navigate', { url: `${base}/php/learning.php` }); await sleep(1200);
await ev(`document.querySelector('.learning-block[data-card-id="1"] .mark-done-btn').click(); setTimeout(()=>document.querySelector('.learning-block[data-card-id="2"] .mark-done-btn').click(), 50); 1`);
await sleep(1500);
out.optimistic['php: out-of-order answers, final progress text (should be 50%)'] = await ev(`document.querySelector('#subject-progress').textContent`);

console.log(JSON.stringify(out, null, 1));
if (outFile) writeFileSync(outFile, JSON.stringify(out, null, 1));
ws.close(); chrome.kill(); process.exit(0);
