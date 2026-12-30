<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use Closure;
use FamilyHub\Core\AppException;
use FamilyHub\Core\Transaction;
use FamilyHub\Core\Uuid;
use FamilyHub\Repositories\CallRepository;
use PDO;

/**
 * Vermittelt Anrufe zwischen zwei Geräten der Familie: klingeln, annehmen, auflegen. Ton und Bild gehen direkt von
 * Gerät zu Gerät und kommen hier nie vorbei. `device` steht für ein offenes Fenster: Eine Person kann an mehreren
 * Geräten angemeldet sein, es klingelt überall, und das erste Gerät bekommt den Anruf.
 */
final class CallService
{
    /** Danach gilt der Anruf als verpasst. */
    private const RING_SECONDS = 60;
    /** So lange darf sich das anrufende Gerät beim Klingeln nicht melden, danach hört es auf zu klingeln. */
    private const CALLER_GONE = 20;
    /** Öfter muss das Lebenszeichen nicht in die Datenbank. */
    private const SIGN_OF_LIFE = 4;
    /** Beide Geräte weg, etwa mit leerem Akku. */
    private const TALK_GONE = 60;
    /** Nachrichten aufs Handy je Anruf und Abstand in Sekunden. */
    private const MAX_PUSHES = 3;
    private const PUSH_PAUSE = 12;
    /** Reicht auch für ein langes Gespräch, bei dem das Handy oft das Netz wechselt. */
    private const MAX_SIGNALS = 600;
    private const RECENT = 12;
    private const KEEP_SECONDS = 30 * 86_400;

    /** @param Closure(string, array<string, string>, int): int $notify Person, Nachricht, Sekunden gültig => erreichte Geräte */
    public function __construct(private PDO $database, private CallRepository $calls, private CallProfileService $people, private Closure $notify) {}

    /** @param array{id: string, role: string} $actor @param array<string, mixed> $input @return array<string, mixed> */
    public function start(array $actor, array $input): array
    {
        $device = $this->device($input);
        $person = $this->people->callable($actor, (string) ($input['memberId'] ?? ''));
        $id = Transaction::immediate($this->database, function () use ($actor, $device, $person): string {
            $this->calls->forget(time() - self::KEEP_SECONDS);
            foreach ($this->live($actor['id']) as $own) {
                if ($own['caller'] === $actor['id'] && ($own['status'] === 'ringing' || $own['callerDevice'] === $device)) { $this->calls->end((string) $own['id'], $own['status'] === 'ringing' ? 'missed' : 'answered'); }
            }
            foreach ($this->live($person->uuid) as $other) {
                if ($other['callee'] === $actor['id']) { throw new AppException('CALL_CROSSED', $person->name . ' ruft dich gerade selbst an.', 409); }
                throw new AppException('CALL_BUSY', $person->name . ' telefoniert gerade.', 409);
            }
            $id = Uuid::v4();
            $this->calls->create($id, $actor['id'], $person->uuid, $device);
            return $id;
        });
        return $this->show($actor, $id, $device);
    }

    /** Klingelt es gerade bei mir? @param array{id: string, role: string} $actor @return array<string, mixed>|null */
    public function incoming(array $actor): ?array
    {
        foreach ($this->live($actor['id']) as $call) {
            if ($call['callee'] !== $actor['id'] || $call['status'] !== 'ringing') { continue; }
            $this->calls->markRang((string) $call['id']);
            return $this->view($actor, $call, '', 0);
        }
        return null;
    }

    /** @param array{id: string, role: string} $actor @return array<string, mixed> */
    public function show(array $actor, string $id, string $device, int $after = 0): array
    {
        $call = $this->settle($this->own($actor, $id));
        if ($call['status'] !== 'ended' && time() - $call['seenAt'] >= self::SIGN_OF_LIFE && $this->isHere($actor, $call, $device)) { $this->calls->touch($id); }
        return $this->view($actor, $call, $device, $after);
    }

