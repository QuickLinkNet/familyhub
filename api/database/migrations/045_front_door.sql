-- Angemeldet bleiben: ein Schlüssel je Gerät, gespeichert wird nur der Hash.
CREATE TABLE IF NOT EXISTS auth_device_tokens (
    device_uuid TEXT PRIMARY KEY REFERENCES auth_devices(uuid) ON DELETE CASCADE,
    token_hash TEXT NOT NULL UNIQUE,
    created_at TEXT NOT NULL,
    expires_at TEXT NOT NULL
);

-- Fingerabdruck: nur der öffentliche Schlüssel des Geräts, nie biometrische Daten.
CREATE TABLE IF NOT EXISTS auth_passkeys (
    uuid TEXT PRIMARY KEY,
    member_uuid TEXT NOT NULL REFERENCES family_members(uuid) ON DELETE CASCADE,
    device_uuid TEXT NULL REFERENCES auth_devices(uuid) ON DELETE SET NULL,
    credential_id TEXT NOT NULL UNIQUE,
    public_key TEXT NOT NULL,
    sign_count INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    last_used_at TEXT NULL
);

CREATE INDEX IF NOT EXISTS idx_auth_passkeys_member
    ON auth_passkeys (member_uuid, created_at);
CREATE INDEX IF NOT EXISTS idx_auth_passkeys_device
    ON auth_passkeys (device_uuid);
