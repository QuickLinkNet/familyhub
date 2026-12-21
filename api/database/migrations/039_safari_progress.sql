CREATE TABLE IF NOT EXISTS safari_chapter_progress (
    member_uuid TEXT NOT NULL REFERENCES family_members(uuid) ON DELETE CASCADE,
    chapter INTEGER NOT NULL CHECK (chapter BETWEEN 1 AND 6),
    completed_at TEXT NOT NULL,
    PRIMARY KEY (member_uuid, chapter)
);
