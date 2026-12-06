<?php
namespace App\Core;

defined('UITK_APP') || exit;

/**
 * Security events (failed logins, lockouts, refused requests) written to the server's error log as one JSON line each.
 * JSON encoding keeps visitor input from adding fake log lines. Emails are stored only as a short hash, never passwords.
 */
class SecurityLog
{
    public static function event(string $event, array $details = []): void
    {
        $entry = [
            'time' => gmdate('c'),
            'event' => $event,
            'ip' => $_SERVER['REMOTE_ADDR'] ?? 'cli',
            'route' => basename($_SERVER['SCRIPT_NAME'] ?? ''),
        ] + $details;
        error_log('[uitk-security] ' . json_encode($entry, JSON_UNESCAPED_SLASHES));
    }

    /** Lets the log link events for one account without storing the email itself. */
    public static function emailRef(string $email): string
    {
        return substr(hash('sha256', strtolower(trim($email))), 0, 12);
    }
}
