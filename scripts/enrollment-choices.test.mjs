import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import ts from 'typescript';
import { readFileSync } from 'node:fs';
import { allCalendarPages } from '../src/lib/bookingCalendar.ts';
const api = {};
vm.runInNewContext(ts.transpileModule(readFileSync('src/lib/enrollmentChoices.ts','utf8'), {compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText, {exports:api, require:()=>({allCalendarPages})});
const enrollment = (id, extra={}) => ({id, status:'ACTIVE', branch_id:'b', service_id:'s', series_id:'course', customer:{first_name:`Person ${id}`, last_name:null}, ...extra});
test('reservation choices traverse later pages before filtering by course', async()=>{
 const calls=[];
 const result=await api.loadReservationEnrollments(async page=>{
  calls.push(page);
  return {items:page===1?[enrollment('wrong',{series_id:'other'})]:[enrollment('match')],page,page_size:1,total:2};
 },{branchId:'b',serviceId:'s',courseId:'course'});
 assert.deepEqual(calls,[1,2]);assert.equal(result.length,1);assert.equal(result[0].id,'match');
});
test('reservation choices never treat failed or incomplete traversal as empty success',async()=>{
 const scope={branchId:'b',serviceId:'s'};
 await assert.rejects(api.loadReservationEnrollments(async page=>{if(page===2)throw Error('offline');return {items:[enrollment('1')],page,page_size:1,total:2};},scope),/offline/);
 await assert.rejects(api.loadReservationEnrollments(async()=>({items:[],page:1,page_size:50,total:100}),scope),/Incomplete/);
});
test('enrollment search filters the complete list before pagination and excludes inactive or out-of-scope records',async()=>{
 const items=Array.from({length:112},(_,i)=>enrollment(String(i),{customer:{first_name:'Demo',last_name:`Member ${i}`}}));
 const page2=api.searchReservationEnrollments(items,'  DEMO MEMBER ',2);
 assert.equal(page2.items.length,50);assert.equal(page2.items[0].id,'50');assert.equal(page2.has_more,true);
 assert.equal(api.searchReservationEnrollments(items,'Member 111',1).items[0].id,'111');
 const result=await api.loadReservationEnrollments(async()=>({items:[enrollment('ok'),enrollment('inactive',{status:'PAUSED'}),enrollment('branch',{branch_id:'x'}),enrollment('service',{service_id:'x'})],page:1,page_size:50,total:4}),{branchId:'b',serviceId:'s'});
 assert.equal(result.length,1);assert.equal(result[0].id,'ok');
});
