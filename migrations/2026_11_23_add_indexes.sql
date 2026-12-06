-- Migration: indexes for the columns the PHP pages search on.
-- Target: MySQL 5.7+ / MariaDB, database `useraccounts`.
-- Safe to run more than once: each index is created only if no existing index already starts with the same column(s).
-- Run it on a copy or staging database first. Do not run on the live database without approval.
--
-- 1. users.email
--    Used by: login_process.php  SELECT * FROM users WHERE email = ?
--             process.php        SELECT id FROM users WHERE email = ?
-- 2. user_progress (user_id, subject_id, card_id)
--    Used by: dashboard.php, resources.php   WHERE user_id = ?
--             update_progress.php             WHERE user_id = ? AND subject_id = ? AND card_id = ?   (SELECT and UPDATE)
--                                             WHERE user_id = ? AND subject_id = ? AND done = 1      (COUNT)
--    One composite index serves all four, because each query filters on its leading columns.

SET @has_email_index := (
  SELECT COUNT(*) FROM information_schema.statistics
  WHERE table_schema = DATABASE() AND table_name = 'users'
    AND column_name = 'email' AND seq_in_index = 1
);
SET @sql := IF(@has_email_index = 0,
  'CREATE INDEX idx_users_email ON users (email)',
  'SELECT ''users.email is already indexed, skipped'' AS note');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @has_progress_index := (
  SELECT COUNT(*) FROM (
    SELECT index_name FROM information_schema.statistics
    WHERE table_schema = DATABASE() AND table_name = 'user_progress'
    GROUP BY index_name
    HAVING GROUP_CONCAT(column_name ORDER BY seq_in_index) LIKE 'user_id,subject_id,card_id%'
  ) AS existing
);
SET @sql := IF(@has_progress_index = 0,
  'CREATE INDEX idx_progress_user_subject_card ON user_progress (user_id, subject_id, card_id)',
  'SELECT ''user_progress (user_id, subject_id, card_id) is already indexed, skipped'' AS note');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- Check afterwards: both should show "key: idx_..." instead of "type: ALL".
-- EXPLAIN SELECT * FROM users WHERE email = 'someone@example.com';
-- EXPLAIN SELECT subject_id, card_id, done FROM user_progress WHERE user_id = 1;

-- Rollback:
-- DROP INDEX idx_users_email ON users;
-- DROP INDEX idx_progress_user_subject_card ON user_progress;
