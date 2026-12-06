<?php defined('UITK_APP') || exit; ?>
<?php
/** Home page. $cards comes from SubjectCatalog::featured(). */
use App\Core\View;
?>
    <div class="upper">
      <h2 class="title-upper">Start here</h2>
      <p class="p-upper">Six topics that IT classes tend to skip. Pick one to open its lessons.</p>
    </div>

    <section class="content">
      <h2>Featured Topics</h2>
      <div class="cards">
<?php foreach ($cards as $i => [$heading, $text, $image, $alt]): ?>
        <div class="card">
          <?= View::partial('partials/card-image', ['src' => $image, 'alt' => $alt, 'index' => $i]) ?>

          <h3><?= View::e($heading) ?></h3>
          <p><?= View::e($text) ?></p>
          <a href="learning.php" class="btn">Learn More</a>
        </div>
<?php endforeach; ?>
      </div>
    </section>
