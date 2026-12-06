<?php defined('UITK_APP') || exit; ?>
<?php
/** Site footer with the secondary links. */
use App\Core\Session;
use App\Core\View;

$links = ['home' => 'Home', 'resources' => 'Resources', 'dashboard' => 'Dashboard', 'about' => 'About', 'terms' => 'Terms', 'privacy' => 'Privacy'];
$mark = fn(string $page) => $current === $page ? ' aria-current="page"' : '';
?>
    <footer>
      <div class="footer-left">
        <p>© 2025 The Underground IT Toolkit. All rights reserved.</p>
      </div>
      <div class="footer-right">
        <nav class="footer-nav" aria-label="footer navigation">
<?php foreach ($links as $page => $label): ?>
          <a href="<?= $page ?>.php"<?= $mark($page) ?>><?= $label ?></a>
<?php endforeach; ?>
<?php if (Session::isLoggedIn()): ?>
          <form class="nav-logout" method="post" action="logout.php"><input type="hidden" name="_token" value="<?= View::e($csrfToken) ?>"><button type="submit">Logout</button></form>
<?php else: ?>
          <a href="login.php"<?= $mark('login') ?>>Login</a>
<?php endif; ?>
        </nav>
      </div>
    </footer>
