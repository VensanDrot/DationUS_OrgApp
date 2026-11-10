import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import ts from 'typescript';
import {readFileSync} from 'node:fs';
const jsx=(type,props)=>({type,props});
const nodes=x=>Array.isArray(x)?x.flatMap(nodes):x?.props?[x,...nodes(x.props.children)]:[x];
for(const status of [403,503])test(`invitation cached ${status} hides preview and recovers after retry`,async()=>{
 let retries=0;const q={isError:true,error:{isAxiosError:true,response:{status}},data:{organization:{name:'Private team'},user:{id:'u',needs_signup:false},inviter_name:'Owner',expires_at:'2026-12-01T00:00:00Z'},refetch:async()=>{retries++;q.isError=false;q.error=null}};
 const deps={'react/jsx-runtime':{jsx,jsxs:jsx},react:{useState:v=>[v,()=>{}],useRef:v=>({current:v})},axios:{isAxiosError:e=>!!e?.isAxiosError},'expo-router':{useLocalSearchParams:()=>({token:'qa_valid_invite_token_1234'}),router:{}},'@tanstack/react-query':{useQuery:()=>q,useQueryClient:()=>({})},'../../lib/session':{useSession:f=>f({user:null}),errorText:()=>''},'../../lib/preferences':{usePreferences:f=>f({locale:'en'})},'../../lib/i18n':{useT:()=>s=>s},'../../design/theme':{useTheme:()=>({colors:{}})},'../../lib/pendingInvite':{validInviteToken:()=>true}};
 const exports={};vm.runInNewContext(ts.transpileModule(readFileSync('src/app/invite/[token].tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,Date,require:k=>deps[k]??new Proxy({},{get:(_,key)=>key})});
 const render=()=>{const root=exports.default();return nodes(root.type(root.props))};
 let tree=render();assert.equal(tree.includes('Private team'),false);assert.equal(tree.some(n=>n?.props?.label==='Sign in & accept'),false);
 await tree.find(n=>n?.props?.label==='Try again').props.onPress();assert.equal(retries,1);
 tree=render();assert.ok(tree.includes('Private team'));assert.ok(tree.some(n=>n?.props?.label==='Sign in & accept'));
});
