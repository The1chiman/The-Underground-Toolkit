# UX and animation report: The Underground IT Toolkit

Checked 23 November 2026 against the 20 UX and animation principles. This builds on the earlier "no AI look" pass (see SITE_CHECK.md).

Settings I assumed because the `<site>` block was empty:

- **Stack:** static HTML and PHP, plain CSS, with jQuery 3.7.1 and SweetAlert2 11 on the PHP form pages.
- **Animation tools:** CSS only.
- **Tone:** neutral (a student learning site).
- **Rules:** all 20.

## 1. Verdict

**NOT DONE, by one gap.**

- All 20 rules are now FIXED, PASS or N/A.
- I couldn't render three PHP pages (`signup.php`, `resources.php`, `dashboard.php`), because they need the MySQL database, which isn't in the repo.
- Their changes are the same shared CSS, JS and markup that I measured on their `.html` twins and on `login.php`/`learning.php`. Each was also checked by reading the code and by `php -l`.
- Live SweetAlert2 dialogs weren't exercised either, because the CDN is unreachable here and a stub stood in during testing.

Once you load those three pages against your database, the job is DONE.

## 2. Rules

| # | Principle | Where found | Before | After | Status |
|---|-----------|-------------|--------|-------|--------|
| 01 | Squash and stretch | 3 button types (`.btn`, `.btn-signin`, `.mark-done-btn`) across 14 pages | Buttons did nothing on press | Press scales to 0.97 over 90 ms, then back; kept small for a neutral tone; text and inputs untouched | FIXED |
| 02 | Anticipation | Submit and "Mark as Done" | No wind-up | No wind-up. Nothing on the site flies or launches, and a pull-back before these frequent actions would only slow them. The press squash (01) is the response. | N/A |
| 03 | Staging | Card grids (home 6, resources 8, about 6), mobile menu, dialogs | One hovered card gets a deeper shadow; SweetAlert dims the page behind dialogs | Same; no competing animations remain since page fades and hover lifts are gone | PASS |
| 04 | Pose to pose | All keyframe animations, page-change JS | Page change was a 400 ms JS `setTimeout` chain plus fade-out | Chain removed. The two remaining animations are explicit keyframes: `ui-shake` (0/25/50/75/100% over 280 ms) and `ui-pop` (0/70/100% over 200 ms). | FIXED |
| 05 | Follow through | Mobile menu, cards, dialogs | Nothing has an animated container with inner content | Same. The menu opens instantly by design (rule 20), and SweetAlert handles its own dialog. | N/A |
| 06 | Slow in, slow out | 43 transitions, 7 keyframe uses, 4 JS animations | 2 `linear` (logo hover), 1 entrance on `ease-in` (the wrong curve for arrivals), the rest browser-default `ease` | 0 `linear`. Every transition uses the `--ease-out`, `--ease-in` or `--ease-in-out` tokens. | FIXED |
| 07 | Moving in arcs | Whole site | No element travels across the screen | Same | N/A |
| 08 | Secondary action | Success moments: "Mark as Done", login success | Button text changed to "✔ Done" after the server replied | A check icon settles in (200 ms pop) as the button turns to Done. Used only on this success moment. | FIXED |
| 09 | Snappy timing | All durations | **14 over 300 ms**: page fade-in 400 ms (×6) and 500 ms (×1), JS fade-out 400 ms plus 400 ms hold (×4), logo hover 500 ms (×3). 33 at exactly 300 ms. | **0 over 300 ms.** Four tokens: 90, 120, 200 and 280 ms. The 280 ms one is used only for the error shake. | FIXED |
| 10 | Exaggerated feedback | Login failure, sign-up password mismatch, empty or invalid fields, failed progress save | Error dialog only; fields unchanged; a failed progress save showed **nothing** | Fields turn red (`aria-invalid`, `:user-invalid`) and the form or field shakes once (4 px, 280 ms). The error message still appears as text in the dialog. | FIXED |
| 11 | Solid drawing in 3D | Cards | Flat cards with soft shadows; nothing rotates or flips | Same | N/A |
| 12 | Overall appeal (states) | 9 interactive component types | Missing: keyboard focus on every link and button (inputs had `outline: none`), pressed on all buttons, loading on all 3 form actions, error on fields, menu open/closed state, current page | All added. See the state list below. | FIXED |
| 13 | Fitts's law | Primary actions on every page | Form submit and "Mark as Done" are full-width; the menu button sits in the top-right corner; secondary links are small text | Same placement. Primary buttons went from 37–42 px to 44+ px, and size still follows importance. | PASS |
| 14 | Bigger hit areas | 421 interactive element instances measured in Chrome (10 pages × 2 versions × desktop/mobile) | **393 under 44 px**. Examples: nav links 39 px, footer links 17 px, mobile menu button 28×28, inputs 38 px, "Remember me" 16 px, "Continue Learning" 17 px. | **0 under 44 px.** Visible sizes barely change; hit areas grow with padding and `min-height`. | FIXED |
| 15 | Hick's law | Every menu and choice group | Top nav 5 (6 on two pages with a dead "Topics" link), footer 7, home cards 6, resources 8, form fields 2–4 | Unchanged. Only resources goes past 7 (by one), and its level badges already group it. | PASS |
| 16 | Miller's law | Long strings, lists, forms | No card, phone or ID numbers; longest list 8; longest form 4 fields | Same | PASS |
| 17 | Doherty threshold | Navigation, page load, 3 form actions | Nav click to page leaving: **~420 ms**. Body was still 93% transparent 120 ms after load. Login error: **no feedback until the server replied** (616 ms with a 600 ms server). Mark as Done: first feedback at **612 ms**, none at all on server failure. | Nav: **~16 ms**. Body fully visible at load. Login: busy "Signing in…" at **6 ms**. Mark as Done: optimistic Done at **2 ms**; on failure it reverts with a message at 617 ms. Sign-up: "Creating account…" at once. | FIXED |
| 18 | Postel's law | Email and full-name fields | Spaces trimmed on the server; capitals kept as typed | Email is trimmed and lowercased; extra spaces in names are collapsed. The cleaned value is written back into the field. `autocomplete`, `autocapitalize` and `spellcheck` added. Server validation unchanged. | FIXED |
| 19 | Jakob's law | Navigation, forms, buttons | Breaks found: no current-page marker; form labels not tied to their inputs (clicking a label did nothing); menu button didn't say whether it was open; "Sign-in"/"Sign-up" used as hyphenated verbs | Current page highlighted (`aria-current`). Labels use `for`. Menu has `aria-expanded` and switches its label between "Open menu" and "Close menu". Buttons say "Sign in"/"Sign up". Logo left, nav right and login last already followed convention. | FIXED |
| 20 | Frequency of use | Navigation and page loads (dozens per session), mobile menu, hover | Every page load faded in over 400–500 ms, and every link click held for 400 ms | Both removed. The menu opens instantly; hover colours take 120 ms. The only animations left belong to rare moments (an error, a finished lesson part). | FIXED |

