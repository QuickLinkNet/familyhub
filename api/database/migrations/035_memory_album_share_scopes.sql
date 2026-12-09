ALTER TABLE memory_album_share_links ADD COLUMN scope TEXT NOT NULL DEFAULT 'ALL';
ALTER TABLE memory_album_share_links ADD COLUMN token_ciphertext TEXT NULL;

CREATE TABLE memory_album_share_events (
    share_uuid TEXT NOT NULL REFERENCES memory_album_share_links(uuid) ON DELETE CASCADE,
    event_uuid TEXT NOT NULL REFERENCES memory_events(uuid) ON DELETE CASCADE,
    PRIMARY KEY (share_uuid, event_uuid)
);

CREATE INDEX idx_memory_album_share_events_event
    ON memory_album_share_events (event_uuid, share_uuid);
