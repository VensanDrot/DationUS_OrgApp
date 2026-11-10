import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import ts from 'typescript';
import {readFileSync} from 'node:fs';
const jsx=(type,props)=>({type,props});
const nodes=x=>Array.isArray(x)?x.flatMap(nodes):x?.props?[x,...nodes(x.props.children)]:[];
test('registration distinguishes invalid-code errors from successful resend notices',async()=>{
 const state=[],refs=[];let i=0,r=0,resendFails=false,now=100000;
 const deps={react:{useState:v=>{const n=i++;if(!(n in state))state[n]=v;return[state[n],v=>state[n]=v];},useRef:v=>refs[r++]??(refs[r-1]={current:v})},'react/jsx-runtime':{jsx,jsxs:jsx},
 '../hooks/useNow':{useNow:()=>now},'../lib/pendingInvite':{usePendingInvite:fn=>fn({token:null})},
 '../design/theme':{useTheme:()=>({colors:{danger:'red'}})},'../lib/i18n':{useT:()=>x=>x},
 '@tanstack/react-query':{useQuery:()=>({data:{terms:{version:'1'},privacy:{version:'1'}}})},
 '../lib/session':{useSession:fn=>fn({user:null}),errorText:e=>e.message,verifyRegistration:async()=>{throw Error('Invalid code');},api:{post:async path=>{if(path==='/auth/register')return{data:{registration_token:'x'.repeat(43)}};if(resendFails)throw Error('Resend failed');return{data:{}}}}}};
 const exports={};vm.runInNewContext(ts.transpileModule(readFileSync('src/app/register.tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,Date:{now:()=>now},require:k=>deps[k]??new Proxy({},{get:(_,p)=>String(p)})});
 const render=()=>{i=0;r=0;return nodes(exports.default());};const button=label=>render().find(n=>n.props.label===label);const alert=()=>render().filter(n=>n.props.accessibilityRole==='alert');
 for(const label of ['First name','Last name','Email address','Password'])button(label).props.onChangeText('test');
 render().find(n=>n.props.accessibilityRole==='checkbox').props.onPress();await button('Create account').props.onPress();
 button('Verification code').props.onChangeText('123456');await button('Verify email').props.onPress();
 assert.equal(alert()[0].props.children,'Invalid code');assert.equal(alert()[0].props.style.color,'red');
 await button('Resend code').props.onPress();assert.equal(alert().length,1);assert.equal(alert()[0].props.children,'Check your inbox');assert.equal(alert()[0].props.style,undefined);
 now+=61000;resendFails=true;await button('Resend code').props.onPress();assert.equal(alert().length,1);assert.equal(alert()[0].props.children,'Resend failed');assert.equal(alert()[0].props.style.color,'red');
});
