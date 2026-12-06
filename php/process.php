<?php
// POST: create an account. The work happens in app/Controllers/AuthController.php
require __DIR__ . '/app/bootstrap.php';

(new App\Controllers\AuthController())->register();
