// Manager-only, read-only backup preflight. Contract: mobile backup v1.
// Run: node --test manager/backup-preflight.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';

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

// No persistence, network, or automatic conflict resolution.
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
const unit = {id:'u1',name:'Unidade',sectors:[{id:'s1',name:'Fit Point',items:[{id:'i1',name:'Facial',status:'OK',note:'offline',photos:['data:image/jpeg;base64,AA==']}]}]};
const backup = {format:'fitcheck-backup',version:1,units:[unit],history:[{id:'r1',savedAt:'2026-12-09T00:00:00Z',unit}]};
test('accepts mobile v1 with legacy sector and photo',()=>assert.deepEqual(preflight(JSON.stringify(backup)),{units:1,reports:1,duplicateUnits:0,duplicateReports:0}));
test('rejects corrupt or unsupported backups',()=>{
  assert.throws(()=>preflight('{'));
  assert.throws(()=>preflight(JSON.stringify({...backup,version:2})));
  const bad=structuredClone(backup);bad.units[0].sectors[0].items[0].photos=[42];
  assert.throws(()=>preflight(JSON.stringify(bad)));
});
test('reports duplicate IDs without merging or writing',()=>{
  assert.equal(preflight(JSON.stringify({...backup,units:[unit,unit]})).duplicateUnits,1);
});
