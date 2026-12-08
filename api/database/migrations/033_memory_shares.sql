CREATE TABLE memory_share_links (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    uuid TEXT NOT NULL UNIQUE,
    event_uuid TEXT NOT NULL REFERENCES memory_events(uuid) ON DELETE CASCADE,
    token_hash TEXT NOT NULL UNIQUE,
    pin_hash TEXT NULL,
    expires_at TEXT NULL,
    revoked_at TEXT NULL,
    created_by_member_uuid TEXT NOT NULL REFERENCES family_members(uuid),
    created_at TEXT NOT NULL,
    last_accessed_at TEXT NULL,
    failed_attempts INTEGER NOT NULL DEFAULT 0,
    locked_until TEXT NULL
);

CREATE INDEX idx_memory_share_links_event
    ON memory_share_links (event_uuid, revoked_at, created_at DESC);

CREATE INDEX idx_memory_share_links_token
    ON memory_share_links (token_hash);
