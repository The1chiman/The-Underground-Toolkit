<?php defined('UITK_APP') || exit; ?>
<?php
/** Signed-in dashboard. $fullName, $subjects: Subject[], $finished: finished parts per subject id. */
use App\Core\View;
use App\Models\Subject;
?>
  <div class="user-section">
    <div class="user-avatar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></div>
    <div class="user-info">
      <h2>Welcome, <?= View::e($fullName) ?>!</h2>
      <p>Here's how far you've got in each topic.</p>
    </div>
  </div>

  <section class="progress-container">
    <h3>Your Progress</h3>
    <p class="progress-subtitle">Each topic has four parts. Finishing a part adds 25%.</p>

    <div class="progress-cards">
<?php foreach ($subjects as $s): $progress = Subject::percent($finished[$s->id] ?? 0); ?>
      <div class="progress-card">
        <div class="course-name"><?= View::e($s->title) ?></div>
        <div class="progress-bar">
          <div class="progress-fill" data-progress="<?= $progress ?>"></div>
        </div>
        <div class="progress-percent"><?= $progress ?>%</div>
      </div>
<?php endforeach; ?>
    </div>
  </section>
