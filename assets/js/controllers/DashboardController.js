import { Controller } from '../core/Controller.js';
import { DashboardView } from '../views/DashboardView.js';

/** Dashboard: totals, last topic studied, where to continue, and deleting your data. */
export class DashboardController extends Controller {
  static selector = '#dashboard-progress';

  start() {
    const view = new DashboardView();
    const user = this.accounts.current();
    const all = this.progress.all();
    const items = this.catalog.all().map((subject) => ({ subject, stats: this.progress.stats(subject, all) }));

    const doneTotal = items.reduce((sum, item) => sum + item.stats.done, 0);
    const partsTotal = items.reduce((sum, item) => sum + item.stats.total, 0);
    const latest = items.filter((item) => item.stats.last)
      .reduce((best, item) => (!best || item.stats.last > best.stats.last ? item : best), null);
    const target = latest && latest.stats.next ? latest : items.find((item) => item.stats.next) || null;

    view.showRows(items);
    view.showSummary(user, doneTotal, partsTotal, items.length, latest);
    view.showContinue(target, doneTotal > 0);
    view.showAccount(user);
    view.onClear(() => this.clear(user));
  }

  clear(user) {
    const message = user
      ? 'Delete your account and all your progress from this browser? This cannot be undone.'
      : 'Reset all progress saved in this browser? This cannot be undone.';
    if (!window.confirm(message)) return;
    this.progress.reset();
    if (user) this.accounts.deleteCurrent();
    window.location.reload();
  }
}
