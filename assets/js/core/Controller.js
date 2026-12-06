/**
 * Base class for controllers. A controller connects models and views for one part of a page:
 * it reads data from models, gives it to a view, and handles what the visitor clicks or submits.
 *
 * Each subclass sets `static selector`: the controller runs only on pages that contain that element.
 */
export class Controller {
  static selector = null;

  static appliesTo(doc) {
    return this.selector === null || doc.querySelector(this.selector) !== null;
  }

  /** @param {{catalog, accounts, progress}} app the shared models */
  constructor(app) {
    this.app = app;
    this.catalog = app.catalog;
    this.accounts = app.accounts;
    this.progress = app.progress;
  }

  /** Called once when the page is ready. Subclasses override. */
  start() {}

  element(selector) {
    return document.querySelector(selector);
  }
}
