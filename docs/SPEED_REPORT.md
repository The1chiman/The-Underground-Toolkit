# Speed report: The Underground IT Toolkit

Checked 23 November 2026 against the 5 speed rules. This follows SITE_CHECK.md and UX_REPORT.md.

Settings I assumed because the `<site>` block was empty:

- **Stack:** a static site (GitHub Pages, browser storage) plus a PHP 8 version.
- **Database:** MySQL through PDO, with no ORM. The real schema isn't in the repo, so I inferred it from the queries.
- **Where things ran:** locally only. MySQL isn't available here, so a SQLite harness runs the real PHP files unchanged and counts every query.
- **Rules:** all five.

## 1. Verdict

**NOT DONE, by one approval.**

- Rules 01, 03, 04 and 05 are PASS or FIXED.
- Rule 02 has a tested migration ready, but it needs your approval to run on the real MySQL database (principle 7). It's verified on SQLite, not yet on MySQL.

## 2. Inventory

| Type | Count | Items |
|------|-------|-------|
| Static pages (live on GitHub Pages) | 10 | index, home, resources, dashboard, learning, about, login, signup, terms, privacy (`.html`) |
| PHP pages | 10 | same names (`.php`) |
| PHP endpoints | 5 | `process.php` (sign up), `login_process.php`, `update_progress.php`, `logout.php`, `get_progress.php` (not called anywhere) |
| Shared code | 4 | `js/app.js` (static site: storage, rendering, card images), `js/lessons.js` (content), `ui.css`, the per-page menu scripts |
| Database tables / query statements | 2 / 9 | `users`, `user_progress` |
| Image sources | 3 templates, 5 files | static card helper in `app.js` (home and resources), `home.php`, `resources.php` |
| User actions | 11 | static: mark done, undo, sign up, sign in, log out, reset or delete data, menu. PHP: mark done, sign up, sign in, log out |

## 3. Rules

| # | Rule | Where found | Before | After | Status |
|---|------|-------------|--------|-------|--------|
| 01 | N+1 queries | 6 PHP files with queries; 3 static lists that read browser storage | Measured: dashboard 1 query, resources 1 (guest 0), update_progress 3, login 1, sign-up 2, **the same at 1 row and at 50 rows**. No query runs inside a loop; the static lists read storage once per render. | Unchanged; nothing to fix | PASS |
| 02 | Indexes | 4 query shapes on 2 tables: `users.email`; `user_progress` by `user_id`, by `user_id + subject_id + card_id`, by `user_id + subject_id + done` | SQLite at 10,000 users / 50,000 rows: every query was `SCAN` (full table), 0.27 ms (email) and 1.42–1.48 ms (progress) | `SEARCH ... USING INDEX` on all 4, 0.002–0.003 ms. Two indexes cover them: `idx_users_email` and one composite `idx_progress_user_subject_card`. | FIXED (migration written and tested) + OPEN-USER (run on MySQL) |
| 03 | Cache rarely-changing data | 20 pages, 5 endpoints, static files | No database data that rarely changes: topic lists are constants in the PHP code and lesson content is a static file. Every PHP page starts a session, so PHP already sends `Cache-Control: no-store`, which is correct for per-user progress. GitHub Pages sends `max-age=600` on every file and can't be changed. | No change | PASS (live site) + OPEN-USER (headers on your PHP host, optional) |
| 04 | Lazy-load images | 4 templates rendering 28 card images (6 + 8 on each version) | Every image fetched at once on every device; 0 of 28 had width and height | First 3 cards load at once (the first with `fetchpriority="high"`), the rest use `loading="lazy"`; 28 of 28 have width and height. Mobile first load: 5 images / 65 KB → **4 / 53 KB**. Desktop: 5 / 65 KB → 5 / 65 KB (see note). Image-caused layout shift: 0. | FIXED |
| 05 | Optimistic UI | 2 eligible actions: mark part done or undone (static), Mark as Done (PHP) | Static: 2–14 ms. PHP button: 4 ms, but the **progress text waited 620 ms** for the server, and two quick taps answered out of order **left it at 25% instead of 50%** | Static: 2–7 ms. PHP button and progress text: **4 ms**. A server success keeps it; a failure rolls the button and figure back with an error. Out-of-order answers end on the correct **50%**. | FIXED |

**Note on rule 04:**

- Chrome deliberately starts fetching lazy images a screen or two before they scroll into view. These pages are short, and 8 cards share only 5 small files, so on desktop every file falls within that range.
- The change still saves bandwidth on mobile, and it will save more as topics and images are added.
- Every image is far below the size where this matters: the largest is 28 KB.

**Rules 01 to 04 and the static site:** it has no server or database. Its "queries" are synchronous `localStorage` reads, made once per page render, so there is nothing to index or batch.

## 4. Coverage

