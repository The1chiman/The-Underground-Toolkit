# Security report: The Underground IT Toolkit

Pre-launch check against the 33-item checklist, 23 November 2026. It covers both versions:

- the **static site** live on GitHub Pages (`*.html`, `assets/`)
- the **PHP + MySQL version** (`php/`)

## Verdict: NO-GO, until 6 owner actions are done

Every blocker that can be fixed in code is fixed and tested. The blockers still open need access I don't have: your MySQL server, your hosting dashboards and your real git history. They are listed under "Open items" with exact steps.

- **Static site:** GO once open items 1 and 2 are done (push this version, confirm HTTPS is enforced). About 10 minutes.
- **PHP version:** GO once items 1 to 6 are done.

Proof:

- HTTP attack test (`tests/http/security.mjs`): **8 of 34 checks passed before, 35 of 35 after** (one sign-up-limit check added).
- Browser test (`tests/browser/static-security.mjs`): 0 Content-Security-Policy violations on all 19 pages, plus the XSS and password-hash checks.
- Earlier tests (PHP queries and indexes, static flow, PHP forms, speed): all still pass.

## Results

Severity: [B] blocker, [H] high, [M] medium.

| # | Check | Sev | Status | Evidence |
|---|-------|-----|--------|----------|
| 01 | SQL injection | B | PASS + FIXED | All 9 queries already used prepared statements; real (non-emulated) prepares are now on. `' OR '1'='1` login → 401. SQL in a name is stored as text. `201 OR 1=1` as a topic used to be accepted, now 400. |
| 02 | XSS | B | PASS | PHP: all output goes through `View::e()`; `<img src=x onerror=…>` as a name shows as text. Static: user values use `textContent` or `View.esc()`; the same test name stays text and never runs. CSP on every page is a second layer. |
| 03 | CSRF | B | FIXED | Every POST now needs the session's token (meta tag + `X-CSRF-Token` header or hidden field) and a same-site Origin. Without it: 403 on login, sign-up and progress (all were 200). Session cookie is `SameSite=Lax`. Logout used to be a GET link; now GET shows a confirm page and only a POST with the token logs out. Static site: N/A, no server. |
| 04 | Input validation | H | FIXED | New `Validator`: name ≤ 100, email format and ≤ 254, password 8–128, topic must exist, part 1–4. 5,000-character name, bad email, 3-character password, part 99 and topic 999 → 400 (all were 200). Inputs must be strings, so arrays sent as `email[]` are refused. |
| 05 | File uploads | B | N/A | No uploads anywhere. |
| 06 | SSRF | B | N/A | The server never fetches a URL a user can influence. |
| 07 | Server-side trust | B | PASS | The user always comes from the session; a `user_id` sent by the client is ignored (tested). Topic and part are checked against the catalog. No prices or roles. |
| 08 | Authentication basics | B | FIXED + OPEN-USER | New session ID at login (was unchanged); logout ends the session on the server and deletes the cookie; lockout after 5 failures per account in 15 minutes (429); 8-character minimum; same message and a dummy bcrypt check for unknown emails, so timing matches. **Open:** sign-up still says "Email already registered!", which tells someone an email has an account. A proper fix needs email verification (open item 6). Sign-ups are now limited to 5 per IP per hour, which slows this down. |
| 09 | Password hashing | B | FIXED | PHP: bcrypt raised from cost 10 to 12; older hashes upgrade on next sign-in. Static: PBKDF2-SHA256 raised from 150,000 to 600,000 rounds; old accounts upgrade with a new salt on next sign-in (tested). Hashes are never logged or returned. |
| 10 | MFA | H | N/A | There are no admin or staff accounts and no payments. Reconsider if you add an admin area. |
| 11 | Password reset | B | N/A | There is no reset feature. If you add one, follow the checklist (random 128-bit token, hashed, 15–60 min, single use). |
| 12 | Rate limiting | H | FIXED | Login: 5 failures per account or 20 per IP in 15 minutes → 429 (tested: 401×5 then 429, and the right password is blocked too). Sign-up: 5 per IP per hour (tested). Uses `REMOTE_ADDR` only; `X-Forwarded-For` is ignored, so it can't be spoofed. Needs the new table (open item 3). |
| 13 | BOLA / IDOR | B | PASS | No route takes another user's ID. Progress reads and writes are always scoped to the session user. |
| 14 | Permissions and hidden routes | B | FIXED | Removed `get_progress.php`, which needed no login, queried columns that don't exist and crashed with a 500 (now 404), and `user.php` (empty). There are no admin routes. Dashboard and progress need a login on the server. |
| 15 | Database lockdown | B | OPEN-USER | The app connected as MySQL `root`. The code no longer contains any account; the migration includes a least-privilege `uitk_app` user (SELECT, INSERT, UPDATE; DELETE only on `auth_attempts`). Creating it and keeping MySQL off the public internet happen on your server (open items 3–4). |
| 16 | Session cookies | B | FIXED | Before: `PHPSESSID; path=/` with no flags. After: `uitk_session; HttpOnly; SameSite=Lax`, plus `Secure` automatically over HTTPS, strict mode and cookie-only IDs. Static: N/A. The static site has no server and no tokens; the "who is signed in" value in browser storage is not a credential anything trusts. |
| 17 | JWT | B | N/A | No JWTs. |
| 18 | API keys | B | PASS | No key patterns (`sk_live`, `AIza`, `AKIA`, `ghp_`, `xox…`, `service_role`, private keys) in any file or any commit of this project's history. |
| 19 | Environment variables | B | FIXED | `config.php` had `root` with an empty password written in the code. It now reads `config.local.php` (git-ignored) or `DB_*` environment variables, has no fallback, and stops with a generic message if a setting is missing. New `.gitignore` covers `config.local.php`, `.env*`, keys and test databases. |
| 20 | Default credentials | B | OPEN-USER | No default accounts in the code or seeds now. MySQL `root` with an empty password is the XAMPP default, so it most likely still exists on your database server (open item 4). |
| 21 | Git history secrets | B | OPEN-USER (partial scan) | I only had your ZIP, not your repository. The history I could scan has no API keys; the only credential ever committed was `root` with an empty password. Your real repository needs a full gitleaks scan (open item 5). |
| 22 | Revoke leaked keys | B | PASS | No leaked secrets found. Setting a password on MySQL `root` (item 4) covers the one default credential that was published. |
| 23 | Exposed public files | B | FIXED + OPEN-USER | **Live site:** the Pages workflow uploaded the whole repository, so `php/config.php`, the tests, docs and migrations were downloadable. It now publishes only the 10 pages and `assets/`. I ran the new step locally: 54 files, and the site works end to end; `php/config.php`, `tests/…`, `docs/…` and `.github/…` return 404. **PHP:** every file in `php/app/` exits unless loaded by the app (direct requests print nothing); `config.php` printed the full database error and now prints nothing; the PHP test runner could be started from a browser and now returns 404. Upload rules for your PHP host are in open item 2. |
| 24 | HTTPS | B | OPEN-USER | No `http://` resources in the code; PHP sends HSTS and `Secure` cookies when served over HTTPS. Enforcing HTTPS is a hosting setting (open item 2). |
| 25 | Security headers | H | FIXED (PHP) + PARTIAL (static) | PHP now sends CSP (`frame-ancestors 'none'`, scripts only from this site plus the two pinned library files), `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, HSTS on HTTPS and `no-store`, and removes `X-Powered-By: PHP/8.3.6`. Static: a strict CSP meta tag on all 10 pages (no inline scripts or styles; inline `onclick` and `style` attributes removed). GitHub Pages can't send headers, so framing protection, `nosniff` and HSTS are missing there (open item 7). |
| 26 | CORS | H | PASS | No `Access-Control-Allow-Origin` anywhere; a request with `Origin: https://evil.example` gets none. |
| 27 | Debug and error output | B | FIXED | `display_errors` is off unless `APP_DEBUG=1`. Database and sign-up errors used to echo the raw exception (`SQLSTATE…`); they now return a generic message and log the details. |
| 28 | Source maps | M | PASS | No `.map` files or `sourceMappingURL` comments; there is no build step. |
| 29 | Webhook signatures | B | N/A | No inbound webhooks. |
| 30 | Suspicious activity logging | M | FIXED | New `SecurityLog` writes one JSON line per event to the PHP error log: `login_failed`, `login_locked`, `login_success`, `signup`, `signup_locked`, `logout`, `csrf_rejected`, `rate_limit_unavailable`. Each line has time, IP and route. JSON stops input from adding fake lines. Someone needs to read the log (item 8). |
| 31 | Clean logs | H | PASS | After all the tests, the log contains no password, email address, session ID or token; accounts appear only as a 12-character hash. No `console.log` in app code. |
| 32 | Vulnerable dependencies | H | FIXED + OPEN-USER | No package manager or lockfile (two CDN scripts, no npm or composer). jQuery 3.7.1 has no known vulnerabilities on Snyk; it now loads from `code.jquery.com` with an integrity hash. SweetAlert2 loaded as `@11`, which tracks the latest 11.x; versions 11.4.9 to 11.22.3 carry protestware (Snyk SNYK-JS-SWEETALERT2-2774674). It is now pinned to 11.22.4, the first fixed version. An integrity hash for it needs a network download I can't do here (open item 9). |
| 33 | Unused packages | M | PASS | No packages. Dead code removed in this and earlier passes: `get_progress.php`, `user.php`, `style.css`. |

