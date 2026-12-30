-- Jeder ausgegebene Zugang zum Vermittler mit der Zeit, in der er höchstens Daten verbrauchen kann (Unix-Sekunden).
-- Daraus rechnet FamilyHub die Obergrenze und stoppt, bevor etwas kostet. Bleibt auch stehen, wenn der Anruf gelöscht wird.
CREATE TABLE call_relay_usage (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    call_uuid TEXT NOT NULL,
    -- Kennung bei Cloudflare zum Widerrufen. Leer, solange der Zugang gerade geholt wird.
    username TEXT,
    started_at INTEGER NOT NULL,
    until_at INTEGER NOT NULL
);
CREATE INDEX idx_call_relay_usage_until ON call_relay_usage (until_at);
