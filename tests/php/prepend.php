<?php
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }   // test helper: never over HTTP
// Runs before a page in CLI tests: fakes the request and session, then records the queries the page ran.
$env = json_decode(getenv('TEST_REQUEST') ?: '{}', true);
$_SERVER['REQUEST_METHOD'] = $env['method'] ?? 'GET';
$_POST = $env['post'] ?? [];
$_GET = $env['get'] ?? [];
ini_set('session.save_path', sys_get_temp_dir());
ini_set('session.use_cookies', '0');
session_id('uitktest');
session_name('uitk_session');
@unlink(sys_get_temp_dir() . '/sess_uitktest');
session_start();
if (isset($env['user_id'])) {
    $_SESSION['user_id'] = $env['user_id'];
    $_SESSION['fullName'] = 'Test User';
}
// POST requests carry a valid CSRF token unless the test asks for a forged one
$_SESSION['csrf_token'] = 'test-token';
if ($_SERVER['REQUEST_METHOD'] === 'POST' && empty($env['no_token'])) {
    $_POST['_token'] = 'test-token';
}
session_write_close();
register_shutdown_function(function () {
    file_put_contents(getenv('TEST_LOG'), json_encode($GLOBALS['__query_log'] ?? []));
});
