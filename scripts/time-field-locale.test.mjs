import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import ts from 'typescript';
import {readFileSync} from 'node:fs';
const jsx=(type,props)=>({type,props});
function render(locale,value){
 const exports={};
 const deps={react:{useState:()=>[false,()=>{}]},'react/jsx-runtime':{jsx,jsxs:jsx},'react-native':{View:'View',Pressable:'Pressable',Platform:{OS:'ios'}},'../lib/preferences':{usePreferences:f=>f({locale})},'../lib/i18n':{useT:()=>s=>s},'../design/theme':{useTheme:()=>({colors:{},dark:false})}};
 vm.runInNewContext(ts.transpileModule(readFileSync('src/components/TimeField.tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,Intl,Date,require:k=>deps[k]??new Proxy({},{get:(_,v)=>v})});
 return exports.TimeField({label:'Time',value,onChange:()=>{}}).props.children[1].props.accessibilityLabel;
}
test('time trigger follows the selected locale without changing branch wall-clock time',()=>{
 for(const locale of ['en','es','ru']) for(const value of ['00:00','16:30','23:59']){
 const [h,m]=value.split(':').map(Number);
 const expected=new Intl.DateTimeFormat(locale,{hour:'numeric',minute:'2-digit'}).format(new Date(2000,0,15,h,m));
 assert.equal(render(locale,value),`Time: ${expected}`);
 }
});
test('invalid time is not silently presented as a different valid time',()=>{
 assert.equal(render('es','25:99'),'Time: 25:99');
});
