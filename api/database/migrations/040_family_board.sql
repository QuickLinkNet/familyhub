-- Die Tafel (Spec 23 §12): Karten, wer sie an welchen Tagen hat, und die gesetzten Magnete.
CREATE TABLE IF NOT EXISTS board_cards (
    id INTEGER PRIMARY KEY,
    uuid TEXT NOT NULL UNIQUE,
    card_key TEXT NULL,
    group_key TEXT NOT NULL CHECK (group_key IN ('morgen', 'abend', 'haushalt', 'schule', 'essen', 'pflege', 'benehmen')),
    icon TEXT NOT NULL,
    title TEXT NOT NULL,
    stars INTEGER NOT NULL DEFAULT 1 CHECK (stars BETWEEN 1 AND 10),
    kind TEXT NOT NULL DEFAULT 'TASK' CHECK (kind IN ('TASK', 'RULE')),
    is_private INTEGER NOT NULL DEFAULT 0 CHECK (is_private IN (0, 1)),
    sort INTEGER NOT NULL DEFAULT 0,
    archived_at TEXT NULL,
    created_by_member_uuid TEXT NULL REFERENCES family_members(uuid),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

-- Eine Katalogkarte hängt höchstens einmal an der Tafel. Eigene Karten haben keinen Schlüssel.
CREATE UNIQUE INDEX IF NOT EXISTS idx_board_cards_key ON board_cards (card_key) WHERE card_key IS NOT NULL;

CREATE TABLE IF NOT EXISTS board_card_members (
    card_uuid TEXT NOT NULL REFERENCES board_cards(uuid) ON DELETE CASCADE,
    member_uuid TEXT NOT NULL REFERENCES family_members(uuid) ON DELETE CASCADE,
    weekdays TEXT NOT NULL DEFAULT '1,2,3,4,5,6,7',
    PRIMARY KEY (card_uuid, member_uuid)
);

CREATE TABLE IF NOT EXISTS board_marks (
    id INTEGER PRIMARY KEY,
    card_uuid TEXT NOT NULL REFERENCES board_cards(uuid) ON DELETE CASCADE,
    member_uuid TEXT NOT NULL REFERENCES family_members(uuid) ON DELETE CASCADE,
    mark_date TEXT NOT NULL,
    ledger_uuid TEXT NOT NULL REFERENCES reward_ledger(uuid),
    created_by_member_uuid TEXT NULL REFERENCES family_members(uuid),
    created_at TEXT NOT NULL,
    UNIQUE (card_uuid, member_uuid, mark_date)
);

CREATE INDEX IF NOT EXISTS idx_board_marks_date ON board_marks (mark_date);

ALTER TABLE family_members ADD COLUMN magnet_shape TEXT NULL;
