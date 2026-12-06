# Site check: The Underground IT Toolkit

Checked 23 November 2026 against the 17 "no AI look" rules.

**Verdict: NOT DONE.** 13 rules pass or are fixed. Four need something from you (rules 04, 14, 16, 17), listed under open items.

## Stack

- Two parallel versions of every page:
  - **Static `.html`**: this is what the GitHub Actions workflow deploys to GitHub Pages. Login, sign-up and progress do nothing here, because GitHub Pages can't run PHP.
  - **PHP `.php`**: sessions, PDO and MySQL (`useraccounts` database, `users` and `user_progress` tables). It needs a PHP host such as XAMPP or shared hosting.
- Plain CSS with one stylesheet per page (rules are copied between them). There's no build step and no framework.
- jQuery 3.7.1 (Google Hosted Libraries) and SweetAlert2 11 (jsDelivr) are loaded only by the PHP login, sign-up and lesson pages.
- No analytics, no web fonts, no tests.

## Results

| # | Rule | Status | Evidence |
|---|------|--------|----------|
| 01 | Purple gradient | FIXED | There was no purple, but 20 blue-to-blue gradients (nav bar, page backgrounds, buttons, progress bars, hero overlay). Each one is now a solid colour from the existing palette. A search for `gradient`, `purple`, `violet` and `indigo` returns 0. |
| 02 | Pill-shaped buttons | FIXED | Nav links used `border-radius: 20px` on about 40px-tall links, which made them pills. Every button, input and nav link now uses `--radius: 8px`, set once in each stylesheet's `:root`. There is no `rounded-full` or 999px. |
| 03 | Emoji icons | FIXED | `☰` on 16 pages became an inline SVG menu icon with `aria-label="Open menu"`. `👤` on the dashboard became an inline SVG user icon. `✔ Done` in `learning.js` became `Done`. All icons are Lucide-style SVGs with stroke width 2. Emoji remaining: 0. |
| 04 | AI images | FIXED + OPEN-USER | `astro.png` (1024×1536, no metadata, a standard image-generator size) was the landing hero; the hero is now a solid `#2C3E50`. `about_logo.png` (a stock-AI "TECHNOLOGY" presenter, labelled as a logo) was removed from About. Both files are deleted. `via.placeholder.com` images (3, on `learning.html`) removed. `member1-6.webp` don't exist, so About showed 6 broken images; these now show initials. Still in use, origin unknown: see open items. |
| 05 | Scroll animations | FIXED | Scroll-animation triggers: 0 before and after (no IntersectionObserver, AOS, GSAP or parallax). Removed: card/button hover lifts and scale, hamburger spin and dropdown slide. What's left is one transition type: a short page fade (CSS fade-in, plus the existing JS fade-out on link clicks). Both are off under `prefers-reduced-motion`. |
| 06 | Cursor animation | PASS | No `cursor: url(`, no `mousemove` listeners, no cursor followers. |
| 07 | Vague hero text | FIXED | Before: "Bridging academic theory with real-world IT practice" / "Start Learning". After: "Practical lessons for IT students on Git and GitHub, debugging, cloud tools and soft skills." / "Browse the topics". |
| 08 | Em dashes | PASS | 0 em dashes and 0 spaced en dashes in any page, script or stylesheet. |
| 09 | AI copy | FIXED | Rewrote "Welcome to your Learning Journey", "Empowering…bridge the gap", "proven strategies…faster and smarter", "comprehensive collection", "every step of the way", "Master…", "Become proficient…" and the three-adjective lines. A search for the stock phrase list returns 0. |
| 10 | Fake counters | PASS | No count-up code and no "X+" counters. |
| 11 | Fake reviews | PASS | No testimonials, ratings, logos or "as seen in". The team section uses real names from the code. |
| 12 | Fake metrics | FIXED | `dashboard.html` and `resources.html` (the live static pages) showed invented progress (50%, 35%, 87% and so on) and "Welcome, User!". They now show 0% and "Your progress", because the static site can't track anyone. The remaining "25%" (each of 4 parts) comes from the PHP code. |
| 13 | "Made with AI" tag | PASS + FIXED | No generator tags or builder badges. Every page already had its own `<title>`. None had a meta description, so all 20 pages now have their own. |
| 14 | Terms page | FIXED + OPEN-USER | `terms.html` and `terms.php` were added and linked from every footer and the landing page. They're written from what the code does: no payments, accounts in the PHP version only. Governing law and contact email are missing. **This is a draft, not legal advice.** |
| 15 | Favicon | FIXED (placeholder) | Added `favicon.ico` (16+32), `favicon.svg`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` (180, opaque), `site.webmanifest`, and link tags on all 20 pages. All files return 200. The "U" mark is a placeholder until you have a logo. |
| 16 | Privacy page | FIXED + OPEN-USER | `privacy.php` lists name, email, password hash, progress and timestamps, the PHPSESSID cookie, Google Hosted Libraries, jsDelivr and the web host. `privacy.html` says the static version collects nothing (its forms have no `name` attributes and it loads no third-party scripts) and that GitHub Pages receives request logs. It's linked under the login and sign-up forms and in every footer. A contact email for deletion requests is missing. |
| 17 | Custom domain | OPEN-USER | No default host is hardcoded (0 hits for `github.io`, `vercel.app`, `netlify.app`, `lovable.app`). There are no canonical, `og:url`, sitemap or robots files yet, because they need the real domain. |

## Open items

1. **Contact email** for the Terms and Privacy pages and for deletion requests. Both pages currently say "We haven't published a contact email yet."
2. **Governing law** (country or state) for the Terms page. The section is left out until you give it.
3. **Your PHP host's name**, so `privacy.php` can name it instead of saying "our web host". Also check whether your region needs a cookie notice. The only cookie is a strictly necessary session cookie, which usually doesn't need consent under GDPR or the Philippine Data Privacy Act, but confirm this for where you operate.
4. **Image origins**: `cloud_tools.webp` (a glossy 3D render, which rule 04 specifically warns about), `github_mastery.webp`, `debugging_Secrets.webp`, `soft_skills.webp` and `productivity_hacks.webp` look like stock photos. Confirm the source and licence of each, or replace them with your own screenshots. `productivity_hacks.webp` is also reused for "Database & UI Design", and `cloud_tools.webp` and others are reused on Resources for unrelated topics.
5. **Team photos**: add `member1.webp` to `member6.webp`, then swap the initials back to `<img>` tags.
6. **Logo**: replace the placeholder favicon files when you have a mark.
7. **Lesson content**: `learning.php` says "Placeholder content for part 1–4", and `learning.html` has "Placeholder for topic title" text. These need real lessons. I didn't write them, because that would mean inventing your course.
8. **Custom domain** (GitHub Pages):
   1. Buy the domain.
   2. In the repo, open Settings → Pages → Custom domain and enter `example.com`. GitHub creates a `CNAME` file.
   3. At your DNS provider, add A records for `@` pointing to `185.199.108.153`, `185.199.109.153`, `185.199.110.153` and `185.199.111.153`, and a CNAME for `www` pointing to `<your-username>.github.io`.
   4. Wait for the DNS check to pass, then tick **Enforce HTTPS**. GitHub redirects `www` to the apex automatically when both are set up.
   5. Send me the domain and I'll add canonical tags, `og:url`, `sitemap.xml` and `robots.txt`.

## Files changed

- Modified: all 9 page stylesheets, all 8 `.html` and 8 matching `.php` pages, `about.js`, `dashboard.js`, `home.js`, `resources.js`, `learning.js`
- Added: `terms.html`, `terms.php`, `privacy.html`, `privacy.php`, `legal.css`, `favicon.ico`, `favicon.svg`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`, `site.webmanifest`, `SITE_CHECK.md`
- Deleted: `astro.png`, `about_logo.png`
- Line endings (CRLF or LF) are unchanged in every edited file.

