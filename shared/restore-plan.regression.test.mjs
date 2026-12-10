import test from 'node:test';
import assert from 'node:assert/strict';
import { planRestoreRows } from './restore-plan.mjs';

test('restore preserves existing photos and consumed materials without mutation', () => {
  const original = Object.freeze({ id: 'a', photos: Object.freeze(['local-photo']), materials: Object.freeze(['cable']) });
  const existing = Object.freeze([original]);
  const incoming = Object.freeze([{ id: 'a', photos: ['other-photo'] }, { id: 'b', photos: ['backup-photo'] }]);
  const result = planRestoreRows(existing, incoming);
  assert.deepEqual(result.skippedIds, ['a']);
  assert.deepEqual(result.additions, [incoming[1]]);
  assert.deepEqual(existing, [original]);
  assert.equal(existing[0].photos[0], 'local-photo');
});

test('reapplying the same backup adds nothing', () => {
  const incoming = [{ id: 'a' }, { id: 'b' }, { id: 'b' }];
  const first = planRestoreRows([], incoming);
  assert.deepEqual(first.additions.map(row => row.id), ['a', 'b']);
  assert.deepEqual(first.skippedIds, ['b']);
  const second = planRestoreRows(first.additions, incoming);
  assert.deepEqual(second.additions, []);
  assert.deepEqual(second.skippedIds, ['a', 'b', 'b']);
});

test('invalid IDs and duplicate local IDs fail closed', () => {
  assert.throws(() => planRestoreRows([{ id: 'a' }, { id: 'a' }], []));
  assert.throws(() => planRestoreRows([], [{ id: 'valid' }, { id: '' }]));
  assert.throws(() => planRestoreRows([], [{ id: 1 }]));
  assert.throws(() => planRestoreRows([null], []));
});
