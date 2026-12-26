-- Scanner „Leer? Piep!“ (Spec 26): das Produkt-Gedächtnis der Familie und die Scans.
-- Ohne Namen ist ein Code zwar schon nachgeschlagen, aber noch unbekannt.
CREATE TABLE IF NOT EXISTS products (
    code TEXT PRIMARY KEY,
    name TEXT NULL,
    brand TEXT NULL,
    amount TEXT NULL,
    category TEXT NOT NULL DEFAULT 'OTHER',
    is_own INTEGER NOT NULL DEFAULT 0 CHECK (is_own IN (0, 1)),
    image_url TEXT NULL,
    photo_uuid TEXT NULL,
    photo_stored_name TEXT NULL,
    photo_mime_type TEXT NULL,
    asked_at TEXT NULL,
    is_answered INTEGER NOT NULL DEFAULT 0 CHECK (is_answered IN (0, 1)),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS product_scans (
    id INTEGER PRIMARY KEY,
    uuid TEXT NOT NULL UNIQUE,
    code TEXT NOT NULL,
    mode TEXT NOT NULL CHECK (mode IN ('add', 'check', 'tap', 'test')),
    result TEXT NOT NULL,
    item_uuid TEXT NULL,
    previous_quantity TEXT NULL,
    member_uuid TEXT NOT NULL REFERENCES family_members(uuid) ON DELETE CASCADE,
    created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_product_scans_created ON product_scans(created_at);

ALTER TABLE shopping_items ADD COLUMN product_code TEXT NULL;
CREATE INDEX IF NOT EXISTS idx_shopping_items_product ON shopping_items(product_code);
