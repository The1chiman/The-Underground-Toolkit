<?php defined('UITK_APP') || exit; ?>
<?php
/** Layout without navigation, used by the full-screen landing page. */
use App\Core\View;
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title><?= View::e($title) ?></title>
  <meta name="theme-color" content="#3669A1" />
  <meta name="description" content="<?= View::e($description) ?>" />
  <link rel="icon" href="<?= View::asset('icons/favicon.ico') ?>" sizes="32x32" />
  <link rel="icon" href="<?= View::asset('icons/favicon.svg') ?>" type="image/svg+xml" />
  <link rel="apple-touch-icon" href="<?= View::asset('icons/apple-touch-icon.png') ?>" />
  <link rel="manifest" href="<?= View::asset('icons/site.webmanifest') ?>" />
<?php foreach ($styles as $href): ?>
  <link rel="stylesheet" href="<?= View::e(View::asset('css/' . $href)) ?>">
<?php endforeach; ?>
  <link rel="stylesheet" href="<?= View::asset('css/ui.css') ?>" />
</head>
<body class="fade">
<?= $content ?>
</body>
</html>