| Page or endpoint | 01 N+1 | 02 Index | 03 Cache | 04 Images | 05 Optimistic |
|------------------|--------|----------|----------|-----------|---------------|
| index (.html/.php) | N/A, no data | N/A | PASS | N/A, no images | N/A, no actions |
| home (.html/.php) | PASS | N/A, no queries | PASS | FIXED | N/A |
| resources.html | PASS | N/A | PASS | FIXED | N/A |
| resources.php | PASS (1 query) | FIXED | PASS (no-store) | FIXED | N/A |
| dashboard.html | PASS | N/A | PASS | N/A | N/A, reset is destructive and kept behind a confirm |
| dashboard.php | PASS (1 query) | FIXED | PASS (no-store) | N/A | N/A |
| learning.html | PASS | N/A | PASS | N/A | FIXED (already instant; re-measured) |
| learning.php + update_progress.php | PASS (3 queries) | FIXED | PASS (no-store) | N/A | FIXED |
| login (.html/.php) + login_process.php | PASS (1 query) | FIXED | PASS | N/A | N/A, auth keeps a loading state |
| signup (.html/.php) + process.php | PASS (2 queries) | FIXED | PASS | N/A | N/A, account creation keeps a loading state |
| about, terms, privacy (.html/.php) | N/A | N/A | PASS | N/A | N/A |
| logout.php | N/A, no queries | N/A | N/A | N/A | N/A, security action |
| get_progress.php | N/A, queries columns that don't exist; never called | N/A | N/A | N/A | N/A |

## 5. Files changed and migrations

- **Migration:** `migrations/2026_11_23_add_indexes.sql` (MySQL). It skips any index that already exists, so it's safe to run twice, and includes a rollback.
- **Images:**
  - `js/app.js`: one shared `cardImage()` helper for the static card lists
  - `home.php`, `resources.php`: the same attributes in the PHP templates
- **Optimistic UI:** `learning.js`, the PHP lesson page: instant progress text, rollback, and guarding against out-of-order answers
- **Tests (new):**
  - `tests/php/run.php`, `tests/php/config.php`, `tests/php/prepend.php`, `tests/php/schema.sql`, `tests/php/indexes.sql`
  - `tests/browser/speed.mjs`, `tests/browser/flows.mjs`
  - `tests/README.md`
- **Unchanged:** `config.php`, all SQL in the PHP pages, all page markup apart from the image attributes.

Test results:

- `php tests/php/run.php`: 16 of 16 pass (6 query-count checks, 6 behavior checks, 4 index checks).
- `tests/browser/speed.mjs`: success, failure-and-rollback and out-of-order cases all behave correctly.
- `tests/browser/flows.mjs`: the full static flow passes with 0 JS errors.

## 6. Risk note

**Now cached:** nothing new.

- GitHub Pages already caches every file for 10 minutes (`max-age=600`), so a deploy can take up to 10 minutes to reach returning visitors. Pages revalidates with ETags after that.
- PHP pages send `no-store` (PHP's default `session.cache_limiter=nocache`), so per-user progress is never cached.

**Now optimistic:**

- **PHP "Mark as Done":** the button and the progress figure change at once.
  - On success, the server's figure replaces the estimate, and only the newest request may set it.
  - On failure, both roll back and an error dialog appears.
  - The button stays disabled while its request is in flight, which stops double taps.
- **Static "Mark as done" and undo:** these write straight to browser storage, which completes before the next frame. There is no server to disagree, so there's nothing to roll back.

**Not optimistic, on purpose:** sign in, sign up, log out, and reset or delete data (authentication or destructive actions). They keep a visible loading or confirm step.

## 7. Open items

1. **Run the index migration on MySQL (needs your approval).**
   1. Back up the database.
   2. On a copy first, run `mysql useraccounts < migrations/2026_11_23_add_indexes.sql`.
   3. Check with the two `EXPLAIN` lines at the bottom of the file. They should show `key: idx_...` instead of `type: ALL`.
2. **Optional: cache headers on your PHP host.** I didn't add an `.htaccess`, because there's no Apache here to test it, and a directive the host doesn't allow turns every page into a 500 error. If your host runs Apache with `mod_headers`, this is a safe starting point. It uses short times because the CSS and JS file names aren't versioned.

```apache
<IfModule mod_headers.c>
  <FilesMatch "\.(webp|png|ico|svg)$">
    Header set Cache-Control "public, max-age=2592000"
  </FilesMatch>
  <FilesMatch "\.(css|js|webmanifest)$">
    Header set Cache-Control "public, max-age=3600"
  </FilesMatch>
</IfModule>
```

## 8. Not covered

- **Real MySQL query plans:** I measured SQLite with the same queries and an inferred schema. MySQL's planner uses these indexes the same way for equality lookups on leading columns, but confirm with the `EXPLAIN` lines after running the migration.
- **Live GitHub Pages response times and headers:** there's no outbound network from here. The `max-age=600` header is GitHub's documented behavior, not something I measured.
- **`dashboard.php` in a real browser:** it redirects without a login session. Its query count and output were checked through the CLI harness, and it has no images and no optimistic actions.

## 9. Noted, out of scope (not changed)

- `user_progress` has no unique key on (user_id, subject_id, card_id), so a race could insert the same part twice and push progress past 100%. Making the new index `UNIQUE` would prevent it, but it changes behavior and fails if duplicates already exist.
- `learning.php` doesn't load saved progress on page load: it always starts at "Progress: 0%" with every button enabled. The optimistic figure therefore starts from the screen value, and the server's figure corrects it.
- `resources.html` and `learning.html` have a layout shift of about 0.10 on desktop, because their content is drawn by JavaScript after the first paint. It isn't caused by images (image-caused shift is 0).
- `update_progress.php` runs a SELECT and then an UPDATE or INSERT. A single upsert would save one query per tap, but that's a query change rather than an N+1 fix.
- `get_progress.php` queries columns (`module_id`, `progress_percentage`) that no other code uses, and nothing calls it.
- The `tests/` and `migrations/` folders are published by the GitHub Pages workflow, which uploads the whole repo. They contain no secrets.