    /** @param array{id: string, role: string} $actor @param array<string, mixed> $input @return array<string, mixed> */
    public function accept(array $actor, string $id, array $input): array
    {
        $device = $this->device($input);
        $call = $this->settle($this->own($actor, $id));
        if ($call['callee'] !== $actor['id'] || !$this->calls->accept($id, $device)) {
            throw $call['status'] === 'active'
                ? new AppException('CALL_TAKEN', 'Du bist schon an einem anderen Gerät rangegangen.', 409)
                : new AppException('CALL_OVER', 'Der Anruf ist schon vorbei.', 409);
        }
        return $this->show($actor, $id, $device);
    }

    /** @param array{id: string, role: string} $actor @param array<string, mixed> $input */
    public function signal(array $actor, string $id, array $input): void
    {
        $signals = CallSignals::read($input);
        $call = $this->own($actor, $id);
        if ($call['status'] === 'ended' || !$this->isHere($actor, $call, $this->device($input))) { throw new AppException('CALL_OVER', 'Der Anruf ist schon vorbei.', 409); }
        if ($this->calls->signalCount($id) + count($signals) > self::MAX_SIGNALS) { throw new AppException('VALIDATION_ERROR', 'Zu viele Verbindungsversuche.', 422); }
        Transaction::immediate($this->database, function () use ($actor, $call, $id, $signals): void {
            foreach ($signals as $body) { $this->calls->addSignal($id, $this->role($actor, $call), $body); }
        });
    }

    /** Nur wer gerade telefoniert, bekommt einen Zugang zum Vermittler. @param array{id: string, role: string} $actor */
    public function requireOpen(array $actor, string $id): void
    {
        if ($this->settle($this->own($actor, $id))['status'] === 'ended') { throw new AppException('CALL_OVER', 'Der Anruf ist schon vorbei.', 409); }
    }

    /** Auflegen, ablehnen oder aufgeben. Ein zweites Mal schadet nicht. @param array{id: string, role: string} $actor @param array<string, mixed> $input */
    public function end(array $actor, string $id, array $input): void
    {
        $call = $this->own($actor, $id);
        $isCaller = $this->role($actor, $call) === 'caller';
        if ($call['status'] === 'ringing') {
            if ($isCaller && $this->calls->end($id, 'missed')) { $this->tell($call, 'missed-call', 'Verpasster Anruf', '%s hat dich angerufen.', 43_200); }
            if (!$isCaller) { $this->calls->end($id, 'declined'); }
            return;
        }
        // Ein anderes Gerät derselben Person legt nicht für sie auf.
        if ($this->isHere($actor, $call, $this->device($input))) { $this->calls->end($id, ($input['failed'] ?? false) === true ? 'failed' : 'answered'); }
    }

    /** Nachricht aufs Handy, falls die App dort zu ist. Das anrufende Gerät bittet darum, höchstens dreimal je Anruf. @param array{id: string, role: string} $actor @param array<string, mixed> $input @return array{reached: int} */
    public function remind(array $actor, string $id, array $input): array
    {
        $device = $this->device($input);
        $call = Transaction::immediate($this->database, function () use ($actor, $id, $device): ?array {
            $call = $this->settle($this->own($actor, $id));
            if ($call['status'] !== 'ringing' || $this->role($actor, $call) !== 'caller' || !$this->isHere($actor, $call, $device)) { return null; }
            if ($call['pushes'] >= self::MAX_PUSHES || time() - $call['pushedAt'] < self::PUSH_PAUSE) { return null; }
            $this->calls->countPush($id);
            return $call;
        });
        if ($call === null) { return ['reached' => 0]; }
        return ['reached' => $this->tell($call, 'call', '%s ruft an', 'Tippe hier, um ranzugehen.', self::PUSH_PAUSE * 2)];
    }

    /** @param array{id: string, role: string} $actor @return list<array<string, mixed>> */
    public function recent(array $actor): array
    {
        $this->live($actor['id']);
        $entries = [];
        foreach ($this->calls->endedOf($actor['id'], self::RECENT) as $call) {
            $person = $this->person($actor, $call);
            if ($person === null) { continue; }
            $entries[] = [
                'id' => $call['id'], 'person' => $person, 'isOutgoing' => $call['caller'] === $actor['id'], 'outcome' => $call['outcome'], 'at' => gmdate('c', $call['createdAt']),
                'seconds' => $call['answeredAt'] === null ? 0 : max(0, $call['endedAt'] - $call['answeredAt']),
            ];
        }
        return $entries;
    }

