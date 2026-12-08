# The Underground IT Toolkit

Practical IT lessons for students: Git and GitHub, debugging, cloud deployment, teamwork, databases, clean code, the command line and documentation, with progress tracking.

There are two versions of the site in this repository:

- **Static site (live on GitHub Pages):** the `.html` pages in this folder. Accounts use Firebase Authentication and progress is saved in Cloud Firestore (guests keep progress in their browser). Setup is below.
- **PHP + MySQL version:** everything in `php/`. Accounts and progress are saved in a database.

## Folders

```
index.html … privacy.html   the 10 static pages (they stay here so the live URLs don't change)
assets/
  css/                      stylesheets (one per page, plus ui.css shared by all)
  images/                   topic pictures
  icons/                    favicon, app icons, site.webmanifest
  js/                       static site code (MVC), menu.js (shared), php/ (scripts for the PHP pages)
php/                        PHP version: one small entry file per page, config.php
  app/                      PHP classes: Core/, Models/, Controllers/, Views/
docs/                       reports (SITE_CHECK, UX_REPORT, SPEED_REPORT, ARCHITECTURE, SECURITY_REPORT) and screenshots/
migrations/                 database index migration for MySQL
tests/                      PHP and browser tests, see tests/README.md
.github/workflows/          GitHub Pages deployment
```

How the code is organized (models, views, controllers and the class hierarchy) is explained in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Run it locally

    php -S localhost:8000

- Static site: http://localhost:8000/index.html
- PHP version: http://localhost:8000/php/index.php. It needs MySQL, the migrations in `migrations/`, and database settings: copy `php/config.local.example.php` to `php/config.local.php` and fill it in (that file is never committed).

The static site uses JavaScript modules, so open it through a local server rather than double-clicking the HTML files.

The reports in `docs/` were written step by step. File paths in the older ones describe the layout at that time; ARCHITECTURE.md is current.

## Firebase setup (static site)

1. In the [Firebase console](https://console.firebase.google.com) create a project, add a **Web app**, and copy its config into `assets/js/firebase-config.js`. Until you do, the site runs without accounts.
2. **Authentication → Sign-in method:** turn on **Email/Password**.
3. **Firestore Database:** create a database, then paste `firestore.rules` into the **Rules** tab and publish.
4. **Authentication → Settings → Authorized domains:** add your GitHub Pages domain (for example `the1chiman.github.io`).
5. Pages load the Firebase library from `www.gstatic.com`, which each page's Content Security Policy already allows.

The PHP + MySQL version does not use Firebase and has its own accounts.
