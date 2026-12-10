import test from 'node:test';
import assert from 'node:assert/strict';
import { guardedRecoveryPreview } from './recovery-identifier-guard.mjs';

const item = {id:'i1',name:'Facial',status:'OK',note:'private-note',photos:[]};
const sector = {id:'s1',name:'SPA',items:[item]};
const unit = {id:'u1',name:'Unit',sectors:[sector]};
const backup = {format:'fitcheck-backup',version:1,units:[unit],history:[{id:'r1',savedAt:'2026-12-09T00:00:00Z',unit}]};
const preview = b => guardedRecoveryPreview(JSON.stringify(b));

test('historical snapshots may reuse current identifiers', () => {
  assert.equal(preview(backup).status,'review');
});
test('duplicate nested identifiers block current and historical recovery', () => {
  for (const bad of [{...unit,sectors:[sector,sector]}, {...unit,sectors:[{...sector,items:[item,item]}]}]) {
    for (const b of [{...backup,units:[bad]}, {...backup,history:[{...backup.history[0],unit:bad}]}]) {
      assert.equal(preview(b).status,'blocked');
    }
  }
});
test('blank nested identifiers cannot advance to review', () => {
  for (const bad of [{...unit,id:' '}, {...unit,sectors:[{...sector,id:' '}]}, {...unit,sectors:[{...sector,items:[{...item,id:' '}]}]}]) {
    assert.equal(preview({...backup,units:[bad]}).status,'blocked');
  }
});
test('malformed input stays blocked', () => {
  assert.equal(guardedRecoveryPreview('{').status,'blocked');
});
