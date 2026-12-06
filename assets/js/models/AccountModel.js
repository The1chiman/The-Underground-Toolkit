import { Model } from '../core/Model.js';
import { PasswordHasher } from './PasswordHasher.js';

/**
 * Accounts stored in this browser only.
 * Storage keys: "users" { [email]: { name, email, salt, hash, created } } and "session" (signed-in email).
 */
export class AccountModel extends Model {
  constructor(storage) {
    super(storage);
    /** Called with the email whenever someone signs in or signs up. Set by the app. */
    this.onSignIn = () => {};
  }

  static cleanEmail(value) { return String(value || '').trim().toLowerCase(); }
  static cleanName(value) { return String(value || '').trim().replace(/\s+/g, ' '); }

  users() {
    return this.storage.get('users', {});
  }

  /** The signed-in account as { name, email }, or null. */
  current() {
    const email = this.storage.get('session', null);
    const all = this.users();
    return email && all[email] ? { name: all[email].name, email } : null;
  }

  async signUp(name, email, password) {
    name = AccountModel.cleanName(name);
    email = AccountModel.cleanEmail(email);
    const all = this.users();
    if (all[email]) {
      return { ok: false, field: 'email', error: 'An account with this email already exists in this browser. Sign in instead.' };
    }
    const salt = PasswordHasher.newSalt();
    const hash = await PasswordHasher.hash(password, salt);
    all[email] = { name, email, salt, hash, iterations: PasswordHasher.ITERATIONS, created: new Date().toISOString() };
    this.storage.set('users', all);
    this.startSession(email);
    return { ok: true };
  }

  async signIn(email, password) {
    email = AccountModel.cleanEmail(email);
    const account = this.users()[email];
    if (!account) return { ok: false, error: 'Email or password is incorrect.' };
    const rounds = account.iterations || PasswordHasher.LEGACY_ITERATIONS;
    const hash = await PasswordHasher.hash(password, account.salt, rounds);
    if (hash !== account.hash) return { ok: false, error: 'Email or password is incorrect.' };
    if (rounds < PasswordHasher.ITERATIONS) await this.upgradeHash(email, password);
    this.startSession(email);
    return { ok: true };
  }

  /** Re-hash an older account with the current number of rounds (new salt too). */
  async upgradeHash(email, password) {
    const salt = PasswordHasher.newSalt();
    const hash = await PasswordHasher.hash(password, salt);
    const all = this.users();
    if (!all[email]) return;
    Object.assign(all[email], { salt, hash, iterations: PasswordHasher.ITERATIONS });
    this.storage.set('users', all);
  }

  startSession(email) {
    this.storage.set('session', email);
    this.onSignIn(email);
  }

  signOut() {
    this.storage.remove('session');
  }

  /** Remove the signed-in account from this browser and sign out. */
  deleteCurrent() {
    const user = this.current();
    if (!user) return;
    const all = this.users();
    delete all[user.email];
    this.storage.set('users', all);
    this.signOut();
  }
}
