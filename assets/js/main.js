/*
 * Entry point for the static site (loaded with <script type="module" src="js/main.js">).
 *
 *   models/       data and rules: lessons, accounts, progress (saved in this browser)
 *   views/        turn data into HTML and update the page
 *   controllers/  connect the two for one part of a page and handle clicks and forms
 *
 * Each controller declares the element it needs (static selector) and only runs on pages that have it.
 */
import { LESSONS } from './data/lessons.js';
import { Storage } from './core/Storage.js';
import { LessonCatalog } from './models/LessonCatalog.js';
import { AccountModel } from './models/AccountModel.js';
import { ProgressModel } from './models/ProgressModel.js';
import { NavController } from './controllers/NavController.js';
import { HomeController, ResourcesController } from './controllers/TopicListController.js';
import { DashboardController } from './controllers/DashboardController.js';
import { LessonController } from './controllers/LessonController.js';
import { LoginController, SignupController } from './controllers/AuthFormController.js';

const storage = new Storage();
const accounts = new AccountModel(storage);
const progress = new ProgressModel(storage, accounts);
accounts.onSignIn = (email) => progress.adoptGuestProgress(email);

const app = { catalog: new LessonCatalog(LESSONS), accounts, progress };

const CONTROLLERS = [
  NavController,
  HomeController,
  ResourcesController,
  DashboardController,
  LessonController,
  LoginController,
  SignupController,
];

for (const ControllerClass of CONTROLLERS) {
  if (ControllerClass.appliesTo(document)) new ControllerClass(app).start();
}
