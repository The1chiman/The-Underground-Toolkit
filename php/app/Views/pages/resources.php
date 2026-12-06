<?php defined('UITK_APP') || exit; ?>
<?php
/** All topics with progress. $subjects: Subject[]; $finished: finished parts per subject id. */
use App\Core\View;
use App\Models\Subject;
?>
  <div class="upper">
    <h2 class="title-upper">Learning Resources</h2>
    <p class="p-upper">Eight topics, each marked Beginner, Intermediate or Advanced.</p>
  </div>

  <section class="content">
    <h2>Learning Resources</h2>
    <div class="cards">
<?php foreach ($subjects as $i => $s): $progress = Subject::percent($finished[$s->id] ?? 0); ?>
      <div class="card">
        <?= View::partial('partials/card-image', ['src' => $s->image, 'alt' => $s->title, 'index' => $i]) ?>

        <div class="card-header">
          <h3><?= View::e($s->title) ?></h3>
          <span class="level-badge"><?= View::e($s->level) ?></span>
        </div>
        <p><?= View::e($s->description) ?></p>
        <div class="progress-section">
          <div class="progress-label">
            <span>PROGRESS</span>
            <span class="progress-percent"><?= $progress ?>%</span>
          </div>
          <div class="progress-bar">
            <div class="progress-fill" data-progress="<?= $progress ?>"></div>
          </div>
        </div>
        <a href="learning.php?subject=<?= $s->id ?>" class="continue-link">Continue Learning</a>
      </div>
<?php endforeach; ?>
    </div>
  </section>
