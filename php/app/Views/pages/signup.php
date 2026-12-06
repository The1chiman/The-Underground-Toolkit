<?php defined('UITK_APP') || exit; ?>
<?php /** Sign-up form; js/php/SignupForm.js sends it to process.php. */ ?>
  <section class="form-container">
    <div class="form-box">
      <h2>Create Your Account</h2>
      <p class="form-subtitle">An account saves your progress through each topic.</p>
      <form id="signupForm">
        <label for="fullName">Full Name:</label>
        <input type="text" id="fullName" name="fullName" autocomplete="name" maxlength="100" required>

        <label for="email">Email Address:</label>
        <input type="email" id="email" name="email" autocomplete="email" autocapitalize="off" spellcheck="false" maxlength="254" required>

        <label for="password">Password:</label>
        <input type="password" id="password" name="password" autocomplete="new-password" minlength="8" maxlength="128" required>

        <label for="conPassword">Confirm Password:</label>
        <input type="password" id="conPassword" name="conPassword" autocomplete="new-password" required>

        <button class="btn-signin" type="submit" id="register">Sign Up</button>
      </form>
      <p class="form-privacy">We use your email only for your account. See the <a href="privacy.php">privacy policy</a>.</p>
      <div class="form-footer">
        <p>Already have an account?<br><a href="login.php" class="signup-link">Sign in</a></p>
      </div>
    </div>
  </section>
