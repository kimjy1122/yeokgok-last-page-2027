CREATE TABLE games (
 id TEXT PRIMARY KEY,
 code TEXT UNIQUE NOT NULL,
 kind TEXT NOT NULL,
 host TEXT NOT NULL REFERENCES accounts(person),
 parent TEXT UNIQUE,
 state TEXT NOT NULL,
 revision INTEGER NOT NULL DEFAULT 0,
 created INTEGER NOT NULL,
 updated INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX games_recent ON games(updated DESC);
--> statement-breakpoint
CREATE TABLE feelings (
 id TEXT PRIMARY KEY,
 sender TEXT NOT NULL REFERENCES accounts(person),
 recipient TEXT NOT NULL REFERENCES accounts(person),
 kind TEXT NOT NULL CHECK(kind IN ('sorry','thanks','miss','love')),
 message TEXT NOT NULL,
 created INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX feelings_inbox ON feelings(recipient,created DESC);
