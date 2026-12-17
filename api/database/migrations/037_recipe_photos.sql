-- Ein Foto je Gericht. Die Datei liegt unter storage/recipe-photos, hier stehen nur die Angaben dazu.
ALTER TABLE meal_recipes ADD COLUMN photo_uuid TEXT NULL;
ALTER TABLE meal_recipes ADD COLUMN photo_stored_name TEXT NULL;
ALTER TABLE meal_recipes ADD COLUMN photo_mime_type TEXT NULL;
