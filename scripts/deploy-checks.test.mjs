import assert from 'node:assert/strict';
import test from 'node:test';
import { checkHealth, healthUrl } from './deploy-checks.mjs';

const reply = (status, body) => async () => ({ ok: status < 400, status, json: async () => body });

test('healthUrl bleibt im Unterordner der App', () => {
  assert.equal(healthUrl('https://example.org/apps/familyhub'), 'https://example.org/apps/familyhub/api/v1/health');
  assert.equal(healthUrl('https://example.org/'), 'https://example.org/api/v1/health');
});

test('checkHealth akzeptiert eine gesunde API', async () => {
  const data = await checkHealth('https://example.org/api/v1/health', { fetchImpl: reply(200, { success: true, data: { status: 'ok', version: '1.0.0' } }) });
  assert.equal(data.version, '1.0.0');
});

test('checkHealth meldet einen Serverfehler nach allen Versuchen', async () => {
  let calls = 0;
  const failing = async () => { calls += 1; return reply(500, { success: false, error: { code: 'INTERNAL_ERROR' } })(); };
  await assert.rejects(checkHealth('https://example.org/api/v1/health', { attempts: 2, pause: 0, fetchImpl: failing }), /HTTP 500 \(INTERNAL_ERROR\)/);
  assert.equal(calls, 2);
});
