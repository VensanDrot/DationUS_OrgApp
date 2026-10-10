import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url);
const xcode=require('xcode');
test('patched UUID preserves Xcode project identifier generation and collision retry',()=>{
 const project=xcode.project('fixture.pbxproj');
 project.hash={project:{objects:{PBXGroup:{}}}};
 const ids=new Set();
 for(let i=0;i<1000;i++){
  const id=project.generateUuid();assert.match(id,/^[A-F0-9]{24}$/);assert.ok(!ids.has(id));ids.add(id);
  project.hash.project.objects.PBXGroup[id]={isa:'PBXGroup',children:[]};
 }
 let calls=0;const original=project.allUuids;
 project.allUuids=function(){calls++;return calls===1?{indexOf:()=>0}:original.call(this);};
 assert.match(project.generateUuid(),/^[A-F0-9]{24}$/);assert.equal(calls,2);
});
