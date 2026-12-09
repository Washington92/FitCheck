// Run after npm ci: node --test tests/data-regression.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

// Exercise the actual mobile functions without mounting React or touching storage.
// Fail explicitly if the functions move, rather than testing a copied implementation.
const source = readFileSync(new URL('../src/main.tsx', import.meta.url), 'utf8');
const ast = ts.createSourceFile('main.tsx', source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
function declaration(name) {
  const node = ast.statements.find(n => ts.isFunctionDeclaration(n) && n.name?.text === name);
  assert.ok(node, 'Missing function: ' + name);
  return node.getText(ast);
}
const states = ast.statements.flatMap(n => ts.isVariableStatement(n) ? [...n.declarationList.declarations] : []).find(n => n.name.getText(ast) === 'states');
assert.ok(states);
const code = ts.transpileModule('const ' + states.getText(ast) + ';\n' + declaration('loadUnits') + '\n' + declaration('validBackupUnit'), {compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText;
function harness(raw) {
  const context = vm.createContext({localStorage:{getItem(key){assert.equal(key,'fitcheck-v1');return raw;},setItem(){throw Error('Unexpected write');},removeItem(){throw Error('Unexpected removal');}}});
  vm.runInContext(code, context);
  return context;
}
const photo = 'data:image/jpeg;base64,AA==';
const unit = {id:'u1',name:'Unidade',sectors:[{id:'s1',name:'Fit Point',items:[{id:'i1',name:'Facial',status:'OK',note:'offline',photos:[photo]}]}]};
test('legacy migration is idempotent and preserves photo and identifiers',()=>{
  const first = harness(JSON.stringify([unit])).loadUnits();
  assert.equal(first.error,false);
  assert.equal(first.units[0].sectors[0].name,'Fitpoint/Facial');
  assert.equal(first.units[0].sectors[0].items[0].photos[0],photo);
  assert.equal(first.units[0].id,unit.id);
  const second = harness(JSON.stringify(first.units)).loadUnits();
  assert.equal(JSON.stringify(second),JSON.stringify(first));
});
test('corrupt local data is reported, not rewritten',()=>{
  assert.equal(harness('{invalid').loadUnits().error,true);
});
test('backup unit validation accepts existing photo and rejects invalid photo type',()=>{
  const {validBackupUnit} = harness(null);
  assert.equal(validBackupUnit(unit),true);
  const invalid = structuredClone(unit);
  invalid.sectors[0].items[0].photos=[42];
  assert.equal(validBackupUnit(invalid),false);
});
