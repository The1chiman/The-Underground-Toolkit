/*
 * PHP sign-up and sign-in forms in a real browser, against the real process.php and login_process.php
 * (served with the SQLite test database, see tests/README.md). Run: node tests/browser/php-forms.mjs URL
 */
import { spawn } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
const base = process.argv[2] || 'http://127.0.0.1:8099';
const JQ = ['/usr/share/javascript/jquery/jquery.min.js'].filter(existsSync).map((p) => readFileSync(p))[0];
// SweetAlert stand-in: records the dialog and resolves as if OK was pressed
const SWAL = Buffer.from(`window.Swal={fire:function(a,b,c){var o=typeof a==='object'?a:{title:a,text:b,icon:c};window.__dialogs=(window.__dialogs||[]).concat([o.icon+': '+o.text]);return Promise.resolve({isConfirmed:true});}};`);
const port = 9700 + Math.floor(Math.random() * 50);
const chrome = spawn('google-chrome', ['--headless=new', '--no-sandbox', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=/tmp/cdp-forms${port}`, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
for (let i = 0; i < 50; i++) { try { await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(); break; } catch { await sleep(200); } }
const tgt = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
const ws = new WebSocket(tgt.webSocketDebuggerUrl); await new Promise((r) => ws.onopen = r);
let id = 0; const pend = new Map(); const errors = [];
const send = (m, p = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); return; }
  if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description?.split('\n')[0]);
  if (m.method === 'Fetch.requestPaused') {
    const { requestId, request } = m.params;
    if (request.url.includes('.php') && m.params.responseStatusCode) {
      send('Fetch.getResponseBody', { requestId }).then((r) => {
        if (!r.result) { send('Fetch.continueRequest', { requestId }); return; }   // redirects have no body
        const html = Buffer.from(r.result.body, r.result.base64Encoded ? 'base64' : 'utf8').toString().replace(/ integrity="[^"]+" crossorigin="anonymous"/g, '');
        send('Fetch.fulfillRequest', { requestId, responseCode: m.params.responseStatusCode, responseHeaders: m.params.responseHeaders, body: Buffer.from(html).toString('base64') });
      });
      return;
    }
    const body = request.url.includes('jquery') ? JQ : SWAL;
    send('Fetch.fulfillRequest', { requestId, responseCode: 200, responseHeaders: [{ name: 'Content-Type', value: 'application/javascript' }], body: Buffer.from(body).toString('base64') });
  }
};
const ev = async (x) => (await send('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true })).result?.result?.value;
const go = async (u) => { await send('Page.navigate', { url: `${base}/${u}` }); await sleep(900); };
await send('Page.enable'); await send('Runtime.enable');
await send('Fetch.enable', { patterns: [{ urlPattern: '*code.jquery.com*' }, { urlPattern: '*cdn.jsdelivr.net*' }, { urlPattern: '*/php/*.php*', requestStage: 'Response' }] });
const email = `php${Date.now()}@example.com`;
const out = {};
const fill = (f) => Object.entries(f).map(([k, v]) => `document.getElementById('${k}').value=${JSON.stringify(v)};`).join('');

await go('php/signup.php');
await ev(fill({ fullName: '  Bea   Cruz ', email: ' ' + email.toUpperCase(), password: 'secret123', conPassword: 'different' }) + `document.getElementById('signupForm').requestSubmit(); 1`); await sleep(400);
out['sign-up, passwords differ'] = await ev(`(window.__dialogs||[]).join(' / ') + ' | confirm invalid=' + document.getElementById('conPassword').getAttribute('aria-invalid')`);
await ev(`window.__dialogs=[];` + fill({ conPassword: 'secret123' }) + `document.getElementById('signupForm').requestSubmit(); 1`); await sleep(1200);
out['sign-up, valid'] = await ev(`location.pathname + ' | ' + (window.__dialogs||[]).join(' / ')`);
await go('php/signup.php');
await ev(fill({ fullName: 'Bea', email, password: 'secret123', conPassword: 'secret123' }) + `document.getElementById('signupForm').requestSubmit(); 1`); await sleep(1200);
out['sign-up, same email again'] = await ev(`location.pathname + ' | ' + (window.__dialogs||[]).join(' / ')`);

await go('php/login.php');
await ev(fill({ email, password: 'wrongpass' }) + `document.getElementById('loginForm').requestSubmit(); 1`); await sleep(1000);
out['sign-in, wrong password'] = await ev(`(window.__dialogs||[]).join(' / ') + ' | button=' + document.querySelector('.btn-signin').textContent + ' | email invalid=' + document.getElementById('email').getAttribute('aria-invalid')`);
await ev(`window.__dialogs=[];` + fill({ email: ' ' + email.toUpperCase() + ' ', password: 'secret123' }) + `document.getElementById('loginForm').requestSubmit(); 1`); await sleep(1500);
out['sign-in, correct'] = await ev(`location.pathname + ' | ' + (document.querySelector('.user-info h2')||{}).textContent`);
out['nav when signed in'] = await ev(`[...document.querySelectorAll('.top nav a, .top nav button')].map(a=>a.textContent).join(', ')`);
await ev(`document.querySelector('.top nav .nav-logout button').click(); 1`); await sleep(1000);
out['after logout'] = await ev(`location.pathname + ' | nav: ' + [...document.querySelectorAll('.top nav a, .top nav button')].map(a=>a.textContent).join(', ')`);
out['JS errors'] = errors.join(' | ') || 'none';
console.log(JSON.stringify(out, null, 1));
ws.close(); chrome.kill(); process.exit(0);
