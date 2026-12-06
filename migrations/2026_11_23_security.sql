-- Migration: security hardening for the PHP version (MySQL 5.7+ / MariaDB, database `useraccounts`).
-- Run on a copy or staging database first, then on the live database once approved.

-- 1. Table used by app/Models/RateLimiter.php to slow down password guessing and mass sign-ups.
--    Until it exists, sign-in still works but without a limit, and each request logs "rate_limit_unavailable".
CREATE TABLE IF NOT EXISTS auth_attempts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  action VARCHAR(20) NOT NULL,          -- 'login' (failed sign-in) or 'signup'
  ip VARCHAR(45) NOT NULL,              -- REMOTE_ADDR only; forwarded headers are not trusted
  email_ref CHAR(12) NOT NULL DEFAULT '',  -- short SHA-256 of the email, not the email itself
  created_at INT NOT NULL,              -- Unix time
  INDEX idx_attempts_lookup (action, created_at),
  INDEX idx_attempts_email (email_ref)
);

-- Old rows are not needed after an hour. Clear them now and then (or from a cron job):
-- DELETE FROM auth_attempts WHERE created_at < UNIX_TIMESTAMP() - 3600;

-- 2. A database account for the app that can only read and write its own tables (instead of root).
--    Replace the password with a long random one, put it in php/config.local.php or the DB_PASS
--    environment variable, and never commit it.
-- CREATE USER 'uitk_app'@'localhost' IDENTIFIED BY 'replace-with-a-long-random-password';
-- GRANT SELECT, INSERT, UPDATE ON useraccounts.users TO 'uitk_app'@'localhost';
-- GRANT SELECT, INSERT, UPDATE ON useraccounts.user_progress TO 'uitk_app'@'localhost';
-- GRANT SELECT, INSERT, DELETE ON useraccounts.auth_attempts TO 'uitk_app'@'localhost';
-- 3. Give MySQL's root account a strong password; the old config.php used root with an empty password:
-- ALTER USER 'root'@'localhost' IDENTIFIED BY 'another-long-random-password';
