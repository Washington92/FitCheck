import { preflight } from './backup-preflight.mjs';

// Never imports, merges, persists or returns backup contents or photographs.
// A ready result only permits further review, not restoration.
export function recoveryPreview(raw) {
  try {
    const counts = preflight(raw);
    const duplicateIds = counts.duplicateUnits > 0 || counts.duplicateReports > 0;
    return { status: duplicateIds ? 'blocked' : 'review', reason: duplicateIds ? 'duplicate-ids' : null, counts };
  } catch {
    return { status: 'blocked', reason: 'invalid-backup', counts: null };
  }
}
