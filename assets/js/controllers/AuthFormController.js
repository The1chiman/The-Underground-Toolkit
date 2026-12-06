import { Controller } from '../core/Controller.js';
import { FormView } from '../views/FormView.js';
import { AccountModel } from '../models/AccountModel.js';

/**
 * Base class for the sign-in and sign-up forms. Handles the shared flow:
 * clear old errors, validate, show a busy button, call the account model, then go on or show the error.
 * Subclasses implement validate() and send(), and set busyText and doneText.
 */
class AuthFormController extends Controller {
  busyText = 'Sending…';
  doneText = 'Done';

  start() {
    this.view = new FormView(this.element(this.constructor.selector));
    this.view.onSubmit(() => this.submit());
  }

  /** Return true if the form can be sent; otherwise show an error and return false. */
  validate() { return true; }

  /** Send the form to the account model and return its { ok, error } result. */
  async send() { return { ok: false }; }

  /** Where to go after success. */
  destination() { return 'dashboard.html'; }

  /** Which fields to mark when the account model rejects the form. */
  errorFields() { return []; }

  async submit() {
    this.view.clearError();
    if (!this.validate()) return;
    this.view.busy(this.busyText);
    try {
      const result = await this.send();
      if (result.ok) {
        this.view.done(this.doneText);
        window.location.href = this.destination();
        return;
      }
      this.view.idle();
      this.view.showError(result.error, this.errorFields());
    } catch (err) {
      this.view.idle();
      this.view.showError(err.message, []);
    }
  }
}

/** Sign-in form on login.html. */
export class LoginController extends AuthFormController {
  static selector = '#loginForm';
  busyText = 'Signing in…';
  doneText = 'Signed in';

  validate() {
    const email = this.view.field('email');
    const password = this.view.field('password');
    email.value = AccountModel.cleanEmail(email.value);
    if (!this.view.form.checkValidity()) {
      this.view.showError('Enter your email address and password.', [email.value ? null : email, password.value ? null : password]);
      return false;
    }
    return true;
  }

  send() {
    return this.accounts.signIn(this.view.field('email').value, this.view.field('password').value);
  }

  errorFields() { return [this.view.field('email'), this.view.field('password')]; }

  /** Go back to the page that asked for sign-in (?next=page.html), or to the dashboard. */
  destination() {
    const next = new URLSearchParams(window.location.search).get('next');
    return next && /^[a-z]+\.html([?#].*)?$/.test(next) ? next : 'dashboard.html';
  }
}

/** Sign-up form on signup.html. */
export class SignupController extends AuthFormController {
  static selector = '#signupForm';
  busyText = 'Creating account…';
  doneText = 'Account created';

  validate() {
    const name = this.view.field('fullName');
    const email = this.view.field('email');
    const password = this.view.field('password');
    const confirm = this.view.field('conPassword');
    name.value = AccountModel.cleanName(name.value);
    email.value = AccountModel.cleanEmail(email.value);

    const problem =
      !name.value ? ['Enter your name.', name] :
      !email.value || !email.checkValidity() ? ['Enter a valid email address, like ana@example.com.', email] :
      password.value.length < 8 ? ['Use a password of at least 8 characters.', password] :
      password.value !== confirm.value ? ['The two passwords do not match.', confirm] :
      null;
    if (problem) {
      this.view.showError(problem[0], [problem[1]]);
      return false;
    }
    return true;
  }

  send() {
    return this.accounts.signUp(this.view.field('fullName').value, this.view.field('email').value, this.view.field('password').value);
  }

  errorFields() { return [this.view.field('email')]; }
}
