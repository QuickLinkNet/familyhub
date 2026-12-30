<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use Closure;
use FamilyHub\Core\Transaction;
use FamilyHub\Repositories\CallRelayUsageRepository;
use PDO;

/**
 * Anrufe über den Vermittler dürfen nie etwas kosten. Cloudflare hat dafür keine Grenze, also zieht FamilyHub sie selbst:
 * Jeder Zugang wird gebucht, bevor es ihn gibt, und zwar mit dem höchsten Verbrauch, den er bis zu seinem Ablauf haben kann.
 * Erst wenn er widerrufen ist, zählt nur noch die Zeit bis dahin. Was schiefgeht, zählt dadurch immer zu viel, nie zu wenig.
 */
final class CallRelayBudget
{
    /** So lange gilt ein Zugang, und so lange darf ein Gespräch über den Vermittler höchstens dauern. */
    public const CALL_SECONDS = 4 * 3600;
    /** Frei sind bei Cloudflare 1.000 GB im Monat. Der Rest ist Reserve für Daten, die nach dem Widerruf noch unterwegs sind. */
    private const LIMIT_GB = 900;
    /** Berechnet wird, was ein Gerät empfängt. 2 GB je Stunde sind 4,4 Mbit/s, die App sendet höchstens etwa 1,1. */
    private const GB_PER_HOUR = 2;
    /** Gleitend statt je Kalendermonat, weil der Abrechnungsmonat bei jedem Konto an einem anderen Tag beginnt. */
    private const WINDOW_SECONDS = 31 * 86_400;
    /** Zwei Geräte, dazu ein paar neue Versuche. */
    private const MAX_PER_CALL = 8;

    /** @param (Closure(): int)|null $clock nur für Tests */
    public function __construct(private PDO $database, private CallRelayUsageRepository $usage, private ?Closure $clock = null) {}

    /** Bucht einen Zugang. `null`: Dafür reicht die Freimenge nicht mehr sicher. */
    public function reserve(string $callId): ?int
    {
        return Transaction::immediate($this->database, function () use ($callId): ?int {
            $now = $this->now();
            $this->usage->forget($now - self::WINDOW_SECONDS);
            if ($this->isUsedUp() || $this->usage->countFor($callId) >= self::MAX_PER_CALL) { return null; }
            return $this->usage->add($callId, $now, $now + self::CALL_SECONDS);
        });
    }

    public function issued(int $id, string $username): void { $this->usage->name($id, $username); }

    /** Cloudflare hat gar keinen Zugang ausgestellt. */
    public function cancel(int $id): void { $this->usage->drop($id); }

    /** Widerruft Zugänge beendeter Anrufe. Klappt das nicht, bleiben sie bis zum Ablauf gebucht. @param Closure(string): bool $revoke */
    public function settle(Closure $revoke): void
    {
        foreach ($this->usage->leftOver($this->now()) as $access) {
            if (!$revoke($access['username'])) { return; }
            $this->usage->close($access['id'], $this->now());
        }
    }

    public function letGo(): void { $this->usage->letGo(); }

    /** @return array{gigabytes: float, limit: int, isUsedUp: bool} höchstens verbraucht in den letzten 31 Tagen */
    public function status(): array
    {
        return ['gigabytes' => ceil($this->seconds() / 3600 * self::GB_PER_HOUR * 10) / 10, 'limit' => self::LIMIT_GB, 'isUsedUp' => $this->isUsedUp()];
    }

    private function isUsedUp(): bool { return ($this->seconds() + self::CALL_SECONDS) * self::GB_PER_HOUR > self::LIMIT_GB * 3600; }
    private function seconds(): int { return $this->usage->secondsSince($this->now() - self::WINDOW_SECONDS); }
    private function now(): int { return $this->clock !== null ? ($this->clock)() : time(); }
}
