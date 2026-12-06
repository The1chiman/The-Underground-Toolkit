<?php
/**
 * Copy this file to config.local.php and fill in your own values. config.local.php is listed in .gitignore.
 * Use a database account that can only read and write this app's tables, not root
 * (see migrations/2026_11_23_security.sql).
 */
defined('UITK_APP') || exit;

return [
    'host' => 'localhost',
    'name' => 'useraccounts',
    'user' => 'uitk_app',
    'pass' => 'replace-with-a-long-random-password',
];
