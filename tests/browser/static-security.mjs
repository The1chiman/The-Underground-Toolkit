/*
 * Browser security checks: no Content-Security-Policy violations on any page (static and PHP),
 * HTML in a name cannot run on the static site, and old static accounts get the stronger password hash.
 *   node tests/browser/static-security.mjs http://127.0.0.1:8099
 */
import { spawn } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
const base = process.argv[2] || 'http://127.0.0.1:8099';
const JQ = ['/usr/share/javascript/jquery/jquery.min.js'].filter(existsSync).map((p) => readFileSync(p))[0];
const SWAL = Buffer.from(`window.Swal={fire:function(){return Promise.resolve({isConfirmed:false});}};`);
const port = 9800 + Math.floor(Math.random() * 50);
const chrome = spawn('google-chrome', ['--headless=new', '--no-sandbox', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=/tmp/cdp-sec${port}`, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
for (let i = 0; i < 50; i++) { try { await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(); break; } catch { await sleep(200); } }
const tgt = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
const ws = new WebSocket(tgt.webSocketDebuggerUrl); await new Promise((r) => ws.onopen = r);
let id = 0; const pend = new Map(); let console_ = [];
const send = (m, p = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); return; }
  if (m.method === 'Log.entryAdded' && /Content Security Policy|Refused to/i.test(m.params.entry.text)) console_.push(m.params.entry.text.slice(0, 160));
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') console_.push(JSON.stringify(m.params.args.map((a) => a.value)).slice(0, 160));
  if (m.method === 'Runtime.exceptionThrown') console_.push('exception: ' + (m.params.exceptionDetails.exception?.description || '').split('\n')[0]);
  if (m.method === 'Fetch.requestPaused') {
    const { requestId, request } = m.params;
    if (request.url.includes('.php') && m.params.responseStatusCode) {   // test stand-in jQuery has different bytes: drop integrity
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
await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');
await send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__csp=[];document.addEventListener('securitypolicyviolation',e=>window.__csp.push(e.violatedDirective+' '+(e.blockedURI||'inline')));` });
await send('Fetch.enable', { patterns: [{ urlPattern: '*code.jquery.com*' }, { urlPattern: '*cdn.jsdelivr.net*' }, { urlPattern: '*/php/*.php*', requestStage: 'Response' }] });
let failures = 0; const out = [];
const check = (name, ok, detail = '') => { if (!ok) failures++; out.push(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  (' + detail + ')' : ''}`); };

const pages = ['index.html', 'home.html', 'resources.html', 'dashboard.html', 'learning.html?subject=203', 'about.html', 'login.html', 'signup.html', 'terms.html', 'privacy.html',
  'php/index.php', 'php/home.php', 'php/resources.php', 'php/learning.php', 'php/about.php', 'php/login.php', 'php/signup.php', 'php/terms.php', 'php/privacy.php'];
for (const page of pages) {
  console_ = [];
  await send('Page.navigate', { url: `${base}/${page}` }); await sleep(900);
  await ev(`document.querySelector('.hamburger') && document.querySelector('.hamburger').click(); 1`);
  const v = await ev('JSON.stringify(window.__csp||[])');
  const bars = await ev(`[...document.querySelectorAll('[data-progress]')].every(b => b.style.width === b.getAttribute('data-progress') + '%')`);
  const menu = await ev(`!document.querySelector('.hamburger') || document.querySelector('.hamburger').getAttribute('aria-expanded') === 'true'`);
  check(`${page}: no CSP violations, menu works, progress bars sized`, v === '[]' && console_.length === 0 && bars && menu, v !== '[]' ? v : console_.join(' | ') || `bars=${bars} menu=${menu}`);
}

// XSS on the static site: a name full of HTML is shown as text
await send('Page.navigate', { url: `${base}/signup.html` }); await sleep(800);
await ev(`localStorage.clear(); 1`);
await ev(`(()=>{const f=document.getElementById('signupForm'); f.fullName.value='<img src=x onerror="window.__pwned=1">'; f.email.value='xss@example.com'; f.password.value='secret123'; f.conPassword.value='secret123'; f.requestSubmit(); return 1})()`);
await sleep(3500);
const greet = await ev(`document.getElementById('dashboard-greeting') ? document.getElementById('dashboard-greeting').textContent : location.pathname`);
check('static: HTML in a name is shown as text, never run', greet.includes('<img src=x') && (await ev('!window.__pwned && !document.querySelector("#dashboard-greeting img")')), greet);
check('static: new accounts use 600,000 PBKDF2 rounds', (await ev(`JSON.parse(localStorage.getItem('uitk:v1:users'))['xss@example.com'].iterations`)) === 600000);

// An account saved by the old code (150,000 rounds, no "iterations" field) still signs in and is upgraded
await ev(`(async()=>{const enc=new TextEncoder(); const salt='00112233445566778899aabbccddeeff';
  const key=await crypto.subtle.importKey('raw',enc.encode('oldpass123'),'PBKDF2',false,['deriveBits']);
  const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:new Uint8Array(salt.match(/.{2}/g).map(h=>parseInt(h,16))),iterations:150000,hash:'SHA-256'},key,256);
  const hash=[...new Uint8Array(bits)].map(b=>b.toString(16).padStart(2,'0')).join('');
  const u=JSON.parse(localStorage.getItem('uitk:v1:users')); u['old@example.com']={name:'Old User',email:'old@example.com',salt,hash,created:'2026-01-01'};
  localStorage.setItem('uitk:v1:users',JSON.stringify(u)); localStorage.removeItem('uitk:v1:session'); return 1})()`);
await send('Page.navigate', { url: `${base}/login.html` }); await sleep(800);
await ev(`(()=>{const f=document.getElementById('loginForm'); f.email.value='old@example.com'; f.password.value='oldpass123'; f.requestSubmit(); return 1})()`);
await sleep(3500);
const upgraded = await ev(`(()=>{const a=JSON.parse(localStorage.getItem('uitk:v1:users'))['old@example.com']; return location.pathname+' | iterations='+a.iterations+' | salt changed='+(a.salt!=='00112233445566778899aabbccddeeff')})()`);
check('static: old 150,000-round account signs in and is upgraded', upgraded === '/dashboard.html | iterations=600000 | salt changed=true', upgraded);

console.log(out.join('\n'));
console.log(failures ? `\n${failures} FAILED` : '\nAll browser security checks passed');
ws.close(); chrome.kill(); process.exit(failures ? 1 : 0);
