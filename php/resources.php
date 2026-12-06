<?php
// All topics with the visitor's progress. The work happens in app/Controllers/ProgressController.php
require __DIR__ . '/app/bootstrap.php';

(new App\Controllers\ProgressController())->resources();
