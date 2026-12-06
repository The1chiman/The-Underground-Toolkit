<?php
namespace App\Core;

defined('UITK_APP') || exit;

/**
 * Protects every form post and AJAX call from being sent by another website.
 * Each session has a random token. Pages put it in <meta name="csrf-token">, and the scripts send it back
 * in the X-CSRF-Token header (or a hidden _token field). Requests from another origin are refused too.
 */
class Csrf
{
    public static function token(): string
    {
        if (empty($_SESSION['csrf_token'])) {
            $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        }
        return $_SESSION['csrf_token'];
    }

    public static function rotate(): void
    {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }

    public static function isValid(): bool
    {
        $sent = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? ($_POST['_token'] ?? '');
        $expected = $_SESSION['csrf_token'] ?? '';
        return $expected !== '' && is_string($sent) && hash_equals($expected, $sent) && self::sameOrigin();
    }

    /** If the browser says where the request came from, it must be this site. */
    private static function sameOrigin(): bool
    {
        $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
        if ($origin === '') {
            return true;
        }
        $host = $_SERVER['HTTP_HOST'] ?? '';
        return parse_url($origin, PHP_URL_HOST) . (parse_url($origin, PHP_URL_PORT) ? ':' . parse_url($origin, PHP_URL_PORT) : '') === $host;
    }
}
