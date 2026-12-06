<?php
// Signed-in dashboard. The work happens in app/Controllers/ProgressController.php
require __DIR__ . '/app/bootstrap.php';

(new App\Controllers\ProgressController())->dashboard();
