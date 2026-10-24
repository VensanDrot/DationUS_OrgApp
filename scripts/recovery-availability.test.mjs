import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import {parseISO} from 'date-fns';
const jsx=(type,props)=>({type,props});
const nodes=n=>Array.isArray(n)?n.flatMap(nodes):n?.props?[n,...nodes(n.props.children)]:[];
function render(isError){
 const slot={starts_at:'2026-11-02T15:15:00Z',ends_at:'2026-11-02T15:45:00Z',worker:{id:'replacement',name:'QA Worker'}};
 const states=['2026-11-02','replacement',slot.starts_at,true];
 let mutation,posts=0;
 const org={id:'org'};
 const deps={
  react:{useState:()=>[states.shift(),()=>{}]},
  'react/jsx-runtime':{jsx,jsxs:jsx},
  '@tanstack/react-query':{useQuery:()=>({data:{slots:[slot]},isError,error:isError?new Error('Unavailable'):null,isFetching:false,isPending:false}),useQueryClient:()=>({}),useMutation:config=>{mutation=config.mutationFn;return {isPending:false};}},
  '../lib/organizations':{useOrganization:fn=>fn({organization:org}),permits:()=>true},
  '../lib/preferences':{usePreferences:fn=>fn({locale:'en'})},
  '../lib/i18n':{useT:()=>s=>s},
  '../design/theme':{useTheme:()=>({colors:{}})},
  '../lib/session':{api:{post:()=>posts++,patch:()=>posts++},errorText:e=>e.message},
  '../lib/bookingCalendar':{localDate:()=> '2026-10-19'},
  'date-fns':{parseISO},
 };
 const exports={};
 vm.runInNewContext(ts.transpileModule(readFileSync('src/app/booking-recovery.tsx','utf8')+'\nexport { Replacement };',{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,require:k=>deps[k]??new Proxy({},{get:(_,name)=>String(name)})});
 const tree=exports.Replacement({booking:{id:'booking',customer_name_snapshot:'QA Customer',service_name_snapshot:'QA Service',worker_name_snapshot:'Original worker',starts_at:'2026-11-01T15:00:00Z',branch_timezone_snapshot:'America/New_York'},date:'2026-11-02',onClose:()=>{},onDone:()=>{}});
 return {tree:nodes(tree),run:mode=>mutation(mode),posts:()=>posts};
}
test('failed availability refresh hides stale recovery actions and refuses submission',async()=>{
 const f=render(true);
 assert.equal(f.tree.some(n=>n.props.label==='Send replacement offer'),false);
 assert.equal(f.tree.some(n=>n.props.label==='Reschedule booking'),false);
 await assert.rejects(f.run('offer'),/Select an available time/);
 await assert.rejects(f.run('move'),/Select an available time/);
 assert.equal(f.posts(),0);
});
test('successful availability keeps the selected recovery actions available',()=>{
 const f=render(false);
 assert.equal(f.tree.find(n=>n.props.label==='Reschedule booking').props.disabled,false);
 assert.ok(f.tree.some(n=>n.props.label==='Send replacement offer'));
});