## Open items (exact steps)

1. **Push this version.** The new `.github/workflows/static.yml` publishes only public files. Until it runs, the old site (with `php/config.php` and the tests) stays online. After it deploys, open `https://<you>.github.io/<repo>/php/config.php`; it should be 404.
2. **HTTPS and hosting.**
   - **GitHub Pages:** in repo Settings → Pages, tick **Enforce HTTPS**.
   - **PHP host:**
     - Upload only `php/` and `assets/`, never `tests/`, `migrations/`, `docs/` or `.git/`.
     - Turn on HTTPS and the HTTP-to-HTTPS redirect in the hosting panel.
     - Check with `curl -I http://your-domain/php/home.php`: you should see a 301 to `https://`.
3. **Run the security migration.**
   - On a copy first: `mysql useraccounts < migrations/2026_11_23_security.sql`.
   - Then uncomment and run the `CREATE USER uitk_app … GRANT …` lines with a new random password.
   - Until the `auth_attempts` table exists, the login limit is off and every sign-in logs `rate_limit_unavailable`.
4. **Database credentials.**
   - Copy `php/config.local.example.php` to `php/config.local.php` (or set `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASS` on your host) using the `uitk_app` account.
   - Give MySQL `root` a strong password.
   - Make sure port 3306 is not open to the internet; XAMPP's MySQL should listen on `127.0.0.1` only.
