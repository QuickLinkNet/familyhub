CREATE TABLE memory_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    uuid TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    description TEXT NULL,
    event_date TEXT NOT NULL,
    created_by_member_uuid TEXT NOT NULL REFERENCES family_members(uuid),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    deleted_at TEXT NULL
);

CREATE INDEX idx_memory_events_active
    ON memory_events (deleted_at, event_date DESC, created_at DESC);

CREATE TABLE memory_media (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    uuid TEXT NOT NULL UNIQUE,
    event_uuid TEXT NOT NULL REFERENCES memory_events(uuid) ON DELETE CASCADE,
    stored_name TEXT NOT NULL UNIQUE,
    original_name TEXT NOT NULL,
    mime_type TEXT NOT NULL CHECK (mime_type IN (
        'image/jpeg', 'image/png', 'image/webp', 'image/gif',
        'video/mp4', 'video/quicktime', 'video/webm'
    )),
    media_kind TEXT NOT NULL CHECK (media_kind IN ('IMAGE', 'VIDEO')),
    byte_size INTEGER NOT NULL CHECK (byte_size > 0),
    created_by_member_uuid TEXT NOT NULL REFERENCES family_members(uuid),
    created_at TEXT NOT NULL,
    deleted_at TEXT NULL
);

CREATE INDEX idx_memory_media_event
    ON memory_media (event_uuid, deleted_at, created_at DESC);
