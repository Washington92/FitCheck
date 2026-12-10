import { recoveryPreview } from './recovery-preview.mjs';

// Read-only Manager guard: identifiers are scoped to their containing collection.
// Historical snapshots may legitimately reuse identifiers from current units.
export function guardedRecoveryPreview(raw) {
  const result = recoveryPreview(raw);
  if (result.status !== 'review') return result;
  const backup = JSON.parse(raw);
  const validIds = rows => rows.every(r => r.id.trim().length > 0) &&
    new Set(rows.map(r => r.id)).size === rows.length;
  const validUnit = unit => unit.id.trim().length > 0 &&
    validIds(unit.sectors) && unit.sectors.every(s => validIds(s.items));
  if (!validIds(backup.units) || !validIds(backup.history) ||
      !backup.units.every(validUnit) || !backup.history.every(r => validUnit(r.unit))) {
    return { status: 'blocked', reason: 'invalid-identifiers', counts: result.counts };
  }
  return result;
}
