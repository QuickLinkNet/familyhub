-- Rezept-Magnet (Spec 25): Herkunft eines Rezepts, gemerkte Vorräte und die Abstimmung „Was essen wir?“.
ALTER TABLE meal_recipes ADD COLUMN source_url TEXT NULL;

-- „Habt ihr meist da“: nur, was die Familie anders sieht als die eingebaute Liste (Salz, Öl, Mehl, Butter, Gewürze).
CREATE TABLE IF NOT EXISTS meal_pantry (
    name_key TEXT PRIMARY KEY,
    at_home INTEGER NOT NULL CHECK (at_home IN (0, 1)),
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS meal_polls (
    id INTEGER PRIMARY KEY,
    uuid TEXT NOT NULL UNIQUE,
    planned_date TEXT NOT NULL,
    meal_type TEXT NOT NULL CHECK (meal_type IN ('BREAKFAST', 'LUNCH', 'DINNER')),
    cards_json TEXT NOT NULL,
    shopping_list_uuid TEXT NULL REFERENCES shopping_lists(uuid) ON DELETE SET NULL,
    winner_recipe_uuid TEXT NULL REFERENCES meal_recipes(uuid) ON DELETE SET NULL,
    counted_at TEXT NULL,
    decided_at TEXT NULL,
    planned INTEGER NOT NULL DEFAULT 0 CHECK (planned IN (0, 1)),
    added_count INTEGER NOT NULL DEFAULT 0,
    left_out_json TEXT NOT NULL DEFAULT '[]',
    started_by_member_uuid TEXT NOT NULL REFERENCES family_members(uuid) ON DELETE CASCADE,
    created_at TEXT NOT NULL,
    closed_at TEXT NULL
);

CREATE TABLE IF NOT EXISTS meal_poll_votes (
    poll_uuid TEXT NOT NULL REFERENCES meal_polls(uuid) ON DELETE CASCADE,
    recipe_uuid TEXT NOT NULL REFERENCES meal_recipes(uuid) ON DELETE CASCADE,
    member_uuid TEXT NOT NULL REFERENCES family_members(uuid) ON DELETE CASCADE,
    wants INTEGER NOT NULL CHECK (wants IN (0, 1)),
    PRIMARY KEY (poll_uuid, recipe_uuid, member_uuid)
);
