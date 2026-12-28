-- Staff confirm they may share the people in new photos.
ALTER TABLE submissions ADD COLUMN permission INTEGER NOT NULL DEFAULT 0;
