<?php
// POST: check email and password. The work happens in app/Controllers/AuthController.php
require __DIR__ . '/app/bootstrap.php';

(new App\Controllers\AuthController())->login();
