<?php
// Home page with the featured topics. The work happens in app/Controllers/PageController.php
require __DIR__ . '/app/bootstrap.php';

(new App\Controllers\PageController())->home();
