ALTER TABLE memory_events
    ADD COLUMN cover_media_uuid TEXT NULL REFERENCES memory_media(uuid) ON DELETE SET NULL;

CREATE INDEX idx_memory_events_cover_media
    ON memory_events (cover_media_uuid);
