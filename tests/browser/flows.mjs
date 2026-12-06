// Click-through of the static site (lessons, progress, sign-up, sign-in, log out, delete). Run: node tests/browser/flows.mjs http://127.0.0.1:8099
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const base = process.argv[2] || "http://127.0.0.1:8099", shots = process.argv[3] || "/tmp";
const port = 9500 + Math.floor(Math.random()*50);
const chrome = spawn('google-chrome', ['--headless=new','--no-sandbox','--disable-gpu','--hide-scrollbars',`--remote-debugging-port=${port}`,`--user-data-dir=/tmp/cdp-e2e${port}`,'about:blank'], {stdio:'ignore'});
const sleep = ms => new Promise(r => setTimeout(r, ms));
for (let i=0;i<50;i++){ try { await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(); break; } catch { await sleep(200); } }
const tgt = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, {method:'PUT'})).json();
const ws = new WebSocket(tgt.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id=0; const pend=new Map(); const errors=[];
const send=(m,p={})=>new Promise(r=>{const i=++id;pend.set(i,r);ws.send(JSON.stringify({id:i,method:m,params:p}));});
ws.onmessage=e=>{const m=JSON.parse(e.data); if(m.id&&pend.has(m.id)){pend.get(m.id)(m);pend.delete(m.id);return;}
  if(m.method==='Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description?.split('\n')[0] || m.params.exceptionDetails.text);
  if(m.method==='Runtime.consoleAPICalled' && m.params.type==='error') errors.push('console.error: '+JSON.stringify(m.params.args.map(a=>a.value)));
  if(m.method==='Log.entryAdded' && m.params.entry.level==='error') errors.push('log: '+m.params.entry.text+' '+(m.params.entry.url||''));};
const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true}); if(r.result?.exceptionDetails) return 'EXC: '+r.result.exceptionDetails.exception?.description; return r.result?.result?.value;};
const go=async u=>{await send('Page.navigate',{url:base+'/'+u}); await sleep(700);};
const shot=async(n,w=1280,h=900)=>{await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:w<500}); await sleep(150); const r=await send('Page.captureScreenshot',{format:'png'}); writeFileSync(`${shots}/${n}.png`,Buffer.from(r.result.data,'base64'));};
await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');
await send('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false});
const R={}; const ok=(k,v)=>{R[k]=v;};

for (const p of ['index.html','home.html','resources.html','dashboard.html','about.html','login.html','signup.html','terms.html','privacy.html','learning.html?subject=201']) { await go(p); }
ok('JS errors while loading all 10 static pages', errors.splice(0).join(' | ') || 'none');

await go('home.html'); ok('home: featured cards', await ev('document.querySelectorAll("#featured-topics .card").length'));
await go('resources.html'); ok('resources: topic cards', await ev('document.querySelectorAll("#all-topics .card").length'));
await go('learning.html?subject=201'); await shot('lesson_top');
ok('learning 201: parts / code blocks / source links', await ev('[document.querySelectorAll(".card.lesson").length, document.querySelectorAll(".lesson-code").length, document.querySelectorAll(".lesson-sources a").length].join(" / ")'));
await ev('document.querySelector(".mark-done-btn[data-part=\'1\']").click(); 1');
ok('after marking part 1', await ev('document.getElementById("subject-progress").textContent + " | button: " + document.querySelector(".mark-done-btn[data-part=\'1\']").textContent + " pressed=" + document.querySelector(".mark-done-btn[data-part=\'1\']").getAttribute("aria-pressed")'));
await ev('document.querySelector(".mark-done-btn[data-part=\'2\']").click(); document.querySelector(".mark-done-btn[data-part=\'2\']").click(); 1');
ok('part 2 marked then undone', await ev('document.getElementById("subject-progress").textContent'));
await go('learning.html?subject=201'); ok('after reload (persisted)', await ev('document.getElementById("subject-progress").textContent'));
await ev('document.querySelector("#part-2").scrollIntoView(); 1'); await shot('lesson_part2');
await go('learning.html?subject=999'); ok('unknown topic', await ev('document.querySelector("#lesson-root h2").textContent'));
await go('dashboard.html'); ok('dashboard as guest', await ev('document.getElementById("dashboard-greeting").textContent + " | " + document.getElementById("dashboard-summary").textContent + " | " + document.querySelector("#dashboard-continue a").textContent'));
await shot('dashboard_guest');

// sign up: validation then success
await go('signup.html');
await ev(`(()=>{const f=document.getElementById('signupForm'); f.fullName.value='  Ana   Reyes '; f.email.value=' ANA@Example.com'; f.password.value='short'; f.conPassword.value='short'; f.requestSubmit(); return 1})()`); await sleep(300);
ok('signup short password', await ev('document.querySelector(".form-message").textContent + " | invalid=" + document.getElementById("password").getAttribute("aria-invalid")'));
await shot('signup_error');
await ev(`(()=>{const f=document.getElementById('signupForm'); f.password.value='longenough1'; f.conPassword.value='different1'; f.requestSubmit(); return 1})()`); await sleep(300);
ok('signup mismatch', await ev('document.querySelector(".form-message").textContent'));
await ev(`(()=>{const f=document.getElementById('signupForm'); f.conPassword.value='longenough1'; f.requestSubmit(); return 1})()`); await sleep(4000);
ok('after signup: page', await ev('location.pathname + " | " + document.getElementById("dashboard-greeting").textContent + " | " + document.getElementById("dashboard-summary").textContent'));
ok('stored user (no plain password)', await ev(`(()=>{const u=JSON.parse(localStorage.getItem('uitk:v1:users')); const a=u['ana@example.com']; return Object.keys(a).join(',') + ' | hash length ' + a.hash.length + ' | contains password? ' + JSON.stringify(u).includes('longenough1')})()`));
ok('nav link when signed in', await ev('document.querySelector(".top nav a[href=\'login.html\']").textContent'));
await shot('dashboard_signed_in');
await ev('document.querySelector(".top nav a[href=\'login.html\']").click(); 1'); await sleep(800);
ok('after log out', await ev('location.pathname + " | nav: " + document.querySelector(".top nav a[href=\'login.html\']").textContent'));

// login
await go('login.html');
await ev(`(()=>{const f=document.getElementById('loginForm'); f.email.value='ana@example.com'; f.password.value='wrongpass'; f.requestSubmit(); return 1})()`); await sleep(3000);
ok('login wrong password', await ev('document.querySelector(".form-message").textContent + " | button: " + document.querySelector(".btn-signin").textContent'));
await shot('login_error');
await ev(`(()=>{const f=document.getElementById('loginForm'); f.email.value=' Ana@Example.com '; f.password.value='longenough1'; f.requestSubmit(); return 1})()`); await sleep(4000);
ok('login correct', await ev('location.pathname + " | " + document.getElementById("dashboard-greeting").textContent + " | " + document.getElementById("dashboard-summary").textContent.slice(0,40)'));

// duplicate signup
await go('signup.html');
await ev(`(()=>{const f=document.getElementById('signupForm'); f.fullName.value='Ana'; f.email.value='ana@example.com'; f.password.value='longenough1'; f.conPassword.value='longenough1'; f.requestSubmit(); return 1})()`); await sleep(1200);
ok('duplicate signup', await ev('document.querySelector(".form-message").textContent'));

// delete account
await go('dashboard.html'); await ev('window.confirm=()=>true; document.getElementById("clear-data").click(); 1'); await sleep(900);
ok('after delete', await ev('document.getElementById("dashboard-greeting").textContent + " | " + document.getElementById("dashboard-summary").textContent + " | users=" + localStorage.getItem("uitk:v1:users")'));

await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
await go('learning.html?subject=207'); await ev('toggleMenu(),1'); await sleep(100); ok('mobile menu on lesson page', await ev('document.querySelector(".hamburger").getAttribute("aria-expanded")')); await ev('toggleMenu(),1');
await ev('document.querySelector("#part-1 .lesson-code").scrollIntoView({block:"center"}),1'); await shot('lesson_mobile',390,844);
ok('JS errors during the whole run', errors.join(' | ') || 'none');
console.log(JSON.stringify(R,null,1));
ws.close(); chrome.kill(); process.exit(0);
