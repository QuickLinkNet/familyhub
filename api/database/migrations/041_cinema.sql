-- Heimkino (Spec 24 §12): Filme und Serien, nur für die beiden Erwachsenen.
CREATE TABLE IF NOT EXISTS cinema_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    source_token_encrypted TEXT NULL,
    member_one_uuid TEXT NULL REFERENCES family_members(uuid) ON DELETE SET NULL,
    member_two_uuid TEXT NULL REFERENCES family_members(uuid) ON DELETE SET NULL,
    subscriptions_json TEXT NOT NULL DEFAULT '[]',
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS cinema_titles (
    id INTEGER PRIMARY KEY,
    uuid TEXT NOT NULL UNIQUE,
    kind TEXT NOT NULL CHECK (kind IN ('movie', 'series')),
    source_id INTEGER NULL,
    title TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'wish' CHECK (status IN ('wish', 'watching', 'seen')),
    -- Angaben der Filmdatenbank: Jahr, Laufzeit, Genres, Handlung, Bilder, Trailer, Besetzung, Anbieter, Staffeln.
    facts_json TEXT NOT NULL DEFAULT '{}',
    synced_at TEXT NULL,
    seen_at TEXT NULL,
    added_by_member_uuid TEXT NULL REFERENCES family_members(uuid) ON DELETE SET NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    UNIQUE (kind, source_id)
);

CREATE INDEX IF NOT EXISTS idx_cinema_titles_status ON cinema_titles (status, kind);

-- Wie dringend: 1 = Irgendwann … 5 = Brennt! `sort` ordnet innerhalb der eigenen Liste.
CREATE TABLE IF NOT EXISTS cinema_wishes (
    title_uuid TEXT NOT NULL REFERENCES cinema_titles(uuid) ON DELETE CASCADE,
    member_uuid TEXT NOT NULL REFERENCES family_members(uuid) ON DELETE CASCADE,
    urgency INTEGER NOT NULL CHECK (urgency BETWEEN 1 AND 5),
    sort INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL,
    PRIMARY KEY (title_uuid, member_uuid)
);

-- Noten bleiben verdeckt, bis beide bewertet haben. `uncovered_at` merkt sich, wer schon aufgedeckt hat.
CREATE TABLE IF NOT EXISTS cinema_ratings (
    title_uuid TEXT NOT NULL REFERENCES cinema_titles(uuid) ON DELETE CASCADE,
    member_uuid TEXT NOT NULL REFERENCES family_members(uuid) ON DELETE CASCADE,
    score INTEGER NOT NULL CHECK (score BETWEEN 1 AND 10),
    sentence TEXT NULL,
    uncovered_at TEXT NULL,
    created_at TEXT NOT NULL,
    PRIMARY KEY (title_uuid, member_uuid)
);

-- Welche Folge als Nächstes kommt. Ohne Folge ist alles gesehen, was es gibt.
CREATE TABLE IF NOT EXISTS cinema_progress (
    title_uuid TEXT PRIMARY KEY REFERENCES cinema_titles(uuid) ON DELETE CASCADE,
    season INTEGER NOT NULL DEFAULT 1,
    episode INTEGER NULL,
    together INTEGER NOT NULL DEFAULT 1 CHECK (together IN (0, 1)),
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS cinema_seasons (
    title_uuid TEXT NOT NULL REFERENCES cinema_titles(uuid) ON DELETE CASCADE,
    season INTEGER NOT NULL,
    episodes_json TEXT NOT NULL,
    synced_at TEXT NOT NULL,
    PRIMARY KEY (title_uuid, season)
);

CREATE TABLE IF NOT EXISTS cinema_comments (
    id INTEGER PRIMARY KEY,
    uuid TEXT NOT NULL UNIQUE,
    title_uuid TEXT NOT NULL REFERENCES cinema_titles(uuid) ON DELETE CASCADE,
    member_uuid TEXT NOT NULL REFERENCES family_members(uuid) ON DELETE CASCADE,
    body TEXT NOT NULL,
    created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_cinema_comments_title ON cinema_comments (title_uuid, id);

-- Kinoabend: eine offene Runde, geheime Stimmen und höchstens ein Treffer.
CREATE TABLE IF NOT EXISTS cinema_nights (
    id INTEGER PRIMARY KEY,
    uuid TEXT NOT NULL UNIQUE,
    kind TEXT NOT NULL CHECK (kind IN ('movie', 'series')),
    max_minutes INTEGER NULL,
    subscription_only INTEGER NOT NULL DEFAULT 0 CHECK (subscription_only IN (0, 1)),
    cards_json TEXT NOT NULL,
    match_title_uuid TEXT NULL REFERENCES cinema_titles(uuid) ON DELETE SET NULL,
    started_by_member_uuid TEXT NOT NULL REFERENCES family_members(uuid) ON DELETE CASCADE,
    created_at TEXT NOT NULL,
    closed_at TEXT NULL
);

CREATE TABLE IF NOT EXISTS cinema_votes (
    night_uuid TEXT NOT NULL REFERENCES cinema_nights(uuid) ON DELETE CASCADE,
    title_uuid TEXT NOT NULL REFERENCES cinema_titles(uuid) ON DELETE CASCADE,
    member_uuid TEXT NOT NULL REFERENCES family_members(uuid) ON DELETE CASCADE,
    wants INTEGER NOT NULL CHECK (wants IN (0, 1)),
    PRIMARY KEY (night_uuid, title_uuid, member_uuid)
);
