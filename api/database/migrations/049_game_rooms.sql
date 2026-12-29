-- Online-Runden: Jede Person spielt am eigenen Gerät. Der Spielstand liegt als JSON in `state`.
CREATE TABLE IF NOT EXISTS game_rooms (
    code TEXT PRIMARY KEY,
    game TEXT NOT NULL,
    host_uuid TEXT NOT NULL REFERENCES family_members(uuid) ON DELETE CASCADE,
    status TEXT NOT NULL CHECK (status IN ('waiting', 'playing', 'finished', 'closed')),
    options TEXT NOT NULL,
    state TEXT,
    version INTEGER NOT NULL DEFAULT 0,
    updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_game_rooms_status ON game_rooms (status, updated_at);

CREATE TABLE IF NOT EXISTS game_room_players (
    room_code TEXT NOT NULL REFERENCES game_rooms(code) ON DELETE CASCADE,
    member_uuid TEXT NOT NULL REFERENCES family_members(uuid) ON DELETE CASCADE,
    seat INTEGER NOT NULL,
    PRIMARY KEY (room_code, member_uuid)
);

-- Spiele, die Eltern einem Kind freigeschaltet haben.
CREATE TABLE IF NOT EXISTS game_unlocks (
    member_uuid TEXT NOT NULL REFERENCES family_members(uuid) ON DELETE CASCADE,
    game TEXT NOT NULL,
    PRIMARY KEY (member_uuid, game)
);
