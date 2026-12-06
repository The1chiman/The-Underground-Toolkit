<?php defined('UITK_APP') || exit; ?>
<?php
/** Card image: the first row loads at once (the first with high priority), the rest load as the visitor scrolls. */
use App\Core\View;

$loading = $index === 0 ? ' fetchpriority="high"' : ($index < 3 ? '' : ' loading="lazy"');
?>
<img class="card-img" src="<?= View::e(View::asset('images/' . $src)) ?>" alt="<?= View::e($alt) ?>" width="300" height="300" decoding="async"<?= $loading ?>>
