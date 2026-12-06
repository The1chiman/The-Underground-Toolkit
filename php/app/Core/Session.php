<?php
namespace App\Core;

defined('UITK_APP') || exit;

/** Wrapper around $_SESSION with safe cookie settings, so controllers never touch the superglobal directly. */
class Session
{
    private const NAME = 'uitk_session';

    public static function isHttps(): bool
    {
        return ($_SERVER['HTTPS'] ?? '') !== '' && ($_SERVER['HTTPS'] ?? '') !== 'off';
    }

    public static function start(): void
    {
        if (session_status() !== PHP_SESSION_NONE) {
            return;
        }
        ini_set('session.use_strict_mode', '1');   // refuse session IDs the server did not create
        ini_set('session.use_only_cookies', '1');  // never accept the ID from the URL
        session_name(self::NAME);
        session_set_cookie_params([
            'lifetime' => 0,
            'path' => '/',
            'secure' => self::isHttps(),
            'httponly' => true,       // JavaScript cannot read the cookie
            'samesite' => 'Lax',      // not sent with cross-site form posts
        ]);
        session_start();
    }

    public static function isLoggedIn(): bool
    {
        return isset($_SESSION['user_id']);
    }

    public static function userId(): ?int
    {
        return isset($_SESSION['user_id']) ? (int) $_SESSION['user_id'] : null;
    }

    public static function userName(): string
    {
        return (string) ($_SESSION['fullName'] ?? '');
    }

    /** Sign in with a brand-new session ID, so an ID planted before login is useless. */
    public static function login(int $userId, string $fullName): void
    {
        session_regenerate_id(true);
        $_SESSION['user_id'] = $userId;
        $_SESSION['fullName'] = $fullName;
        Csrf::rotate();
    }

    /** End the session on the server and remove the cookie from the browser. */
    public static function logout(): void
    {
        $_SESSION = [];
        $params = session_get_cookie_params();
        setcookie(session_name(), '', [
            'expires' => time() - 3600,
            'path' => $params['path'],
            'secure' => $params['secure'],
            'httponly' => true,
            'samesite' => 'Lax',
        ]);
        session_destroy();
    }
}
