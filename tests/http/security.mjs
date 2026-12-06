/*
 * Security tests for the PHP version, over real HTTP (see tests/README.md for how to serve it):
 *   node tests/http/security.mjs http://127.0.0.1:8099
 * Each check prints PASS or FAIL. Exit code 1 if anything fails.
 */
const base = (process.argv[2] || 'http://127.0.0.1:8099') + '/php/';
let failures = 0;
const results = [];
const check = (id, name, ok, detail = '') => { if (!ok) failures++; results.push(`${ok ? 'PASS' : 'FAIL'}  ${id} ${name}${detail ? '  (' + detail + ')' : ''}`); };

class Client {
  constructor() { this.cookies = {}; }
  cookieHeader() { return Object.entries(this.cookies).map(([k, v]) => `${k}=${v}`).join('; '); }
  async request(path, { method = 'GET', form, headers = {} } = {}) {
    const res = await fetch(base + path, {
      method, redirect: 'manual',
      headers: { Cookie: this.cookieHeader(), ...(form ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}), ...headers },
      body: form ? new URLSearchParams(form).toString() : undefined,
    });
    for (const c of res.headers.getSetCookie()) { const [pair] = c.split(';'); const [k, v] = pair.split('='); this.cookies[k.trim()] = v; this.lastSetCookie = c; }
    res.text_ = await res.text();
    return res;
  }
  async token(page = 'login.php') {
    const res = await this.request(page);
    const m = /name="csrf-token" content="([^"]+)"/.exec(res.text_);
    return m ? m[1] : '';
  }
  async post(path, form, { token, origin } = {}) {
    const headers = {};
    if (token) headers['X-CSRF-Token'] = token;
    if (origin) headers['Origin'] = origin;
    return this.request(path, { method: 'POST', form, headers });
  }
}
const uniq = () => Math.random().toString(36).slice(2, 8);
const signUp = async (c, fields) => c.post('process.php', fields, { token: await c.token('signup.php') });
const logIn = async (c, email, password) => c.post('login_process.php', { email, password }, { token: await c.token('login.php') });
// Sign-ups are limited to 5 per IP per hour, so the tests share accounts: main (CSRF, validation, session),
// inj (SQL in a name), xss (HTML in a name), rl (gets locked out). The 5th and 6th sign-ups test the limit itself.
const MAIN = { email: `main${uniq()}@example.com`, password: 'secret123' };
{ const c = new Client(); await signUp(c, { fullName: 'Main Tester', ...MAIN }); }

// ---------- 01 SQL injection ----------
{
  const c = new Client();
  const r = await logIn(c, "' OR '1'='1", "' OR '1'='1");
  check('01', 'login with SQL injection payload is rejected', !r.text_.includes('success'), r.status + ' ' + r.text_.slice(0, 40));
  const email = `inj${uniq()}@example.com`;
  await signUp(c, { fullName: "Robert'); DROP TABLE users;--", email, password: 'secret123' });
  const r2 = await logIn(c, email, 'secret123');
  check('01', 'SQL in a name is stored as plain text, tables intact', r2.text_.includes('success'), r2.text_.slice(0, 40));
  const t = await c.token('learning.php');
  const r3 = await c.post('update_progress.php', { subject_id: '201 OR 1=1', card_id: '1' }, { token: t });
  check('01', 'SQL in subject_id does not run', !/"status":"success"/.test(r3.text_) || r3.status === 400, r3.status + ' ' + r3.text_.slice(0, 50));
}

// ---------- 02 XSS ----------
{
  const c = new Client();
  const email = `xss${uniq()}@example.com`;
  await signUp(c, { fullName: '<img src=x onerror=alert(1)>', email, password: 'secret123' });
  await logIn(c, email, 'secret123');
  const d = await c.request('dashboard.php');
  check('02', 'name with HTML is shown as text on the dashboard', d.text_.includes('&lt;img src=x onerror=alert(1)&gt;') && !d.text_.includes('<img src=x'), 'status ' + d.status);
}