### States added (rule 12)

| Component | Default | Hover | Focus | Pressed | Loading | Success | Error | Disabled |
|-----------|---------|-------|-------|---------|---------|---------|-------|----------|
| `.btn` (card and landing links) | had | had | **added** | **added** | n/a (link) | n/a | n/a | n/a |
| `.btn-signin` (login, sign-up) | had | had | **added** | **added** | **added** | via dialog | **added** (form shake, red fields) | **added** |
| `.mark-done-btn` | had | had | **added** | **added** | **added** (optimistic) | **added** (check) | **added** (revert, shake) | had |
| Top nav links | had | had | **added** | n/a | n/a | n/a | n/a | n/a |
| Current page | **added** | | | | | | | |
| Menu button | had | n/a | **added** | n/a | n/a | n/a | n/a | open/closed **added** |
| Footer and legal links | had | had | **added** | n/a | | | | |
| Text inputs | had | n/a | had (now a stronger ring) | n/a | | | **added** | |
| "Remember me" checkbox | had | n/a | **added** (ring on its label) | | | | | |

## 3. Coverage

| Page or page type | Files | Motion (01–12) | Usability (13–20) |
|-------------------|-------|----------------|-------------------|
| Shared header, nav, mobile menu | all 20 pages | FIXED | FIXED |
| Shared footer | 18 pages | FIXED | FIXED |
| Landing | index.html, index.php | FIXED | FIXED |
| Topic listing | home.html, home.php | FIXED | FIXED |
| Resources | resources.html (rendered), resources.php (code only) | FIXED | FIXED |
| Dashboard | dashboard.html (rendered), dashboard.php (code only) | FIXED | PASS |
| About | about.html, about.php | FIXED | FIXED |
| Login | login.html, login.php | FIXED | FIXED |
| Sign-up | signup.html (rendered), signup.php (code only) | FIXED | FIXED |
| Lesson | learning.html, learning.php | FIXED | FIXED |
| Terms and privacy | terms.html/.php, privacy.html/.php | FIXED | FIXED |
| SweetAlert2 dialogs (third-party) | 3 PHP pages | N/A: its own animation, not changed (no new library or config) | PASS: centred, one choice, keyboard-focusable |
| Server endpoints (`process.php`, `login_process.php`, `update_progress.php`, `get_progress.php`, `logout.php`, `config.php`, `user.php`) | no UI | N/A | N/A |
| `style.css` | not linked by any page | N/A: unused | N/A |