Verification: `php -l` is clean on all PHP files, and `node --check` is clean on all JS. Every page and icon returned 200 from a local server, except `signup.php` and `resources.php`, which stop at "Connection failed" without MySQL (they did this before the changes too). I compared before and after screenshots of the landing, home, about, resources, dashboard and login pages.

## Outside the 17 rules (not changed)

- **Security:** the Pages workflow uploads the whole repo (`path: '.'`), so `config.php` and every `.php` file are served as plain text on the live site. Right now that exposes only `root` with an empty password, but don't put real credentials there.
- **Security:** `login_process.php` doesn't call `session_regenerate_id()` after login, which allows session fixation. There's no CSRF protection on any form.
- **Security:** `process.php` echoes raw database errors to the browser.
- **Bug:** `login.js` and `signup.js` post to `/myProjects/...`, a local XAMPP folder path. This breaks on any other host.
- **Bug:** `signup.php` has an inline click handler and `signup.js`. The inline handler runs first, skips the password-match check, and redirects to `login.php`, while `signup.js` redirects to `login.html`.
- **Bug:** `get_progress.php` queries columns (`module_id`, `progress_percentage`) that the rest of the code never uses, and has no login check.
- **Bug:** `update_progress.php` accepts any `subject_id` and `card_id`, so progress can go past 100%.
- **Bug:** `learning.php` ignores `?subject=` and always shows subject 201 (GitHub Basics), so every "Continue Learning" link opens the same lesson.
- **Bug:** `learning.html`, `login.html` and `signup.html` use `$` without loading jQuery, so they throw on load. `index.html` and `index.php` load a `script.js` that doesn't exist.
- **Broken links:** "Topics" in the nav of `signup.php` and `learning.html` points to pages that don't exist.
- **Fake controls:** the static `login.html` has "Remember me" and "Forgot Password?" (`href="#"`), and neither does anything.
- **Navigation:** the click-to-fade JS delays every navigation by 400 ms and breaks Ctrl/Cmd-click to open links in a new tab.
- **Contrast:** white text on `#7B9BB8` (page headers and content background) is roughly 2.9:1, which is below the WCAG AA minimum of 4.5:1.
- **Size:** the repo serves 7 full-HD screenshots (about 2.6 MB) that no page uses.
- **Duplicate heading:** "Learning Resources" appears twice on the Resources page.
- **Copyright year:** every footer says © 2025.

