<?php
namespace App\Models;

use App\Core\Model;
use App\Core\SecurityLog;
use PDOException;

defined('UITK_APP') || exit;

/**
 * Slows down password guessing and mass sign-ups, using the auth_attempts table
 * (see migrations/2026_11_23_security.sql). The client IP is REMOTE_ADDR only; forwarded headers are not trusted.
 */
class RateLimiter extends Model
{
    public const LOGIN_FAILURES_PER_ACCOUNT = 5;   // within the window, per email
    public const LOGIN_FAILURES_PER_IP = 20;       // within the window, per IP
    public const LOGIN_WINDOW = 15 * 60;
    public const SIGNUPS_PER_IP = 5;
    public const SIGNUP_WINDOW = 60 * 60;

    private function ip(): string
    {
        return (string) ($_SERVER['REMOTE_ADDR'] ?? 'cli');
    }

    public function tooManyLogins(string $email): bool
    {
        return $this->safely(function () use ($email) {
            $stmt = $this->db->prepare(
                "SELECT COALESCE(SUM(CASE WHEN email_ref = ? THEN 1 ELSE 0 END), 0) AS per_account,
                        COALESCE(SUM(CASE WHEN ip = ? THEN 1 ELSE 0 END), 0) AS per_ip
                 FROM auth_attempts WHERE action = 'login' AND created_at > ? AND (email_ref = ? OR ip = ?)");
            $ref = SecurityLog::emailRef($email);
            $stmt->execute([$ref, $this->ip(), time() - self::LOGIN_WINDOW, $ref, $this->ip()]);
            $row = $stmt->fetch();
            return $row['per_account'] >= self::LOGIN_FAILURES_PER_ACCOUNT || $row['per_ip'] >= self::LOGIN_FAILURES_PER_IP;
        });
    }

    public function tooManySignups(): bool
    {
        return $this->safely(function () {
            $stmt = $this->db->prepare("SELECT COUNT(*) FROM auth_attempts WHERE action = 'signup' AND ip = ? AND created_at > ?");
            $stmt->execute([$this->ip(), time() - self::SIGNUP_WINDOW]);
            return $stmt->fetchColumn() >= self::SIGNUPS_PER_IP;
        });
    }

    public function record(string $action, string $email = ''): void
    {
        $this->safely(function () use ($action, $email) {
            $stmt = $this->db->prepare("INSERT INTO auth_attempts (action, ip, email_ref, created_at) VALUES (?, ?, ?, ?)");
            $stmt->execute([$action, $this->ip(), $email === '' ? '' : SecurityLog::emailRef($email), time()]);
            return false;
        });
    }

    /** A successful sign-in clears that account's failures. */
    public function clearLogins(string $email): void
    {
        $this->safely(function () use ($email) {
            $stmt = $this->db->prepare("DELETE FROM auth_attempts WHERE action = 'login' AND email_ref = ?");
            $stmt->execute([SecurityLog::emailRef($email)]);
            return false;
        });
    }

    /**
     * If the auth_attempts table has not been created yet, sign-in keeps working (no limit) and the problem is logged,
     * rather than locking everyone out. Run the migration to turn the limit on.
     */
    private function safely(callable $work): bool
    {
        try {
            return (bool) $work();
        } catch (PDOException $e) {
            SecurityLog::event('rate_limit_unavailable', ['error' => 'auth_attempts table missing or unreadable']);
            return false;
        }
    }
}
