import test from 'node:test';
import assert from 'node:assert/strict';
import { preflight } from '../manager/backup-preflight.mjs';

const photo = 'data:image/jpeg;base64,/9j/2Q==';
const unit = () => ({id:'u1',name:'Unidade',sectors:[{id:'s1',name:'Rack',items:[{id:'i1',name:'Rede',status:'OK',note:'',photos:[photo]}]}]});
const backup = () => ({format:'fitcheck-backup',version:1,units:[unit()],history:[{id:'r1',savedAt:'2026-12-09T00:00:00Z',unit:unit()}]});
test('preflight is repeatable and preserves the input snapshot', () => {
  const raw = JSON.stringify(backup());
  const expected = {units:1,reports:1,duplicateUnits:0,duplicateReports:0};
  assert.deepEqual(preflight(raw),expected);
  assert.deepEqual(preflight(raw),expected);
  assert.equal(JSON.parse(raw).units[0].sectors[0].items[0].photos[0],photo);
});
test('duplicate IDs are reported without silently dropping records', () => {
  const b = backup();
  b.units.push(unit());
  b.history.push({...b.history[0]});
  assert.deepEqual(preflight(JSON.stringify(b)),{units:2,reports:2,duplicateUnits:1,duplicateReports:1});
});
test('unsupported version and invalid nested photo are rejected', () => {
  const b = backup();
  assert.throws(()=>preflight(JSON.stringify({...b,version:2})),/incompatível/);
  b.history[0].unit.sectors[0].items[0].photos=['https://example.invalid/photo.jpg'];
  assert.throws(()=>preflight(JSON.stringify(b)),/incompatível/);
  assert.throws(()=>preflight('{'));
});
