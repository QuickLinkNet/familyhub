-- Wochenplaner (Spec 33). Ein Magnet ist ein echter Termin oder eine echte Aufgabe, hier kommen nur Bild und Tagesabschnitt dazu.
ALTER TABLE calendar_events ADD COLUMN icon TEXT;
ALTER TABLE calendar_events ADD COLUMN card_group TEXT;
ALTER TABLE calendar_events ADD COLUMN day_part TEXT CHECK (day_part IS NULL OR day_part IN ('MORNING', 'AFTERNOON', 'EVENING'));
ALTER TABLE calendar_events ADD COLUMN is_surprise INTEGER NOT NULL DEFAULT 0 CHECK (is_surprise IN (0, 1));
ALTER TABLE tasks ADD COLUMN icon TEXT;
ALTER TABLE tasks ADD COLUMN day_part TEXT CHECK (day_part IS NULL OR day_part IN ('MORNING', 'AFTERNOON', 'EVENING'));

-- Ein einzelner Tag einer Serie, der ausfällt („Nur diesen Tag“).
CREATE TABLE calendar_event_skips (
    event_uuid TEXT NOT NULL REFERENCES calendar_events(uuid) ON DELETE CASCADE,
    skip_date TEXT NOT NULL,
    PRIMARY KEY (event_uuid, skip_date)
);

-- Selbst beschriftete Magnete im Kasten.
CREATE TABLE planner_magnets (
    uuid TEXT PRIMARY KEY,
    group_key TEXT NOT NULL,
    icon TEXT NOT NULL,
    title TEXT NOT NULL,
    created_by_member_uuid TEXT NOT NULL REFERENCES family_members(uuid),
    created_at TEXT NOT NULL,
    archived_at TEXT
);

-- „Wer ist wo?“: die übliche Woche und Abweichungen an einem Datum. Ein leerer Ort heißt frei.
CREATE TABLE planner_places (
    member_uuid TEXT NOT NULL REFERENCES family_members(uuid),
    weekday INTEGER NOT NULL CHECK (weekday BETWEEN 1 AND 7),
    place TEXT NOT NULL CHECK (place IN ('WORK', 'HOME', 'KITA', 'NAP', 'HOLIDAY', 'SICK')),
    PRIMARY KEY (member_uuid, weekday)
);
CREATE TABLE planner_place_days (
    member_uuid TEXT NOT NULL REFERENCES family_members(uuid),
    place_date TEXT NOT NULL,
    place TEXT CHECK (place IS NULL OR place IN ('WORK', 'HOME', 'KITA', 'NAP', 'HOLIDAY', 'SICK')),
    PRIMARY KEY (member_uuid, place_date)
);
CREATE INDEX idx_planner_place_days_date ON planner_place_days (place_date);
