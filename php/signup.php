<?php
// Sign-up form. The work happens in app/Controllers/AuthController.php
require __DIR__ . '/app/bootstrap.php';

(new App\Controllers\AuthController())->showSignup();
