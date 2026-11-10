import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const ast=ts.createSourceFile('FormSheet.tsx',fs.readFileSync('src/components/FormSheet.tsx','utf8'),ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
let handler;function visit(n){if(ts.isJsxAttribute(n)&&n.name.text==='onPress'&&n.initializer?.expression?.getText(ast).includes('await write(values)'))handler=n.initializer.expression.getText(ast);ts.forEachChild(n,visit);}visit(ast);
test('form submission enforces required fields and explicit consent in the handler',async()=>{
 assert.ok(handler);
 for(const state of [{locked:true,valid:true,requireConfirmation:false,confirmed:false,expected:0},{locked:false,valid:false,requireConfirmation:false,confirmed:false,expected:0},{locked:false,valid:true,requireConfirmation:true,confirmed:false,expected:0},{locked:false,valid:true,requireConfirmation:true,confirmed:true,expected:1},{locked:false,valid:true,requireConfirmation:false,confirmed:false,expected:1}]){
  let writes=0,closed=0;const ctx={...state,values:{name:'QA'},write:async()=>{writes++;},action:{run:async fn=>fn()},setSaved(){},onClose(){closed++;}};
  const run=vm.runInNewContext(ts.transpileModule('('+handler+')',{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText,ctx);run();await new Promise(setImmediate);assert.equal(writes,state.expected,JSON.stringify(state));assert.equal(closed,state.expected);
 }
});
