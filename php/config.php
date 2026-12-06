<?php
/**
 * Database connection, loaded by app/Core/Database.php.
 *
 * No passwords live in this file. Settings come from:
 *   1. config.local.php next to this file, if it exists (copy config.local.example.php; it is never committed), or
 *   2. the environment variables DB_HOST, DB_NAME, DB_USER and DB_PASS (set them on your host).
 * If neither is set, the site stops with a short message instead of guessing a default account.
 */
defined('UITK_APP') || exit;

$settings = is_file(__DIR__ . '/config.local.php')
    ? require __DIR__ . '/config.local.php'
    : ['host' => getenv('DB_HOST'), 'name' => getenv('DB_NAME'), 'user' => getenv('DB_USER'), 'pass' => getenv('DB_PASS')];

foreach (['host', 'name', 'user'] as $key) {
    if (empty($settings[$key])) {
        error_log('[uitk] Database setting missing: ' . $key);
        http_response_code(500);
        exit('The site is not configured yet.');
    }
}

try {
    $db = new PDO(
        "mysql:host={$settings['host']};dbname={$settings['name']};charset=utf8",
        $settings['user'],
        (string) ($settings['pass'] ?? ''),
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_EMULATE_PREPARES => false]
    );
} catch (PDOException $e) {
    error_log('[uitk] Database connection failed: ' . $e->getMessage());
    http_response_code(500);
    exit('The site is temporarily unavailable. Please try again later.');
}
