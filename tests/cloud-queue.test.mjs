// Run with Node 22+: node --experimental-strip-types --test tests/cloud-queue.test.mjs
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { enqueue, readQueue, flushQueue } from '../src/cloud-queue.ts';
const scope = { organizationId: 'org', userId: 'tech' };
const event = id => ({ id, organization_id: 'org', technician_id: 'tech', inspection_id: 'visit', unit_name: 'Unit', sector_name: 'Rack', equipment_name: 'Switch', status: 'OK', occurred_at: '2026-12-09T12:00:00Z' });
let storage;
beforeEach(() => {
  storage = new Map();
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: k => storage.get(k) ?? null,
    setItem: (k, v) => storage.set(k, v),
  }});
});
test('deduplicates repeated event IDs and isolates accounts', () => {
  enqueue(scope, event('a')); enqueue(scope, event('a'));
  assert.deepEqual(readQueue(scope), [event('a')]);
  assert.deepEqual(readQueue({ ...scope, userId: 'other' }), []);
  assert.throws(() => enqueue(scope, { ...event('b'), technician_id: 'other' }));
});
test('failed network send retains unconfirmed events for retry', async () => {
  enqueue(scope, event('a')); enqueue(scope, event('b'));
  await assert.rejects(flushQueue(scope, async e => { if (e.id === 'b') throw Error('offline'); }));
  assert.deepEqual(readQueue(scope), [event('b')]);
  await flushQueue(scope, async () => {});
  assert.deepEqual(readQueue(scope), []);
});
test('preserves events added during a send and prevents overlapping flush', async () => {
  enqueue(scope, event('a'));
  let calls = 0;
  await flushQueue(scope, async () => {
    calls++;
    enqueue(scope, event('b'));
    await flushQueue(scope, async () => { calls++; });
  });
  assert.equal(calls, 1);
  assert.deepEqual(readQueue(scope), [event('b')]);
});
test('corrupt persisted queue is not overwritten', () => {
  const k = 'fitcheck-cloud-queue-v1:org:tech';
  storage.set(k, '{broken');
  assert.throws(() => enqueue(scope, event('a')));
  assert.equal(storage.get(k), '{broken');
});
