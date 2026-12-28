-- Spielstände je Person. Geschaffte Level und Rekorde kommen nur dazu, nie weg.
CREATE TABLE IF NOT EXISTS game_levels (
    member_uuid TEXT NOT NULL REFERENCES family_members(uuid) ON DELETE CASCADE,
    game TEXT NOT NULL,
    level INTEGER NOT NULL CHECK (level >= 0),
    solved_at TEXT NOT NULL,
    PRIMARY KEY (member_uuid, game, level)
);

CREATE TABLE IF NOT EXISTS game_records (
    member_uuid TEXT NOT NULL REFERENCES family_members(uuid) ON DELETE CASCADE,
    game TEXT NOT NULL,
    name TEXT NOT NULL,
    points INTEGER NOT NULL CHECK (points >= 0),
    PRIMARY KEY (member_uuid, game, name)
);

-- Das angefangene Spiel, so wie es das Gerät schickt. Der neueste Stand zählt.
CREATE TABLE IF NOT EXISTS game_states (
    member_uuid TEXT NOT NULL REFERENCES family_members(uuid) ON DELETE CASCADE,
    game TEXT NOT NULL,
    state TEXT NOT NULL,
    saved_at INTEGER NOT NULL,
    PRIMARY KEY (member_uuid, game)
);
