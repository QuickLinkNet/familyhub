-- Links für einzelne Alben lassen sich wie Familienlinks später erneut kopieren (verschlüsselt abgelegt).
-- Ältere Links behalten NULL: Ihre Adresse kennt nur, wer sie damals bekommen hat.
ALTER TABLE memory_share_links ADD COLUMN token_ciphertext TEXT NULL;
