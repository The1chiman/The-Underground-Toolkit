# Tests

No test suite existed before. These cover the speed work in SPEED_REPORT.md and the main user flows.

| Test | What it checks | Needs |
|------|----------------|-------|
| `php tests/php/run.php` | Rule 01: each PHP page and endpoint runs the same number of queries at 1 and 50 rows, and still returns its normal output. Rule 02: with the index migration, every query uses an index (EXPLAIN QUERY PLAN) and is faster at 10,000 users. | PHP 8 with pdo_sqlite |
| `node tests/browser/speed.mjs URL` | Rule 04: images requested on first load and after scrolling, image sizes, layout shift. Rule 05: tap-to-change time, rollback on failure, out-of-order answers. | Node 22, Google Chrome |
| `node tests/http/security.mjs URL` | Security checks over HTTP against the PHP version: SQL injection, XSS, CSRF, validation, rate limits, session cookie and fixation, headers, CORS, exposed files. Start with a fresh test database (sign-ups are limited to 5 per IP per hour). | Node 22 |
| `node tests/browser/static-security.mjs URL` | No CSP violations on any page (static and PHP), HTML in a name cannot run, static password hashing and upgrade. | Node 22, Google Chrome |
| `node tests/browser/php-forms.mjs URL` | The PHP sign-up and sign-in forms against the real endpoints: mismatch, success, duplicate email, wrong password, sign-in, log out. | Node 22, Google Chrome |
| `node tests/browser/flows.mjs URL` | The static site end to end: lessons, progress, sign-up, sign-in, log out, delete. | Node 22, Google Chrome |

Serve the site for the browser tests with the test database, so the PHP pages run without MySQL:

    php -r '$d=new PDO("sqlite:/tmp/uitk-browser.sqlite"); $d->exec(file_get_contents("tests/php/schema.sql"));'
    TEST_DB=/tmp/uitk-browser.sqlite php -S 127.0.0.1:8099 -d include_path=tests/php -t .

`tests/php/config.php` is a test stand-in that replaces the real `config.php` only when `tests/php` is first on the include path. The real `config.php` is not changed.
