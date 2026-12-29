-- Golf: Münzen, Helfer, Kleidung und Aufgaben je Person. Kleine Listen liegen als JSON.
CREATE TABLE IF NOT EXISTS golf_careers (
    member_uuid TEXT PRIMARY KEY REFERENCES family_members(uuid) ON DELETE CASCADE,
    coins INTEGER NOT NULL CHECK (coins >= 0),
    items TEXT NOT NULL,
    owned TEXT NOT NULL,
    worn TEXT NOT NULL,
    stats TEXT NOT NULL,
    earned TEXT NOT NULL,
    day TEXT NOT NULL,
    today TEXT NOT NULL,
    today_done TEXT NOT NULL
);

-- Was ein Gerät schon gemeldet hat. Nach einem Netzausfall zählt dieselbe Meldung nicht doppelt.
CREATE TABLE IF NOT EXISTS golf_events (
    member_uuid TEXT NOT NULL REFERENCES family_members(uuid) ON DELETE CASCADE,
    event_key TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    PRIMARY KEY (member_uuid, event_key)
);

-- Runden aus der ersten Fassung kennen weder Bahnen noch Turbo und lassen sich nicht fortsetzen.
UPDATE game_rooms SET status = 'closed', version = version + 1 WHERE game = 'golf' AND status <> 'closed';
