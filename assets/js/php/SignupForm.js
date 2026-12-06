/* Sign-up form on signup.php. Sends the new account to process.php. */
class SignupForm extends FormController {
  constructor() {
    super('#signupForm', 'process.php');
    this.busyLabel = 'Creating account…';
  }

  validate() {
    const fullName = this.clean('#fullName', FormController.name);
    const email = this.clean('#email', FormController.email);
    if (!this.$form[0].checkValidity()) {
      this.$form[0].reportValidity();          // the browser points at the empty or invalid field
      return null;
    }
    const password = $('#password').val();
    if (password.length < 8) {
      this.showError('Use a password of at least 8 characters.', $('#password'), $('#password'));
      return null;
    }
    if (password !== $('#conPassword').val()) {
      this.showError('Passwords do not match!', $('#conPassword'), $('#conPassword'));
      return null;
    }
    return { fullName, email, password };
  }

  onFailure(xhr, error) {
    if (xhr && xhr.status === 409) {
      this.idle();
      Swal.fire({ title: 'Error!', text: xhr.responseText, icon: 'error', confirmButtonText: 'OK' });
      return;
    }
    super.onFailure(xhr, error);
  }

  onResponse(response) {
    this.idle();
    const created = response.includes('Successful');
    Swal.fire({
      title: created ? 'Success!' : 'Error!',
      text: response,
      icon: created ? 'success' : 'error',
      confirmButtonText: 'OK',
    }).then((result) => {
      if (created && result.isConfirmed) window.location.href = 'login.php';
    });
  }
}

$(() => new SignupForm());
