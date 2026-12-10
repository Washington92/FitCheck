import { test } from 'node:test';
import assert from 'node:assert/strict';

// Independent, read-only preflight for JSON backup transport.
// Does not assume a storage schema or authorize restoration.
export function inspectBackupJson(raw) {
  if (typeof raw !== 'string') throw new TypeError('Backup must be text');
  const value = JSON.parse(raw);
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new TypeError('Backup must contain a JSON object');
  }
  return value;
}

test('preserves nested records, photos and unknown fields', () => {
  const original = { records: [{ id: 'a', photo: 'data:image/jpeg;base64,YQ==' }], future: { version: 2 } };
  assert.deepEqual(inspectBackupJson(JSON.stringify(original)), original);
});

test('rejects truncated and non-object payloads before any write', () => {
  for (const raw of ['{"records":', 'null', '[]', '42', '"text"']) {
    assert.throws(() => inspectBackupJson(raw));
  }
});

test('repeated inspection is deterministic and does not deduplicate records', () => {
  const raw = '{"records":[{"id":"a"},{"id":"a"}]}';
  assert.deepEqual(inspectBackupJson(raw), inspectBackupJson(raw));
  assert.equal(inspectBackupJson(raw).records.length, 2);
});
