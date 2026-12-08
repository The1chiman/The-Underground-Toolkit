import { Model } from '../core/Model.js';
import { firebase } from '../core/Firebase.js';

/**
 * Accounts with Firebase Authentication (email and password).
 * Firebase stores and hashes the password; this model only keeps the signed-in user in memory.
 * Call ready() once at startup, then current() is synchronous like before.
 */
export class AccountModel extends Model {
  constructor(storage) {
    super(storage);
    /** Awaited with the email after every sign in or sign up. Set by the app. */
    this.onSignIn = async () => {};
    this.fb = null;
    this.user = null;
  }

  static cleanEmail(value) { return String(value || '').trim().toLowerCase(); }
  static cleanName(value) { return String(value || '').trim().replace(/\s+/g, ' '); }

  /** Friendly text for Firebase error codes. Wrong email and wrong password look the same on purpose. */
  static message(error) {
    switch (error && error.code) {
      case 'auth/email-already-in-use': return 'An account with this email already exists. Sign in instead.';
      case 'auth/invalid-email': return 'Enter a valid email address, like ana@example.com.';
      case 'auth/weak-password': return 'Use a stronger password of at least 8 characters.';
      case 'auth/too-many-requests': return 'Too many attempts. Wait a few minutes and try again.';
      case 'auth/network-request-failed': return 'Could not reach the server. Check your connection and try again.';
      case 'auth/requires-recent-login': return 'For security, sign out, sign back in, and try again.';
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
      case 'auth/invalid-login-credentials': return 'Email or password is incorrect.';
      default: return 'Something went wrong. Please try again.';
    }
  }

  static UNAVAILABLE = { ok: false, error: 'Accounts are not available right now. You can still use the lessons without signing in.' };

  /** Wait for Firebase to load and restore any saved sign-in. Safe to call when Firebase is not set up. */
  async ready() {
    this.fb = await firebase();
    if (!this.fb) return;
    await this.fb.auth.authStateReady();
    this.user = this.fb.auth.currentUser;
  }

  /** The signed-in account as { name, email }, or null. */
  current() {
    return this.user ? { name: this.user.displayName || this.user.email, email: this.user.email, uid: this.user.uid } : null;
  }

  async signUp(name, email, password) {
    if (!this.fb) return AccountModel.UNAVAILABLE;
    name = AccountModel.cleanName(name);
    email = AccountModel.cleanEmail(email);
    try {
      const { user } = await this.fb.authM.createUserWithEmailAndPassword(this.fb.auth, email, password);
      await this.fb.authM.updateProfile(user, { displayName: name });
      this.user = user;
    } catch (error) {
      return { ok: false, field: 'email', error: AccountModel.message(error) };
    }
    await this.startSession(email);
    return { ok: true };
  }

  async signIn(email, password) {
    if (!this.fb) return AccountModel.UNAVAILABLE;
    email = AccountModel.cleanEmail(email);
    try {
      const { user } = await this.fb.authM.signInWithEmailAndPassword(this.fb.auth, email, password);
      this.user = user;
    } catch (error) {
      return { ok: false, error: AccountModel.message(error) };
    }
    await this.startSession(email);
    return { ok: true };
  }

  /** Moving guest progress into the account must not make a successful sign in look failed. */
  async startSession(email) {
    try { await this.onSignIn(email); } catch (error) { console.error('Could not move guest progress:', error); }
  }

  async signOut() {
    if (this.fb) await this.fb.authM.signOut(this.fb.auth);
    this.user = null;
  }

  /** Delete the signed-in account from Firebase. Returns { ok, error }. */
  async deleteCurrent() {
    if (!this.user) return { ok: true };
    try {
      await this.fb.authM.deleteUser(this.user);
      this.user = null;
      return { ok: true };
    } catch (error) {
      return { ok: false, error: AccountModel.message(error) };
    }
  }
}
