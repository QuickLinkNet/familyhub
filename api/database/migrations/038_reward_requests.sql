CREATE TABLE IF NOT EXISTS reward_requests (
    id INTEGER PRIMARY KEY,
    uuid TEXT NOT NULL UNIQUE,
    reward_uuid TEXT NOT NULL REFERENCES rewards(uuid),
    member_uuid TEXT NOT NULL REFERENCES family_members(uuid),
    status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'DECLINED', 'WITHDRAWN')),
    decline_reason TEXT NULL,
    ledger_uuid TEXT NULL REFERENCES reward_ledger(uuid),
    decided_by_member_uuid TEXT NULL REFERENCES family_members(uuid),
    decided_at TEXT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_reward_requests_one_pending ON reward_requests (member_uuid, reward_uuid) WHERE status = 'PENDING';
CREATE INDEX IF NOT EXISTS idx_reward_requests_status_created ON reward_requests (status, created_at);
