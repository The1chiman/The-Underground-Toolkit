/*
 * Base class for the PHP version's AJAX forms (sign-in and sign-up).
 * Holds what both forms share: cleaning input, the busy state on the button, and showing an error.
 * Subclasses set the endpoint and implement validate() and onResponse().
 * Needs jQuery and SweetAlert2 on the page.
 */
class FormController {
  constructor(formSelector, endpoint) {
    this.$form = $(formSelector);
    this.$button = this.$form.find('button[type="submit"]');
    this.label = this.$button.text();
    this.endpoint = endpoint;
    this.$form.on('submit', (event) => {
      event.preventDefault();
      this.submit();
    });
  }

  /** Read and clean one field, writing the cleaned value back so the visitor sees it. */
  clean(selector, transform) {
    const $field = $(selector);
    const value = transform($field.val());
    $field.val(value);
    return value;
  }

  static email(value) { return value.trim().toLowerCase(); }
  static name(value) { return value.trim().replace(/\s+/g, ' '); }

  /** Return the data to send, or null to stop (after showing an error). Subclasses override. */
  validate() { return {}; }

  /** Handle the server's plain-text answer. Subclasses override. */
  onResponse(response) {}

  submit() {
    this.$form.find('[aria-invalid]').removeAttr('aria-invalid');
    const data = this.validate();
    if (!data) return;
    this.busy();
    $.ajax({ type: 'POST', url: this.endpoint, data })
      .done((response) => this.onResponse(response))
      .fail((xhr, status, error) => this.onFailure(xhr, error));
  }

  /** The server answers problems with a status code and a short message; show that message. */
  onFailure(xhr, error) {
    const message = (xhr && xhr.responseText) ? xhr.responseText : 'Could not reach the server: ' + error;
    this.showError(message);
  }

  busy() {
    this.$button.prop('disabled', true).attr('aria-busy', 'true').text(this.busyLabel || 'Sending…');
  }

  idle() {
    this.$button.prop('disabled', false).removeAttr('aria-busy').text(this.label);
  }

  /** Red fields, one short shake, and the message as text in a dialog. */
  showError(message, $fields = $(), $shakeTarget = this.$form.closest('.form-box')) {
    this.idle();
    $fields.attr('aria-invalid', 'true');
    const element = $shakeTarget[0];
    if (element) {
      element.classList.remove('is-shake');
      void element.offsetWidth;
      element.classList.add('is-shake');
    }
    Swal.fire('Error', message, 'error');
  }
}
