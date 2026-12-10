import test from 'node:test';
import assert from 'node:assert/strict';
import { recoveryPreview } from './recovery-preview.mjs';

const unit = {id:'u1',name:'private-unit',sectors:[{id:'s1',name:'Fit Point',items:[{id:'i1',name:'Facial',status:'OK',note:'private-note',photos:['data:image/jpeg;base64,AA==']}]}]};
const backup = {format:'fitcheck-backup',version:1,units:[unit],history:[{id:'r1',savedAt:'2026-12-09T00:00:00Z',unit}]};
const preview = b => recoveryPreview(JSON.stringify(b));
test('valid offline backup permits review only and returns counts only', () => {
  assert.deepEqual(preview(backup), {status:'review',reason:null,counts:{units:1,reports:1,duplicateUnits:0,duplicateReports:0}});
});
test('duplicate unit or report IDs block recovery independently', () => {
  for (const b of [{...backup,units:[unit,unit]}, {...backup,history:[backup.history[0],backup.history[0]]}]) {
    const result = preview(b);
    assert.equal(result.status,'blocked');
    assert.equal(result.reason,'duplicate-ids');
  }
});
test('malformed or unsupported backup fails closed without exposing content', () => {
  for (const raw of ['{private-note', JSON.stringify({...backup,version:2}), JSON.stringify({...backup,units:[null]})]) {
    assert.deepEqual(recoveryPreview(raw), {status:'blocked',reason:'invalid-backup',counts:null});
  }
});
