<?php defined('UITK_APP') || exit; ?>
<?php /** Sign-in form; js/php/LoginForm.js sends it to login_process.php. */ ?>
  <section class="form-container">
    <div class="form-box">
      <h2>Welcome Back</h2>
      <p class="form-subtitle">Sign in to see your progress.</p>
      <form id="loginForm">
        <label for="email">Email Address:</label>
        <input type="email" name="email" id="email" autocomplete="email" autocapitalize="off" spellcheck="false" required>
        <label for="password">Password:</label>
        <input type="password" name="password" id="password" autocomplete="current-password" required>
        <button class="btn-signin" type="submit">Sign in</button>
      </form>
      <p class="form-privacy">We use your email only for your account. See the <a href="privacy.php">privacy policy</a>.</p>
      <div class="form-footer">
        <p>Don't have an account?<br><a href="signup.php" class="signup-link">Sign up</a></p>
      </div>
    </div>
  </section>

  