## Update: static site made functional (23 November 2026)

The GitHub Pages (`.html`) version now works on its own, with no server. The PHP version is unchanged.

- **Lessons:** `js/lessons.js` holds 8 topics with 4 parts each, written for this site in plain language. There are 32 parts and about 5,000 words, and each part has code samples, a "Try it" task, and links to the official docs it is based on (Pro Git, GitHub Docs, Chrome DevTools, MDN, NIST, the Scrum Guide, Google's code review guide, Microsoft Learn, OWASP, the GNU manuals, PEP 257, Keep a Changelog, SemVer and others). `learning.html?subject=201` through `208` render them.
- **Progress:** the "Mark as done" buttons toggle each part. Progress is saved in the browser's localStorage and shown on Home, Resources, the lesson page and the Dashboard, and it survives reloads.
- **Accounts:** sign-up and sign-in work in the browser. Passwords are stored only as a salted PBKDF2-SHA-256 hash. Progress made before signing up moves into the new account. The nav shows "Log out" when someone is signed in.
- **Dashboard:** it shows the total done, the last topic studied, a "Continue" link to the next unfinished part, and a button to delete the account and progress from this browser.
- **Removed:** the static login page's fake "Remember me" and "Forgot Password?" links, and the missing `script.js` reference on the landing page.
- **Privacy and Terms:** the static pages now describe browser-only storage, how to delete it, and that accounts can't be recovered or synced.

Open items resolved by this update: lesson content (static site) and the deletion route (static site). Still open: contact email, governing law, image origins, team photos and a custom domain.

Limits worth knowing: accounts live in one browser on one device. Anyone with access to that browser profile can read what is stored there. Clearing browser data deletes everything.

Noted, not changed: under 900 px wide, `nav { display: none !important; }` in the page stylesheets also hides the footer navigation on every page (this was already the case before these changes).
