-- Every email we try to send, so "was it sent?" has an answer. No addresses are kept.
CREATE TABLE mail_log (id INTEGER PRIMARY KEY, kind TEXT NOT NULL, ok INTEGER NOT NULL, detail TEXT NOT NULL DEFAULT '', created_at INTEGER NOT NULL);
