<?php
// About the project and team. The work happens in app/Controllers/PageController.php
require __DIR__ . '/app/bootstrap.php';

(new App\Controllers\PageController())->about();
