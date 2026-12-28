<?php
declare(strict_types=1);

namespace FamilyHub\Core;

/** Ein Ordner mit Liedern als MP3, M4A oder WAV. */
class SongStore extends FileStore
{
    public const MAX_FILE_SIZE = 67_108_864;
    private const TYPES = [
        'audio/mpeg' => 'mp3', 'audio/mp4' => 'm4a', 'audio/x-m4a' => 'm4a', 'video/mp4' => 'm4a',
        'audio/wav' => 'wav', 'audio/x-wav' => 'wav', 'audio/vnd.wave' => 'wav',
    ];
    /** So liefert der Server die Endungen aus. */
    private const PLAYABLE = ['mp3' => 'audio/mpeg', 'm4a' => 'audio/mp4', 'wav' => 'audio/wav'];

    public function add(array $file): array
    {
        $song = parent::add($file);
        $song['mimeType'] = self::PLAYABLE[pathinfo($song['storedName'], PATHINFO_EXTENSION)];
        return $song;
    }

    /** Manche MP3 erkennt PHP nicht. Dann entscheidet der Anfang der Datei. */
    protected function detect(string $path): string|false
    {
        $mime = parent::detect($path);
        if (isset(self::TYPES[(string) $mime])) { return $mime; }
        $start = (string) file_get_contents($path, false, null, 0, 3);
        $isFrame = strlen($start) === 3 && $start[0] === "\xFF" && (ord($start[1]) & 0xE6) === 0xE2;
        return $start === 'ID3' || $isFrame ? 'audio/mpeg' : $mime;
    }

    protected function types(): array { return self::TYPES; }
    protected function maxSize(): int { return self::MAX_FILE_SIZE; }
    protected function sizeProblem(): AppException { return new AppException('VALIDATION_ERROR', 'Bitte ein Lied mit höchstens 64 MB auswählen.', 422); }
    protected function typeProblem(): AppException { return new AppException('VALIDATION_ERROR', 'Unterstützt werden Lieder als MP3, M4A oder WAV.', 422); }
    protected function storageProblem(): AppException { return new AppException('SONG_STORAGE_FAILED', 'Das Lied konnte nicht gespeichert werden.', 500); }
}
