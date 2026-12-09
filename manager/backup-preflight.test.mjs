// Manager-only, read-only backup preflight. Contract: mobile backup v1.
// Run: node --test manager/backup-preflight.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';

import { preflight } from './backup-preflight.mjs';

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

test('reports duplicate history IDs independently',()=>{
  assert.deepEqual(preflight(JSON.stringify({...backup,history:[backup.history[0],backup.history[0]]})),{units:1,reports:2,duplicateUnits:0,duplicateReports:1});
});
