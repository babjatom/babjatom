CREATE TABLE IF NOT EXISTS views (
  at INTEGER NOT NULL,      -- Unix time in seconds
  path TEXT NOT NULL,
  visitor TEXT NOT NULL,    -- random id from the browser, not tied to a person
  country TEXT NOT NULL,    -- two-letter code, or XX
  browser TEXT NOT NULL,
  device TEXT NOT NULL,     -- phone or desktop
  source TEXT               -- only on the first page of a visit
);

CREATE INDEX IF NOT EXISTS views_at ON views (at);
