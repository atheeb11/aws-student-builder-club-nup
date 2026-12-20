CREATE TABLE IF NOT EXISTS member_registrations (
  registration_number TEXT PRIMARY KEY COLLATE NOCASE NOT NULL,
  university_email TEXT UNIQUE COLLATE NOCASE NOT NULL,
  nim TEXT UNIQUE COLLATE NOCASE NOT NULL,
  payload TEXT NOT NULL CHECK(json_valid(payload) AND json_array_length(payload)=16),
  imported_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK(registration_number=trim(json_extract(payload,'$[1]')) AND university_email=lower(trim(json_extract(payload,'$[3]'))) AND nim=trim(json_extract(payload,'$[2]')))
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS registration_sync (
  id INTEGER PRIMARY KEY CHECK(id=1),
  verifier TEXT NOT NULL CHECK(length(verifier)=64),
  checked_at TEXT, batches INTEGER NOT NULL DEFAULT 0, last_issues INTEGER NOT NULL DEFAULT 0
);
