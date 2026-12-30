-- Zugang zum Vermittler, über den sich Geräte auch in verschiedenen Netzen finden
CREATE TABLE call_relay (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    key_id TEXT NOT NULL,
    token_encrypted TEXT NOT NULL,
    -- Gesetzt, solange der Vermittler den Schlüssel ablehnt
    refused_at TEXT,
    updated_at TEXT NOT NULL
);
