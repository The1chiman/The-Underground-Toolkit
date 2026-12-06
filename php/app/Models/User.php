<?php
namespace App\Models;

use App\Core\Model;
use PDO;

defined('UITK_APP') || exit;

/** Reads and writes the users table. Passwords are stored only as bcrypt hashes. */
class User extends Model
{
    private const HASH_OPTIONS = ['cost' => 12];

    /** A real bcrypt hash of a random value, checked when an email is unknown so both cases take the same time. */
    private const DUMMY_HASH = '$2y$12$i4LsfAoPxR9QeppP6w2yTOSKoMjqri8fs/zXnt6efUgTNY6DZfdfS';

    public function findByEmail(string $email): ?array
    {
        $stmt = $this->db->prepare("SELECT * FROM users WHERE email = ?");
        $stmt->execute([$email]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        return $user ?: null;
    }

    /**
     * The user when the email and password match, otherwise null.
     * Old hashes with a lower cost are upgraded on the next successful sign-in.
     */
    public function authenticate(string $email, string $password): ?array
    {
        $user = $this->findByEmail($email);
        $hash = $user['password'] ?? self::DUMMY_HASH;
        if (!password_verify($password, $hash) || $user === null) {
            return null;
        }
        if (password_needs_rehash($hash, PASSWORD_DEFAULT, self::HASH_OPTIONS)) {
            $stmt = $this->db->prepare("UPDATE users SET password = ? WHERE id = ?");
            $stmt->execute([password_hash($password, PASSWORD_DEFAULT, self::HASH_OPTIONS), $user['id']]);
        }
        return $user;
    }

    public function emailExists(string $email): bool
    {
        $check = $this->db->prepare("SELECT id FROM users WHERE email = ?");
        $check->execute([$email]);
        return $check->rowCount() > 0 || $check->fetchColumn() !== false;
    }

    public function create(string $fullName, string $email, string $password): bool
    {
        $stmt = $this->db->prepare("INSERT INTO users (fullName, email, password) VALUES (?, ?, ?)");
        return $stmt->execute([$fullName, $email, password_hash($password, PASSWORD_DEFAULT, self::HASH_OPTIONS)]);
    }
}