    /** Laufende Anrufe, liegen gebliebene vorher beendet. @return list<array<string, mixed>> */
    private function live(string $memberId): array
    {
        return array_values(array_filter(array_map([$this, 'settle'], $this->calls->liveOf($memberId)), static fn (array $call): bool => $call['status'] !== 'ended'));
    }

    /** @param array<string, mixed> $call @return array<string, mixed> */
    private function settle(array $call): array
    {
        $silent = time() - $call['seenAt'];
        $outcome = match (true) {
            $call['status'] === 'ringing' && (time() - $call['createdAt'] > self::RING_SECONDS || $silent > self::CALLER_GONE) => 'missed',
            $call['status'] === 'active' && $silent > self::TALK_GONE => 'answered',
            default => null,
        };
        if ($outcome === null) { return $call; }
        $this->calls->end((string) $call['id'], $outcome);
        return $this->calls->find((string) $call['id']) ?? $call;
    }

    /** @param array{id: string, role: string} $actor @return array<string, mixed> */
    private function own(array $actor, string $id): array
    {
        $call = $this->calls->find($id);
        if ($call === null || !in_array($actor['id'], [$call['caller'], $call['callee']], true)) { throw new AppException('NOT_FOUND', 'Diesen Anruf gibt es nicht.', 404); }
        return $call;
    }

    /** @param array{id: string, role: string} $actor @param array<string, mixed> $call */
    private function role(array $actor, array $call): string { return $call['caller'] === $actor['id'] ? 'caller' : 'callee'; }

    /** @param array{id: string, role: string} $actor @param array<string, mixed> $call */
    private function isHere(array $actor, array $call, string $device): bool
    {
        return $device !== '' && $device === $call[$this->role($actor, $call) . 'Device'];
    }

    /** @param array{id: string, role: string} $actor @param array<string, mixed> $call @return array<string, mixed>|null */
    private function person(array $actor, array $call): ?array
    {
        return $this->people->other($actor, (string) $call[$this->role($actor, $call) === 'caller' ? 'callee' : 'caller']);
    }

    /** @param array{id: string, role: string} $actor @param array<string, mixed> $call @return array<string, mixed> */
    private function view(array $actor, array $call, string $device, int $after): array
    {
        $isHere = $this->isHere($actor, $call, $device);
        return [
            'id' => $call['id'],
            'status' => $call['status'],
            'outcome' => $call['outcome'],
            'person' => $this->person($actor, $call) ?? throw new AppException('NOT_FOUND', 'Diesen Anruf gibt es nicht.', 404),
            'isHere' => $isHere,
            'hasRung' => $call['rangAt'] !== null,
            'signals' => $isHere && $call['status'] !== 'ended' ? $this->calls->signalsFrom((string) $call['id'], $this->role($actor, $call) === 'caller' ? 'callee' : 'caller', $after) : [],
        ];
    }

    /** `%s` wird der Name, wie ihn die angerufene Person kennt. @param array<string, mixed> $call */
    private function tell(array $call, string $kind, string $title, string $body, int $seconds): int
    {
        $callee = $this->people->viewer((string) $call['callee']);
        $caller = $callee === null ? null : $this->people->other($callee, (string) $call['caller']);
        if ($caller === null) { return 0; }
        return ($this->notify)((string) $call['callee'], ['kind' => $kind, 'title' => sprintf($title, $caller['name']), 'body' => sprintf($body, $caller['name']), 'href' => '/calls'], $seconds);
    }

    /** @param array<string, mixed> $input */
    private function device(array $input): string
    {
        $device = $input['device'] ?? null;
        if (!is_string($device) || preg_match('/^[A-Za-z0-9-]{8,64}$/', $device) !== 1) { throw new AppException('VALIDATION_ERROR', 'Dieses Gerät ist unbekannt.', 422); }
        return $device;
    }
}
