import { Model } from '../core/Model.js';

/**
 * Which lesson parts are done.
 *   Signed in: saved in Firestore at users/{uid} as { progress: { "201_1": ISO date, ... }, updatedAt }.
 *              Kept in memory (this.remote) so reads stay synchronous; writes go to Firestore in order.
 *   Guest:     saved in this browser (localStorage key "progress:guest") and moved into the account on sign in.
 * In memory and for the views, progress is { [subjectId]: { [partNumber]: ISO date } }.
 */
export class ProgressModel extends Model {
  /** @param {import('./AccountModel.js').AccountModel} accounts used to know whose progress to read */
  constructor(storage, accounts) {
    super(storage);
    this.accounts = accounts;
    this.remote = {};
    this.queue = Promise.resolve();
  }

  /** { "201_1": date } to { 201: { 1: date } } */
  static nest(flat) {
    const out = {};
    Object.keys(flat || {}).forEach((key) => {
      const [sid, part] = key.split('_');
      (out[sid] = out[sid] || {})[part] = flat[key];
    });
    return out;
  }

  isRemote() {
    return Boolean(this.accounts.current() && this.accounts.fb);
  }

  docRef() {
    const { fb } = this.accounts;
    return fb.fsM.doc(fb.db, 'users', this.accounts.current().uid);
  }

  /** Read the signed-in account's progress from Firestore into memory. Call once after accounts.ready(). */
  async load() {
    if (!this.isRemote()) return;
    try {
      const snap = await this.accounts.fb.fsM.getDoc(this.docRef());
      this.remote = snap.exists() ? ProgressModel.nest(snap.data().progress) : {};
    } catch (error) {
      console.error('Could not load progress:', error);
      this.remote = {};
    }
  }

  /** Write changes ({ "201_1": date or deleteField() }) to Firestore, one write at a time, in order. */
  write(changes) {
    const { fsM } = this.accounts.fb;
    const ref = this.docRef();
    this.queue = this.queue
      .then(() => fsM.setDoc(ref, { progress: changes, updatedAt: fsM.serverTimestamp() }, { merge: true }))
      .catch((error) => console.error('Could not save progress:', error));
    return this.queue;
  }

  all() {
    return this.isRemote() ? this.remote : this.storage.get('progress:guest', {});
  }

  setDone(subjectId, part, done) {
    const sid = String(subjectId);
    const all = this.all();
    all[sid] = all[sid] || {};
    const when = new Date().toISOString();
    if (done) all[sid][part] = when;
    else delete all[sid][part];

    if (!this.isRemote()) {
      this.storage.set('progress:guest', all);
      return;
    }
    this.write({ [sid + '_' + part]: done ? when : this.accounts.fb.fsM.deleteField() });
  }

  /** Finished parts of one subject as { [partNumber]: ISO date }. */
  partsDone(subject) {
    return this.all()[String(subject.id)] || {};
  }

  /**
   * Summary for one subject: done, total, percent, next unfinished part, and when it was last studied.
   * Pass `all` when summarising many subjects so progress is read only once.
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

  /**
   * After signing in: load the account's saved progress, then add anything done as a guest or in the old
   * browser-only version of the site (keys "progress:guest" and "progress:<email>"). Existing dates win.
   */
  async adoptGuestProgress(email) {
    await this.load();
    const changes = {};
    ['progress:guest', 'progress:' + email].forEach((key) => {
      const local = this.storage.get(key, null);
      if (!local) return;
      Object.keys(local).forEach((sid) => Object.keys(local[sid]).forEach((part) => {
        this.remote[sid] = this.remote[sid] || {};
        if (!this.remote[sid][part]) {
          this.remote[sid][part] = local[sid][part];
          changes[sid + '_' + part] = local[sid][part];
        }
      }));
      this.storage.remove(key);
    });
    if (Object.keys(changes).length) await this.write(changes);
  }

  /** Delete all saved progress for whoever is signed in (or the guest). Resolves when it is gone. */
  async erase() {
    if (!this.isRemote()) {
      this.storage.remove('progress:guest');
      return;
    }
    this.remote = {};
    await this.queue;
    await this.accounts.fb.fsM.deleteDoc(this.docRef());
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
