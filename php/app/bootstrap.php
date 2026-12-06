<?php
/**
 * Loaded by every PHP entry file (home.php, login.php, update_progress.php ...).
 * Sets up class autoloading, safe error handling, security headers and the session.
 *
 *   App\Core\Controller      -> app/Core/Controller.php
 *   App\Models\User          -> app/Models/User.php
 */
define('UITK_APP', true);   // files in app/ refuse to run unless loaded through here

// Never show PHP errors, file paths or SQL to visitors; they go to the server's error log instead.
// Set APP_DEBUG=1 in the environment on your own machine to see them while developing.
ini_set('display_errors', getenv('APP_DEBUG') === '1' ? '1' : '0');
ini_set('log_errors', '1');

spl_autoload_register(function (string $class): void {
    $prefix = 'App\\';
    if (strncmp($class, $prefix, strlen($prefix)) !== 0) {
        return;
    }
    $file = __DIR__ . '/' . str_replace('\\', '/', substr($class, strlen($prefix))) . '.php';
    if (is_file($file)) {
        require $file;
    }
});

App\Core\SecurityHeaders::send();
App\Core\Session::start();
