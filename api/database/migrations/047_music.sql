-- Lieder der Kinder. Die Dateien liegen geschützt unter storage/music.
CREATE TABLE IF NOT EXISTS songs (
    uuid TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    stored_name TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    byte_size INTEGER NOT NULL,
    duration_seconds INTEGER NULL,
    cover_stored_name TEXT NULL,
    cover_mime_type TEXT NULL,
    created_by_member_uuid TEXT NULL REFERENCES family_members(uuid) ON DELETE SET NULL,
    created_at TEXT NOT NULL
);

-- Für wen ein Lied ist. Ohne Eintrag hören es alle Kinder.
CREATE TABLE IF NOT EXISTS song_members (
    song_uuid TEXT NOT NULL REFERENCES songs(uuid) ON DELETE CASCADE,
    member_uuid TEXT NOT NULL REFERENCES family_members(uuid) ON DELETE CASCADE,
    PRIMARY KEY (song_uuid, member_uuid)
);

CREATE INDEX IF NOT EXISTS idx_song_members_member ON song_members (member_uuid);
