# How the code is organized

The project has two versions of the same site, and both now follow **MVC** (Model, View, Controller):

| Part | Job | Never does |
|------|-----|-----------|
| **Model** | Owns the data and its rules: lessons, accounts, progress | Touch the page or HTML |
| **View** | Turns data into HTML | Read or save data |
| **Controller** | Handles one page: asks models for data, passes it to a view, reacts to clicks and form posts | Contain HTML or SQL |

The static site's URLs did not change (`home.html`, `login.html` and the rest). The PHP version now lives under `php/` (for example `php/home.php`).

## Version 1: PHP + MySQL (`php/` and `php/app/`)

Every PHP page in `php/` is a 4-line entry file that hands the request to a controller:

```php
<?php
// php/home.php: Home page with the featured topics. The work happens in app/Controllers/PageController.php
require __DIR__ . '/app/bootstrap.php';
(new App\Controllers\PageController())->home();
```

```
php/app/
  bootstrap.php            autoloads classes (App\Models\User -> app/Models/User.php), starts the session
  Core/                    base classes every other class builds on
    Controller.php         abstract: render(), json(), text(), redirect(), requireLogin()
    Model.php              abstract: gives each model the database connection ($this->db)
    View.php               renders a template inside a layout; View::e() escapes output; View::asset() points to /assets
    Database.php           one shared PDO connection, settings still from config.php
    Session.php            sign-in state; HttpOnly + SameSite cookie, new ID at login
    Csrf.php               per-session token and same-origin check for every POST
    SecurityHeaders.php    CSP, framing, nosniff, referrer and permissions headers
    SecurityLog.php        security events as JSON lines in the error log
    Validator.php          server-side input rules
  Models/
    User.php               extends Model: authenticate (bcrypt cost 12), emailExists, create
    RateLimiter.php        extends Model: login and sign-up limits (auth_attempts table)
    Progress.php           extends Model: finishedPartsBySubject, markDone
    Subject.php            one topic; Subject::percent() turns finished parts into %
    SubjectCatalog.php     the eight topics and the home-page cards
  Controllers/
    PageController.php     extends Controller: landing, home, about, terms, privacy
    ProgressController.php extends Controller: resources, dashboard, learning, markDone (update_progress.php)
    AuthController.php     extends Controller: showLogin, showSignup, login, register, logout
  Views/
    layouts/main.php       head, nav, footer around every page
    layouts/bare.php       the full-screen landing page
    partials/              nav.php, footer.php, card-image.php
    pages/                 one template per page
```

| Entry file | Controller method |
|------------|-------------------|
| index.php | PageController::landing |
| home.php, about.php, terms.php, privacy.php | PageController::home / about / terms / privacy |
| resources.php, dashboard.php, learning.php | ProgressController::resources / dashboard / learning |
| update_progress.php | ProgressController::markDone |
| login.php, signup.php | AuthController::showLogin / showSignup |
| login_process.php, process.php, logout.php | AuthController::login / register / logout |

Also in `php/`: `config.php` (database settings), `get_progress.php` (broken and not used; see SITE_CHECK.md), `user.php` (empty).

Browser scripts for the PHP pages live in `assets/js/php/`. CSS, images and icons in `assets/` are shared by both versions. `FormController` is the base class for `LoginForm` and `SignupForm`; `LessonProgress` handles the Mark as Done buttons.

## Version 2: static site on GitHub Pages (`*.html` and `assets/js/`)

Pages load one script, `<script type="module" src="assets/js/main.js">`, plus `assets/js/menu.js` for the mobile menu.

```
assets/js/
  main.js                       creates the models, then starts each controller whose element is on the page
  menu.js                       mobile menu, shared with the PHP pages
  data/lessons.js               the lesson content (8 topics x 4 parts)
  core/
    Model.js, View.js, Controller.js   base classes
    Storage.js                  localStorage wrapper
  models/
    LessonCatalog.js            find topics, featured topics, next topic
    AccountModel.js             extends Model: sign up, sign in, sign out, delete
    ProgressModel.js            extends Model: parts done, stats per topic, reset
    PasswordHasher.js           PBKDF2 password hashing
  views/
    CardListView.js             extends View: base for card grids
      FeaturedTopicsView.js     extends CardListView: home cards
      AllTopicsView.js          extends CardListView: resources cards
    DashboardView.js, LessonView.js, FormView.js, NavView.js
  controllers/
    NavController.js            every page: "Log out" when signed in
    TopicListController.js      base for HomeController and ResourcesController
    DashboardController.js, LessonController.js
    AuthFormController.js       base for LoginController and SignupController
```

### Inheritance at a glance

```
PHP                                   JavaScript
Controller                            Controller
 ├─ PageController                     ├─ NavController
 ├─ ProgressController                 ├─ TopicListController
 └─ AuthController                     │   ├─ HomeController
Model                                  │   └─ ResourcesController
 ├─ User                               ├─ DashboardController
 └─ Progress                           ├─ LessonController
                                       └─ AuthFormController
FormController (js/php)                    ├─ LoginController
 ├─ LoginForm                              └─ SignupController
 └─ SignupForm                        Model
                                       ├─ AccountModel
                                       └─ ProgressModel
                                      View
                                       ├─ CardListView
                                       │   ├─ FeaturedTopicsView
                                       │   └─ AllTopicsView
                                       ├─ DashboardView, LessonView, FormView
```

## Adding something new

- **A new static page section:** write a view (extends `View`) and a controller (extends `Controller`) with a `static selector` for its container, then add the controller to the list in `assets/js/main.js`.
- **A new PHP page:** add a method to a controller, a template in `php/app/Views/pages/`, and a 4-line entry file in `php/`.
- **A new database query:** add a method to the matching model in `php/app/Models/`. Controllers and views never contain SQL.
- **A new lesson:** add it to `assets/js/data/lessons.js`.

## Requirements

- PHP 8.1 or newer: the code uses readonly properties and spread with string keys.
- The static site uses ES modules, so it must be served over http(s) (GitHub Pages, `php -S`, any local server). Opening the HTML files straight from disk (`file://`) no longer runs the scripts.
