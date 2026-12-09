// Pure, offline restore planner. Inputs must already pass backup schema validation.
// Existing records always win; conflicting incoming records are reported, not overwritten.
export function planRestoreRows(existing, incoming) {
  const index = new Map();
  for (const row of existing) {
    if (typeof row?.id !== 'string' || !row.id || index.has(row.id))
      throw new Error('Invalid or duplicate existing ID');
    index.set(row.id, row);
  }
  const additions = [], skippedIds = [];
  for (const row of incoming) {
    if (typeof row?.id !== 'string' || !row.id) throw new Error('Invalid incoming ID');
    if (index.has(row.id)) { skippedIds.push(row.id); continue; }
    index.set(row.id, row);
    additions.push(row);
  }
  return { additions, skippedIds };
}
