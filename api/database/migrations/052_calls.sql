-- Anrufe von App zu App. Ton und Bild laufen direkt zwischen den Geräten, hier liegt nur, was sie zum Verbinden brauchen.
CREATE TABLE IF NOT EXISTS calls (
    uuid TEXT PRIMARY KEY,
    caller_uuid TEXT NOT NULL REFERENCES family_members(uuid) ON DELETE CASCADE,
    callee_uuid TEXT NOT NULL REFERENCES family_members(uuid) ON DELETE CASCADE,
    status TEXT NOT NULL CHECK (status IN ('ringing', 'active', 'ended')),
    outcome TEXT CHECK (outcome IN ('answered', 'declined', 'missed', 'failed')),
    caller_device TEXT NOT NULL,
    callee_device TEXT,
    -- Unix-Sekunden. `seen_at`: letztes Lebenszeichen, beim Klingeln vom anrufenden Gerät, danach von beiden.
    created_at INTEGER NOT NULL,
    seen_at INTEGER NOT NULL,
    rang_at INTEGER,
    answered_at INTEGER,
    ended_at INTEGER,
    pushes INTEGER NOT NULL DEFAULT 0,
    pushed_at INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_calls_callee ON calls (callee_uuid, status);
CREATE INDEX IF NOT EXISTS idx_calls_caller ON calls (caller_uuid, status);

-- Was sich die beiden Geräte zum Verbinden sagen. Enthält Netzadressen und wird mit dem Auflegen gelöscht.
CREATE TABLE IF NOT EXISTS call_signals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    call_uuid TEXT NOT NULL REFERENCES calls(uuid) ON DELETE CASCADE,
    sender TEXT NOT NULL CHECK (sender IN ('caller', 'callee')),
    body TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_call_signals_call ON call_signals (call_uuid, sender, id);

-- Wie jemand beim Anrufen aussieht und wie die Kinder ihn nennen, etwa „Mama“.
CREATE TABLE IF NOT EXISTS call_profiles (
    member_uuid TEXT PRIMARY KEY REFERENCES family_members(uuid) ON DELETE CASCADE,
    call_name TEXT,
    photo_uuid TEXT,
    photo_stored_name TEXT,
    photo_mime_type TEXT
);
