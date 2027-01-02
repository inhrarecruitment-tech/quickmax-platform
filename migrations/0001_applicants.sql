-- QuickRecruitment applicant registration foundation.
-- Apply after provisioning a Cloudflare D1 database and binding it as DB.
-- Store only strong salted password hashes; never store plaintext passwords.
CREATE TABLE IF NOT EXISTS applicants (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  full_name TEXT NOT NULL,
  country_of_residence TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  email_verified_at TEXT,
  account_status TEXT NOT NULL DEFAULT 'pending_verification'
    CHECK (account_status IN ('pending_verification','active','suspended','deleted')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_applicants_status_created
  ON applicants(account_status, created_at DESC);