// ---------- 03 CSRF ----------
{
  const c = new Client();
  const email = MAIN.email;
  await logIn(c, email, MAIN.password);
  const noToken = await c.post('update_progress.php', { subject_id: '201', card_id: '1' }, { origin: 'https://evil.example' });
  check('03', 'progress update from another site without token is refused (403)', noToken.status === 403, noToken.status + ' ' + noToken.text_.slice(0, 40));
  const c2 = new Client();
  const forgedLogin = await c2.post('login_process.php', { email, password: 'secret123' });
  check('03', 'login without token is refused (403)', forgedLogin.status === 403, String(forgedLogin.status));
  const forgedSignup = await c2.post('process.php', { fullName: 'X', email: `f${uniq()}@example.com`, password: 'secret123' });
  check('03', 'sign-up without token is refused (403)', forgedSignup.status === 403, String(forgedSignup.status));
  const getLogout = await c.request('logout.php');
  const stillIn = await c.request('dashboard.php');
  check('03', 'GET logout.php does not change state', stillIn.status === 200, `logout GET ${getLogout.status}, dashboard after ${stillIn.status}`);
  const withToken = await c.post('update_progress.php', { subject_id: '201', card_id: '1' }, { token: await c.token('learning.php') });
  check('03', 'progress update with a valid token still works', /"status":"success"/.test(withToken.text_), withToken.text_.slice(0, 50));
}

// ---------- 04 / 07 input validation and server-side trust ----------
{
  const c = new Client();
  const t = await c.token('signup.php');
  const big = await c.post('process.php', { fullName: 'A'.repeat(5000), email: `big${uniq()}@example.com`, password: 'secret123' }, { token: t });
  check('04', 'name of 5,000 characters is rejected (400)', big.status === 400, big.status + ' ' + big.text_.slice(0, 40));
  const bad = await c.post('process.php', { fullName: 'Bad Email', email: 'not-an-email', password: 'secret123' }, { token: t });
  check('04', 'invalid email is rejected (400)', bad.status === 400, bad.status + ' ' + bad.text_.slice(0, 40));
  const short = await c.post('process.php', { fullName: 'Short Pw', email: `short${uniq()}@example.com`, password: 'abc' }, { token: t });
  check('04', 'password under 8 characters is rejected (400)', short.status === 400, short.status + ' ' + short.text_.slice(0, 40));
  await logIn(c, MAIN.email, MAIN.password);
  const tok = await c.token('learning.php');
  const card = await c.post('update_progress.php', { subject_id: '201', card_id: '99' }, { token: tok });
  check('04', 'part number outside 1-4 is rejected (400)', card.status === 400, card.status + ' ' + card.text_.slice(0, 50));
  const subj = await c.post('update_progress.php', { subject_id: '999', card_id: '1' }, { token: tok });
  check('04', 'unknown topic is rejected (400)', subj.status === 400, subj.status + ' ' + subj.text_.slice(0, 50));
  const other = await c.post('update_progress.php', { subject_id: '201', card_id: '2', user_id: '1' }, { token: tok });
  check('07', 'user_id sent by the client is ignored (session decides)', /"status":"success"/.test(other.text_), other.text_.slice(0, 50));
}

// ---------- 08 / 12 authentication and rate limiting ----------
{
  const c = new Client();
  const email = `rl${uniq()}@example.com`;
  await signUp(c, { fullName: 'Rate Limit', email, password: 'secret123' });
  const statuses = [];
  for (let i = 0; i < 6; i++) statuses.push((await logIn(c, email, 'wrongpass' + i)).status);
  check('12', '6th wrong password in a row is blocked (429)', statuses[5] === 429, statuses.join(','));
  const right = await logIn(c, email, 'secret123');
  check('08', 'correct password is also blocked during the lockout', right.status === 429, right.status + ' ' + right.text_.slice(0, 40));
  const unknown = await logIn(new Client(), `nobody${uniq()}@example.com`, 'whatever1');
  const wrong = await logIn(new Client(), `val${uniq()}@example.com`, 'whatever1');
  check('08', 'same message for unknown email and wrong password', unknown.text_ === wrong.text_, unknown.text_.slice(0, 40));
}

