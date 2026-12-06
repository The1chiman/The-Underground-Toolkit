-- SQLite equivalent of migrations/2026_11_23_add_indexes.sql, used by the tests
CREATE INDEX IF NOT EXISTS idx_users_email ON users (email);
CREATE INDEX IF NOT EXISTS idx_progress_user_subject_card ON user_progress (user_id, subject_id, card_id);
