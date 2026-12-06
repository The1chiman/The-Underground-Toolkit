import { View } from '../core/View.js';

/** A sign-in or sign-up form: its fields, the inline message box and the submit button states. */
export class FormView extends View {
  constructor(form) {
    super(form);
    this.form = form;
    this.message = form.querySelector('.form-message');
    this.button = form.querySelector('button[type="submit"]');
    this.label = this.button.textContent;
  }

  field(id) {
    return this.form.querySelector('#' + id);
  }

  /** Show the message, mark the fields as invalid and shake the form box once. */
  showError(message, fields = []) {
    this.message.textContent = message;
    this.message.hidden = false;
    fields.forEach((f) => { if (f) f.setAttribute('aria-invalid', 'true'); });
    View.shake(this.form.closest('.form-box'));
  }

  clearError() {
    this.message.hidden = true;
    this.message.textContent = '';
    this.form.querySelectorAll('[aria-invalid]').forEach((f) => f.removeAttribute('aria-invalid'));
  }

  busy(text) {
    this.button.disabled = true;
    this.button.setAttribute('aria-busy', 'true');
    this.button.textContent = text;
  }

  idle() {
    this.button.disabled = false;
    this.button.removeAttribute('aria-busy');
    this.button.textContent = this.label;
  }

  done(text) {
    this.button.textContent = text;
  }

  onSubmit(handler) {
    this.form.addEventListener('submit', (event) => {
      event.preventDefault();
      handler();
    });
  }
}
