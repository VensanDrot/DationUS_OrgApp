import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const exports={};vm.runInNewContext(ts.transpileModule(readFileSync('src/lib/enrollmentPresentation.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,{exports,Date,Intl});
test('cancelled session review labels distinguish occurrences using branch timezone',()=>{
 const enrollment={branch:{timezone:'America/New_York'},series:{sessions:[{id:'a',starts_at:'2026-10-06T14:00:00Z'},{id:'b',starts_at:'2026-10-13T14:00:00Z'}]}};
 const a=exports.enrollmentSessionLabel(enrollment,'a','en-US'),b=exports.enrollmentSessionLabel(enrollment,'b','en-US');
 assert.match(a,/10\/6\/2026/);assert.match(a,/10:00:00/);assert.match(b,/10\/13\/2026/);assert.notEqual(a,b);
 assert.equal(exports.enrollmentSessionLabel(enrollment,'unknown','en-US'),'unknown');
 assert.equal(exports.enrollmentSessionLabel({branch:enrollment.branch,series:null},'unknown','en-US'),'unknown');
 assert.equal(exports.enrollmentSessionLabel({branch:enrollment.branch,series:{sessions:[{id:'a',starts_at:'invalid'}]}},'a','en-US'),'a');
});
const jsx=(type,props)=>({type,props});
const nodes=x=>Array.isArray(x)?x.flatMap(nodes):x?.props?[x,...nodes(x.props.children)]:[];
test('enrollment review Cancel confirms drafts and uncertain saves lock edits',()=>{
 let index=0,states=[],closed=false,writes=0;
 const action={allowed:true,busy:false,uncertain:false,run:async()=>{writes++;}};
 const module={};
 const deps={'react/jsx-runtime':{jsx,jsxs:jsx},react:{useState:v=>{const i=index++;if(!(i in states))states[i]=typeof v==='function'?v():v;return[states[i],v=>states[i]=typeof v==='function'?v(states[i]):v];}},
 '../lib/i18n':{useT:()=>s=>s},'../lib/preferences':{usePreferences:fn=>fn({locale:'en'})},'../lib/organizations':{useOrganization:fn=>fn({organization:{id:'org'}})},
 '../hooks/useWorkspaceAction':{useWorkspaceAction:()=>action},'../hooks/useUnsavedChanges':{useUnsavedChanges(){}},'../lib/enrollmentPresentation':exports};
 vm.runInNewContext(ts.transpileModule(readFileSync('src/components/EnrollmentReview.tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports:module,require:k=>deps[k]??new Proxy({},{get:(_,key)=>key})});
 const props={enrollment:{id:'e',branch:{timezone:'America/New_York'},series:null,refunded_visits:0,currency:'USD'},sessionId:'s',onClose:()=>closed=true};
 const render=()=>{index=0;const tree=module.EnrollmentReview(props);return [...nodes(tree),...nodes(tree.props.children(after=>{assert.equal(after,undefined);closed=true;}))];};
 let n=render();n.find(x=>x.type==='Field'&&x.props.label==='Reason').props.onChangeText('Local draft');
 n=render();n.find(x=>x.props.label==='Cancel').props.onPress();n=render();assert.equal(closed,false);
 n.find(x=>x.props.label==='Keep editing').props.onPress();n=render();assert.equal(n.find(x=>x.type==='Field'&&x.props.label==='Reason').props.value,'Local draft');
 action.uncertain=true;n=render();assert.equal(n.find(x=>x.type==='Field'&&x.props.label==='Reason').props.editable,false);assert.equal(n.find(x=>x.props.label==='Save changes').props.disabled,true);
 n.find(x=>x.props.label==='Cancel').props.onPress();n=render();n.find(x=>x.props.label==='Discard changes').props.onPress({nativeEvent:{}});assert.equal(closed,true);assert.equal(writes,0);
});
