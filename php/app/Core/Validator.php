<?php
namespace App\Core;

defined('UITK_APP') || exit;

/** Server-side checks for form input. Browser checks are a convenience; these are the ones that count. */
class Validator
{
    public const NAME_MAX = 100;
    public const EMAIL_MAX = 254;
    public const PASSWORD_MIN = 8;
    public const PASSWORD_MAX = 128;

    /** @return string|null an error message for the visitor, or null when the sign-up data is acceptable */
    public static function signup(string $name, string $email, string $password): ?string
    {
        if ($name === '' || $email === '' || $password === '') {
            return 'Missing required fields.';
        }
        if (mb_strlen($name) > self::NAME_MAX) {
            return 'Use a name of ' . self::NAME_MAX . ' characters or fewer.';
        }
        if (strlen($email) > self::EMAIL_MAX || filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
            return 'Enter a valid email address, like ana@example.com.';
        }
        if (strlen($password) < self::PASSWORD_MIN || strlen($password) > self::PASSWORD_MAX) {
            return 'Use a password of ' . self::PASSWORD_MIN . ' to ' . self::PASSWORD_MAX . ' characters.';
        }
        return null;
    }

    /** A whole number within [min, max], or null. Rejects things like "201 OR 1=1" and "2.5". */
    public static function intInRange($value, int $min, int $max): ?int
    {
        if (!is_string($value) && !is_int($value)) {
            return null;
        }
        $number = filter_var($value, FILTER_VALIDATE_INT, ['options' => ['min_range' => $min, 'max_range' => $max]]);
        return $number === false ? null : $number;
    }
}