5. **Scan your real git history** for secrets: `gitleaks git --log-opts="--all" .` in your clone. If anything live shows up, revoke it at the provider first, then replace it.
6. **Decide on account enumeration at sign-up.** Either accept the risk (sign-ups are rate-limited and the data is low-value), or add email verification so sign-up always answers "Check your email". Tell me which and I'll build the second.
7. **Static-site headers (optional).** GitHub Pages can't set framing, `nosniff` or HSTS headers. To get them, put Cloudflare (free plan) in front with a custom domain and add these as response headers. The static site has no logins that reach a server, so the risk without them is low.
8. **Read the security log.** On your PHP host, find the PHP error log and search for `[uitk-security]` now and then, or forward it to an alert.
9. **SweetAlert2 integrity hash (optional hardening).**
   - Generate it: `curl -s https://cdn.jsdelivr.net/npm/sweetalert2@11.22.4/dist/sweetalert2.all.min.js | openssl dgst -sha384 -binary | openssl base64 -A`.
   - Add `'sha384-<result>'` to `View::INTEGRITY` in `php/app/Core/View.php`.
   - Or self-host the file in `assets/` and drop jsDelivr from the CSP.

## What changed

- **New in `php/app/Core/`:**
  - `Csrf.php`: tokens and the Origin check
  - `SecurityHeaders.php`
  - `SecurityLog.php`
  - `Validator.php`
- **Changed in `php/app/Core/`:**
  - `Session.php`: cookie flags, regenerate on login, full logout
  - `Controller.php`: status codes, `checkCsrf()`
  - `View.php`: integrity hashes
  - `bootstrap.php`: errors hidden, headers, guard constant
- **`php/app/Models/`:**
  - new `RateLimiter.php`
  - `User.php`: `authenticate()` with dummy hash, cost 12 and rehash
- **Controllers:**
  - `AuthController`: CSRF, limits, validation, POST logout, generic errors
  - `ProgressController`: CSRF, validation, status codes
- **Views:**
  - CSRF meta tag
  - Logout as a POST form
  - new `pages/logout.php`
  - sign-up `maxlength` and `minlength`
  - `data-progress` instead of inline styles
  - privacy text (jQuery CDN, pinned SweetAlert2)
- **Every file in `php/app/`:** `defined('UITK_APP') || exit;` guard.
- **Configuration:**
  - `php/config.php`: no credentials, real prepares, generic errors
  - new `php/config.local.example.php`
  - new `.gitignore`
- **Removed:** `php/get_progress.php`, `php/user.php`.
- **Front end:**
  - new `assets/js/php/Csrf.js`
  - `FormController`, `LoginForm`, `SignupForm`, `LessonProgress`: show server messages, password length check
  - `assets/js/menu.js`: menu wired without `onclick`, progress widths from `data-progress`
  - `assets/js/core/View.js`: no inline styles
  - `PasswordHasher.js` and `AccountModel.js`: 600,000 rounds plus upgrade
  - `assets/css/ui.css`: Logout button style
- **Static pages:** CSP meta tag; `onclick` removed.
- **Deployment:** `.github/workflows/static.yml` publishes only public files.
- **New migration:** `migrations/2026_11_23_security.sql`.
- **Tests:**
  - new `tests/http/security.mjs` and `tests/browser/static-security.mjs`
  - harness: CSRF token, `auth_attempts` table, refuses HTTP
  - browser tests: new jQuery URL, integrity-stripping stand-in

## Behavior changes you will notice

- Logout is a button, not a link; opening `logout.php` directly asks for confirmation.
- PHP sign-up needs 8+ characters; names are capped at 100 characters.
- Errors from the PHP endpoints now come with proper status codes (400, 401, 403, 409, 429); the forms show the message as before.
- Signing in on the static site takes about half a second longer (stronger hashing).
- Your local XAMPP setup needs `php/config.local.php` (item 4) before the PHP pages can reach the database.
