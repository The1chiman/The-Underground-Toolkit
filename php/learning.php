<?php
// Lesson page. The work happens in app/Controllers/ProgressController.php
require __DIR__ . '/app/bootstrap.php';

(new App\Controllers\ProgressController())->learning();
