import { Controller } from '../core/Controller.js';
import { NavView } from '../views/NavView.js';

/** Runs on every page: shows "Log out" in the menu while someone is signed in. */
export class NavController extends Controller {
  static selector = null; // every page

  start() {
    if (!this.accounts.current()) return;
    new NavView().showSignedIn(async () => {
      await this.accounts.signOut();
      window.location.href = 'home.html';
    });
  }
}
