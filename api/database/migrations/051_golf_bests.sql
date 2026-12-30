-- Golf: Bestwerte je Person für die Familien-Bestenliste. `board` ist eine Bahn (Schläge) oder ein Rekord in Metern.
CREATE TABLE IF NOT EXISTS golf_bests (
    member_uuid TEXT NOT NULL REFERENCES family_members(uuid) ON DELETE CASCADE,
    board TEXT NOT NULL,
    value INTEGER NOT NULL CHECK (value > 0),
    bare INTEGER NOT NULL DEFAULT 0,
    reached_at INTEGER NOT NULL,
    PRIMARY KEY (member_uuid, board)
);
