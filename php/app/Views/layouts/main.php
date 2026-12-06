<?php defined('UITK_APP') || exit; ?>
<?php
/**
 * Shared page layout: head, top navigation, the page ($content), footer and scripts.
 * Expects: $title, $description, $styles (page CSS files), optional $scripts, $current (nav item to mark).
 */
use App\Core\View;
?>
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title><?= View::e($title) ?></title>
    <meta name="theme-color" content="#3669A1" />
    <meta name="description" content="<?= View::e($description) ?>" />
    <meta name="csrf-token" content="<?= View::e($csrfToken ?? '') ?>" />
    <link rel="icon" href="<?= View::asset('icons/favicon.ico') ?>" sizes="32x32" />
    <link rel="icon" href="<?= View::asset('icons/favicon.svg') ?>" type="image/svg+xml" />
    <link rel="apple-touch-icon" href="<?= View::asset('icons/apple-touch-icon.png') ?>" />
    <link rel="manifest" href="<?= View::asset('icons/site.webmanifest') ?>" />
<?php foreach ($styles as $href): ?>
    <link rel="stylesheet" href="<?= View::e(View::asset('css/' . $href)) ?>" />
<?php endforeach; ?>
    <link rel="stylesheet" href="<?= View::asset('css/ui.css') ?>" />
    <script src="<?= View::asset('js/menu.js') ?>" defer></script>
  </head>
  <body>
<?= View::partial('partials/nav', ['current' => $current ?? '', 'csrfToken' => $csrfToken ?? '']) ?>
<?= $content ?>
<?= View::partial('partials/footer', ['current' => $current ?? '', 'csrfToken' => $csrfToken ?? '']) ?>
<?php foreach ($scripts ?? [] as $src): ?>
    <script src="<?= View::e(View::asset($src)) ?>"<?= View::integrity($src) ?>></script>
<?php endforeach; ?>
  </body>
</html>
