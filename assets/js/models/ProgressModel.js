import { Model } from '../core/Model.js';

/**
 * Which lesson parts are done, stored per account (or "guest" when nobody is signed in).
 * Storage key "progress:<owner>": { [subjectId]: { [partNumber]: ISO date } }
 */
export class ProgressModel extends Model {
  /** @param {import('./AccountModel.js').AccountModel} accounts used to know whose progress to read */
  constructor(storage, accounts) {
    super(storage);
    this.accounts = accounts;
  }

  owner() {
    const user = this.accounts.current();
    return user ? user.email : 'guest';
  }

  all() {
    return this.storage.get('progress:' + this.owner(), {});
  }

  setDone(subjectId, part, done) {
    const all = this.all();
    const key = String(subjectId);
    all[key] = all[key] || {};
    if (done) all[key][part] = new Date().toISOString();
    else delete all[key][part];
    this.storage.set('progress:' + this.owner(), all);
  }

  /** Finished parts of one subject as { [partNumber]: ISO date }. */
  partsDone(subject) {
    return this.all()[String(subject.id)] || {};
  }

  /**
   * Summary for one subject: done, total, percent, next unfinished part, and when it was last studied.
   * Pass `all` when summarising many subjects so storage is read only once.
   */
  stats(subject, all = this.all()) {
    const mine = all[String(subject.id)] || {};
    const total = subject.parts.length;
    let done = 0, next = null, last = null;
    for (let i = 1; i <= total; i++) {
      if (mine[i]) {
        done++;
        if (!last || mine[i] > last) last = mine[i];
      } else if (next === null) {
        next = i;
      }
    }
    return { done, total, percent: Math.round((done / total) * 100), next, last };
  }

  /** Progress made before signing in moves into the account. */
  adoptGuestProgress(email) {
    const guest = this.storage.get('progress:guest', null);
    if (!guest) return;
    const mine = this.storage.get('progress:' + email, {});
    Object.keys(guest).forEach((sid) => {
      mine[sid] = mine[sid] || {};
      Object.keys(guest[sid]).forEach((pid) => { mine[sid][pid] = mine[sid][pid] || guest[sid][pid]; });
    });
    this.storage.set('progress:' + email, mine);
    this.storage.remove('progress:guest');
  }

  /** Delete all progress for whoever is signed in (or the guest). */
  reset() {
    this.storage.remove('progress:' + this.owner());
  }

  /** Link to a subject, jumping to the next unfinished part when the visitor has started it. */
  static link(subject, stats) {
    return 'learning.html?subject=' + subject.id + (stats.next && stats.done > 0 ? '#part-' + stats.next : '');
  }

  static actionLabel(stats) {
    if (stats.done === 0) return 'Start learning';
    if (stats.done === stats.total) return 'Review';
    return 'Continue learning';
  }
}
