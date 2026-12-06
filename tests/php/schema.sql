-- Schema inferred from the queries in the PHP files (the real MySQL schema is not in the repo).
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  fullName TEXT NOT NULL,
  email TEXT NOT NULL,
  password TEXT NOT NULL
);
CREATE TABLE user_progress (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  subject_id INTEGER NOT NULL,
  card_id INTEGER NOT NULL,
  done INTEGER NOT NULL DEFAULT 0,
  last_accessed TEXT
);
CREATE TABLE auth_attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  action TEXT NOT NULL,
  ip TEXT NOT NULL,
  email_ref TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL
);
