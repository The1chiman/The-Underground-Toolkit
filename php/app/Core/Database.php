<?php
namespace App\Core;

use PDO;

defined('UITK_APP') || exit;

/**
 * Gives every model the same PDO connection, opened only when the first query needs it.
 * The connection settings still live in config.php, which defines $db.
 * (The tests put their own config.php first on the include path to use SQLite instead of MySQL.)
 */
class Database
{
    private static ?PDO $connection = null;

    public static function connection(): PDO
    {
        if (self::$connection === null) {
            $config = stream_resolve_include_path('config.php') ?: dirname(__DIR__, 2) . '/config.php';
            require $config;          // defines $db
            self::$connection = $db;
        }
        return self::$connection;
    }
}
