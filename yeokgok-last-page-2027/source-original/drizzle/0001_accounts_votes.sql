CREATE TABLE accounts (
  person TEXT PRIMARY KEY REFERENCES people(id),
  login TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  salt TEXT NOT NULL,
  password TEXT NOT NULL,
  created INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE votes (
  round INTEGER NOT NULL CHECK(round>0),
  voter TEXT NOT NULL REFERENCES accounts(person),
  candidate TEXT NOT NULL REFERENCES accounts(person),
  created INTEGER NOT NULL,
  PRIMARY KEY(round,voter)
);
--> statement-breakpoint
CREATE INDEX votes_candidates ON votes(round,candidate);
