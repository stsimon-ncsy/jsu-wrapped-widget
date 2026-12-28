CREATE TABLE live (
  story TEXT PRIMARY KEY, edits TEXT NOT NULL, version INTEGER NOT NULL, submission_id TEXT, updated_at INTEGER NOT NULL
);
-- Every submission is kept, so approved rows double as the history to restore from.
CREATE TABLE submissions (
  id TEXT PRIMARY KEY, story TEXT NOT NULL, edits TEXT NOT NULL, base_version INTEGER NOT NULL,
  name TEXT NOT NULL, email TEXT NOT NULL, note TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  reply TEXT NOT NULL DEFAULT '', token_hash TEXT NOT NULL UNIQUE, decision TEXT,
  emailed INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL, decided_at INTEGER
);
CREATE INDEX submissions_status ON submissions (status, created_at);
CREATE INDEX submissions_story ON submissions (story, created_at);
CREATE TABLE keys (hash TEXT PRIMARY KEY, kind TEXT NOT NULL, expires_at INTEGER NOT NULL);
