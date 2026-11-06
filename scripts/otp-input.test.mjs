import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import ts from 'typescript';
import {readFileSync} from 'node:fs';
const jsx=(type,props)=>({type,props});
const nodes=n=>Array.isArray(n)?n.flatMap(nodes):n?.props?[n,...nodes(n.props.children)]:[];
function render(props={}){
 const changes=[];const exports={};
 const deps={react:{useRef:()=>({current:null}),useState:v=>[v,()=>{}]},'react/jsx-runtime':{jsx,jsxs:jsx},'react-native':{TextInput:'TextInput',View:'View'},'./ui':{Label:'Label'},'../design/theme':{useTheme:()=>({colors:{surface:'white',brand:'purple','border-strong':'gray'}}),fonts:{bold:'Inter'}}};
 vm.runInNewContext(ts.transpileModule(readFileSync('src/components/OtpInput.tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,require:k=>deps[k]});
 return {items:nodes(exports.OtpInput({label:'Verification code',value:'123',onChangeText:v=>changes.push(v),...props})),changes};
}
test('OTP renders six visual cells and one accessible autofill input',()=>{
 const {items}=render();const row=items.find(n=>n.props.accessibilityElementsHidden);
 assert.equal(row.props.children.length,6);
 assert.deepEqual(Array.from(row.props.children,n=>n.props.children.props.children),['1','2','3',' ',' ',' ']);
 const inputs=items.filter(n=>n.type==='TextInput');assert.equal(inputs.length,1);
 assert.equal(inputs[0].props.accessibilityLabel,'Verification code');assert.equal(inputs[0].props.autoComplete,'one-time-code');
 assert.equal(inputs[0].props.keyboardType,'number-pad');
});
test('OTP accepts pasted/autofilled codes, normalizes digits and supports deletion',()=>{
 const {items,changes}=render();const input=items.find(n=>n.type==='TextInput');
 // Model the native raw-character limit before dispatching onChangeText.
 const enter = raw => input.props.onChangeText(input.props.maxLength == null ? raw : raw.slice(0,input.props.maxLength));
 enter('12 34-56x7');enter('123 456');enter('123-456');enter('1234567');enter('12');enter('');
 assert.deepEqual(changes,['123456','123456','123456','123456','12','']);
});
test('OTP is read-only during requests and preserves the displayed code',()=>{
 const {items}=render({editable:false,value:'654321'});const input=items.find(n=>n.type==='TextInput');
 assert.equal(input.props.editable,false);assert.equal(input.props.value,'654321');
});
