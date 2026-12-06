<?php defined('UITK_APP') || exit; ?>
<?php /** Shown when logout.php is opened with GET: logging out needs a POST with the CSRF token. */ use App\Core\View; ?>
  <section class="form-container">
    <div class="form-box">
      <h2>Log out?</h2>
      <p class="form-subtitle">You will need to sign in again to see your progress.</p>
      <form method="post" action="logout.php">
        <input type="hidden" name="_token" value="<?= View::e($csrfToken) ?>">
        <button class="btn-signin" type="submit">Log out</button>
      </form>
    </div>
  </section>
