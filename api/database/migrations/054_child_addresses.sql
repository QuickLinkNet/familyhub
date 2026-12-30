-- Eigene Adresse eines Kindes: öffnet sein Profil ohne PIN, auch auf Tablets, die nur freigegebene Adressen zeigen und alles andere vergessen.
CREATE TABLE child_addresses (
    member_uuid TEXT PRIMARY KEY REFERENCES family_members(uuid) ON DELETE CASCADE,
    device_uuid TEXT NOT NULL REFERENCES auth_devices(uuid) ON DELETE CASCADE,
    key_encrypted TEXT NOT NULL
);
