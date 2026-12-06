<?php defined('UITK_APP') || exit; ?>
<?php
/** Top navigation. $current is the page to mark with aria-current. */
use App\Core\Session;
use App\Core\View;

$links = ['home' => 'Home', 'resources' => 'Resources', 'dashboard' => 'Dashboard', 'about' => 'About'];
$mark = fn(string $page) => $current === $page ? ' aria-current="page"' : '';
?>
    <div class="top">
      <a href="index.php" class="logo"><h1>The Underground IT Toolkit</h1></a>
      <button class="hamburger" type="button" aria-label="Open menu" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/></svg></button>
      <nav>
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
