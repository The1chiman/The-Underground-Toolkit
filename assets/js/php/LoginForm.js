/* Sign-in form on login.php. Sends email and password to login_process.php. */
class LoginForm extends FormController {
  constructor() {
    super('#loginForm', 'login_process.php');
    this.busyLabel = 'Signing in…';
  }

  validate() {
    return {
      email: this.clean('#email', FormController.email),
      password: $('#password').val().trim(),
    };
  }

  /** A wrong password (401) or a lockout (429) marks both fields, as before. */
  onFailure(xhr, error) {
    if (xhr && (xhr.status === 401 || xhr.status === 429)) {
      this.showError(xhr.responseText, $('#email, #password'));
      return;
    }
    super.onFailure(xhr, error);
  }

  onResponse(response) {
    if (response.includes('success')) {
      this.$button.text('Signed in');
      Swal.fire('Login Successful!', '', 'success').then(() => {
        window.location.href = 'dashboard.php';
      });
    } else {
      this.showError(response, $('#email, #password'));
    }
  }
}

$(() => new LoginForm());