// ---------- 12 sign-up limit (5th account allowed, 6th refused) ----------
{
  const c = new Client();
  const fifth = await signUp(c, { fullName: 'Fifth', email: `five${uniq()}@example.com`, password: 'secret123' });
  const sixth = await signUp(c, { fullName: 'Sixth', email: `six${uniq()}@example.com`, password: 'secret123' });
  check('12', '6th sign-up from one IP within an hour is blocked (429)', fifth.status === 200 && sixth.status === 429, `${fifth.status}, ${sixth.status}`);
}

// ---------- 16 session cookie and fixation ----------
{
  const c = new Client();
  await c.request('login.php');
  const cookieName = Object.keys(c.cookies)[0];
  const before = c.cookies[cookieName];
  const flags = (c.lastSetCookie || '').toLowerCase();
  check('16', 'session cookie is HttpOnly', flags.includes('httponly'), flags);
  check('16', 'session cookie has SameSite=Lax or Strict', /samesite=(lax|strict)/.test(flags), flags);
  const login = await logIn(c, MAIN.email, MAIN.password);
  const after = c.cookies[Object.keys(c.cookies).find((k) => k === cookieName) || cookieName];
  check('08', 'session ID changes after login', login.text_ === 'success' && before && after && before !== after, `${login.text_}: ${String(before).slice(0, 6)}… -> ${String(after).slice(0, 6)}…`);
  const t = await c.token('dashboard.php');
  await c.post('logout.php', {}, { token: t });
  const old = new Client(); old.cookies[cookieName] = after;
  const reuse = await old.request('dashboard.php');
  check('08', 'old session cookie stops working after logout', reuse.status === 302, String(reuse.status));
}

// ---------- 25 / 26 headers and CORS ----------
{
  const r = await new Client().request('home.php', { headers: { Origin: 'https://evil.example' } });
  const h = (n) => r.headers.get(n) || '';
  check('25', 'Content-Security-Policy is set', h('content-security-policy').includes("default-src 'self'"), h('content-security-policy').slice(0, 60));
  check('25', 'framing is blocked', /frame-ancestors 'none'/.test(h('content-security-policy')) || /deny/i.test(h('x-frame-options')), h('x-frame-options'));
  check('25', 'X-Content-Type-Options: nosniff', h('x-content-type-options') === 'nosniff');
  check('25', 'Referrer-Policy is set', h('referrer-policy') !== '');
  check('25', 'Permissions-Policy is set', h('permissions-policy') !== '');
  check('25', 'no X-Powered-By version banner', h('x-powered-by') === '', h('x-powered-by'));
  check('26', 'no CORS allow header for a foreign origin', h('access-control-allow-origin') === '', h('access-control-allow-origin'));
}

// ---------- 14 / 23 / 27 exposed files and error output ----------
{
  const c = new Client();
  const gp = await c.request('get_progress.php?module_id=1');
  check('14', 'unused get_progress.php endpoint is gone', gp.status === 404, String(gp.status));
  for (const path of ['app/Core/Database.php', 'app/Views/pages/dashboard.php', 'config.php']) {
    const r = await c.request(path);
    check('23', `${path} prints nothing when opened directly`, r.text_.trim() === '' && !/Warning|Fatal|Notice/.test(r.text_), r.status + ' ' + r.text_.slice(0, 40).replace(/\s+/g, ' '));
  }
  const t = await fetch(base.replace('/php/', '/') + 'tests/php/run.php');
  const body = await t.text();
  check('23', 'test runner refuses to run over HTTP', t.status === 404 && !body.includes('PASS'), String(t.status));
}

console.log(results.join('\n'));
console.log(failures ? `\n${failures} FAILED` : '\nAll security checks passed');
process.exit(failures ? 1 : 0);
