import test from'node:test';import assert from'node:assert/strict';import fs from'node:fs';import vm from'node:vm';import ts from'typescript';
const profile = {};
vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/lib/team/profile.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,{exports:profile});
const root='';const jsx=(type,props)=>({type,props}),nodes=x=>Array.isArray(x)?x.flatMap(nodes):x?.props?[x,...nodes(x.props.children)]:[];
function fixture(){let cursor=0;const state=[],cache=new Map();const org={id:'org',role:{name:'STAFF'},branch_scope:['A'],effective_permissions:['VIEW_WORKERS','VIEW_ROLES']};const actor={id:'actor'};const person={id:'person',is_active:true,user:{id:'person-user',first_name:'Private',last_name:'Person'},branches:[{branch_id:'A',branch_name:'A'}],role:{id:'role',name:'STAFF'}};const deps={'../../../lib/team/profile':profile,react:{useState:v=>{const k=cursor++;if(!(k in state))state[k]=v;return[state[k],v=>state[k]=v];}},'react/jsx-runtime':{jsx,jsxs:jsx},axios:{isAxiosError:()=>false},'@tanstack/react-query':{useQuery:o=>{const key=JSON.stringify(o.queryKey);if(!cache.size)cache.set(key,person);return{data:cache.get(key),isPending:!cache.has(key),error:null};}},'../../../lib/organizations':{useOrganization:fn=>fn({organization:org}),permits:()=>true},'../../../lib/session':{useSession:fn=>fn({user:actor})},'../../../lib/i18n':{useT:()=>s=>s},'../../../lib/photos':{canManagePhotos:()=>false}};const exports={};vm.runInNewContext(ts.transpileModule(fs.readFileSync(root+'src/app/team/[kind]/[id].tsx','utf8')+'\nexports.Content=Content;',{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,require:k=>deps[k]??new Proxy({},{get:(_,key)=>key})});return{org,actor,render(){cursor=0;return nodes(exports.Content({kind:'staff',id:'person'}));}};}
for(const kind of['branch','permission','actor'])test('team detail waits for a fresh authorized read after '+kind+' access changes',()=>{const f=fixture();assert.ok(f.render().some(n=>n.props.person?.id==='person'));if(kind==='branch')f.org.branch_scope=['B'];else if(kind==='permission')f.org.effective_permissions=['VIEW_WORKERS'];else f.actor.id='other-actor';assert.equal(f.render().some(n=>n.props.person?.id==='person'),false);});

test('the invite form survives reordered branches and resets on a branch or account change', () => {
  const org = {id:'org', branch_scope:['a','b']};
  const session = {user:{id:'alice'}};
  const exports = {};
  const deps = {
    'react/jsx-runtime': {jsx:(type, props, key) => ({type, props, key})},
    '../../lib/organizations': {useOrganization:select => select({organization:org})},
    '../../lib/session': {useSession:select => select(session)},
  };
  const code = ts.transpileModule(fs.readFileSync('src/app/team/invite.tsx','utf8'), {
    compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}
  }).outputText;
  vm.runInNewContext(code, {exports, require:key => deps[key] ?? {}});
  const key = () => exports.default().props.children.key;
  const original = key();
  org.branch_scope.reverse();
  assert.equal(key(), original);
  org.branch_scope = ['a'];
  const restricted = key();
  assert.notEqual(restricted, original);
  session.user.id = 'bob';
  assert.notEqual(key(), restricted);
});
