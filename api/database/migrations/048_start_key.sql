-- Startschlüssel: steckt im Symbol auf dem Startbildschirm eines Kindes und überlebt „Profil wechseln“ und gelöschte Browserdaten.
ALTER TABLE auth_device_tokens ADD COLUMN is_start_key INTEGER NOT NULL DEFAULT 0;
