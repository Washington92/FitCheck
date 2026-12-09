// Manager-only read-only adapter for the existing v1 preflight contract.
// No storage, network, migration or automatic merge.
const states = ['Pendente','OK','Problema/falta','Não tem'];
const str = v => typeof v === 'string';
const opt = v => v === undefined || str(v);
const validUnit = u => !!u && str(u.id) && str(u.name) &&
  opt(u.technician) && opt(u.reportDate) && opt(u.reportTime) &&
  Array.isArray(u.sectors) && u.sectors.every(s => s && str(s.id) &&
    str(s.name) && opt(s.note) && (s.status === undefined || states.includes(s.status)) &&
    Array.isArray(s.items) && s.items.every(i => i && str(i.id) && str(i.name) &&
      states.includes(i.status) && str(i.note) && (i.photos === undefined ||
        (Array.isArray(i.photos) && i.photos.every(p => str(p) && p.startsWith('data:image/jpeg;base64,')))));

export function preflight(raw) {
  const b = JSON.parse(raw);
  if (b?.format !== 'fitcheck-backup' || b.version !== 1 ||
      !Array.isArray(b.units) || !b.units.every(validUnit) ||
      !Array.isArray(b.history) || !b.history.every(r => r && str(r.id) && str(r.savedAt) && validUnit(r.unit))) {
    throw new Error('Backup incompatível');
  }
  const duplicates = rows => rows.length - new Set(rows.map(r => r.id)).size;
  return { units: b.units.length, reports: b.history.length,
    duplicateUnits: duplicates(b.units), duplicateReports: duplicates(b.history) };
}