## 4. Tokens and files

New file `ui.css`, linked after each page's own stylesheet on all 20 pages:

```css
--dur-press: 90ms;    --dur-fast: 120ms;    --dur-base: 200ms;    --dur-slow: 280ms;
--ease-out: cubic-bezier(0.2, 0, 0, 1);
--ease-in: cubic-bezier(0.4, 0, 1, 1);
--ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);
--t-interactive: background-color, color, border-color (fast), box-shadow (base), transform (press)
--press-scale: 0.97;
--radius: 8px;        /* moved here from the 8 page stylesheets */
--hit-min: 44px;
--focus-inner: #ffffff;  --focus-outer: #0f1724;  --error: #b42318;
```

The `--error` red is the only new colour; the focus and current-page colours come from your existing palette. Tell me if you want a different red.

Files changed:

- Added: `ui.css`, `UX_REPORT.md`
- CSS (on tokens; page fade and fade keyframes removed): `about.css`, `dashboard.css`, `home.css`, `index.css`, `learning.css`, `login.css`, `resources.css`, `signup.css`
- JS:
  - `about.js`, `dashboard.js`, `home.js`, `resources.js`: navigation hold removed, menu state added
  - `login.js`: busy, error and email cleanup
  - `signup.js`: busy, mismatch error and cleanup
  - `learning.js`: optimistic Done, check icon and undo on failure
- Pages:
  - all 20 `.html`/`.php` pages: `ui.css` link, `aria-expanded`, `aria-current`
  - login and sign-up: labels, autocomplete, button wording
  - `signup.php`: inline handler gets the busy state and cleanup
  - `learning.php`: `role="status"` on the progress text

## 5. Accessibility

- **Reduced motion:** `ui.css` and every page stylesheet switch off all animation and transition under `prefers-reduced-motion: reduce`. I verified this in Chrome: shake animation `none`, transitions `0s`. The press squash is also disabled there. The state changes themselves (colour, text, disabled) still happen, so no information is lost.
- **Keyboard:** no new elements; everything added is a state on existing links, buttons and inputs. Tab order is unchanged. Labels now focus their inputs.
- **Focus:** every link, button and input shows a 2 px white ring inside a 2 px dark ring, readable on light and dark backgrounds. I verified it by tabbing in Chrome. It replaces the old `outline: none` on inputs.
- **Screen readers:**
  - The menu button announces "Open menu" or "Close menu" and its expanded state.
  - The current page is marked with `aria-current`.
  - Busy buttons carry `aria-busy`, and error fields carry `aria-invalid`.
  - The lesson progress text is a `role="status"` live region.
  - Errors are always text in the dialog, never motion or colour alone.
- **Nothing blocks input:** the only delay on the site (the 400 ms navigation hold) is gone. Buttons are disabled only while their own request is in flight, and they re-enable on success or failure.
- **Tests and build:** there are none in the project. `php -l` passes on every PHP file and `node --check` on every JS file.

## 6. Not covered

- **`signup.php`, `resources.php`, `dashboard.php`:** not rendered, because they stop at "Connection failed" without MySQL (`dashboard.php` redirects to login without a session). I reviewed the code changes and measured the identical shared CSS and JS on the other pages, but I couldn't measure live hit areas or feedback on these three.
- **Real SweetAlert2 and jQuery from the CDN:** this sandbox has no internet, so a stub stood in for SweetAlert during tests and a local jQuery 3.6.1 stood in for 3.7.1. The code paths that call them didn't change shape.

## 7. Noted, out of scope (not changed)

- `learning.html` and `learning.php` never define `toggleMenu()`, so the menu button does nothing on mobile lesson pages.
- `signup.php` shows a green "Success!" dialog for every server reply, including "Email already registered!".
- Passwords are trimmed on both client and server, so a password with leading or trailing spaces is silently changed.
- Every "Learn More" and "Continue Learning" link opens the same lesson (subject 201).
- Lesson cards inherit a 300 px minimum height from `home.css`, which leaves empty space above "Mark as Done".
- The progress-bar width transition never runs, because widths are set on the server at page load.
- SweetAlert2's own open and close animation is a little over 300 ms and isn't controlled by these tokens.
- Mobile menu items sit over the page header text while open (an absolutely positioned dropdown).
- Earlier notes still apply (`/myProjects/` AJAX paths, missing jQuery on static form pages, contrast of white on `#7B9BB8`): see SITE_CHECK.md.
