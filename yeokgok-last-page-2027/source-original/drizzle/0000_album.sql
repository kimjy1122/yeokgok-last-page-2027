CREATE TABLE people (id TEXT PRIMARY KEY, secret TEXT UNIQUE NOT NULL, created INTEGER NOT NULL, blocked INTEGER NOT NULL DEFAULT 0);
--> statement-breakpoint
CREATE TABLE sessions (token TEXT PRIMARY KEY, person TEXT REFERENCES people(id), epoch TEXT NOT NULL, admin INTEGER NOT NULL DEFAULT 0, expiry INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE entries (id TEXT PRIMARY KEY, kind TEXT NOT NULL CHECK(kind IN ('portrait','letter','award','board')), author TEXT NOT NULL REFERENCES people(id), recipient TEXT REFERENCES people(id), data TEXT NOT NULL, created INTEGER NOT NULL, modified INTEGER NOT NULL, hidden INTEGER NOT NULL DEFAULT 0);
--> statement-breakpoint
CREATE UNIQUE INDEX portrait_owner ON entries(author) WHERE kind='portrait';
--> statement-breakpoint
CREATE INDEX entries_feed ON entries(kind, hidden, created);
--> statement-breakpoint
CREATE INDEX entries_recipient ON entries(recipient, kind, hidden);
--> statement-breakpoint
CREATE INDEX entries_author ON entries(author, kind);
--> statement-breakpoint
CREATE TABLE reactions (entry TEXT REFERENCES entries(id) ON DELETE CASCADE, person TEXT REFERENCES people(id), emoji TEXT, PRIMARY KEY(entry,person,emoji));
--> statement-breakpoint
CREATE TABLE reports (id TEXT PRIMARY KEY, entry TEXT REFERENCES entries(id) ON DELETE CASCADE, person TEXT REFERENCES people(id), reason TEXT NOT NULL, created INTEGER NOT NULL, UNIQUE(entry,person));
--> statement-breakpoint
CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE limits (key TEXT PRIMARY KEY, bucket INTEGER NOT NULL, count INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE audit (id TEXT PRIMARY KEY, action TEXT NOT NULL, item TEXT, created INTEGER NOT NULL);
