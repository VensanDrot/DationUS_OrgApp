import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import ts from 'typescript';
import {readFileSync} from 'node:fs';
const profile = {};
vm.runInNewContext(ts.transpileModule(readFileSync('src/lib/team/profile.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,{exports:profile});
const jsx=(type,props,key)=>({type,props,key});
const nodes=n=>Array.isArray(n)?n.flatMap(nodes):n?.props?[n,...nodes(n.props.children)]:[];
function fixture(detail=false) {
 const query={data:detail?{id:'person',user:{first_name:'Long',last_name:'Name'},branches:[],permissions:[]}: {members:{items:[{id:'person'}]},workers:{items:[]}},isPending:false,error:null,refetch(){query.retries=(query.retries??0)+1;}};
 const roles={data:[],isPending:false,error:null,refetch(){roles.retried=true;}};
 const org={id:'org'},actor={id:'user'};
 const depth=detail?'../../..':'../..';
 const deps={'../../../lib/team/profile':profile,
 react:{useState:v=>[typeof v==='function'?v():v,()=>{}],useEffect(){}},
 'react/jsx-runtime':{jsx,jsxs:jsx},'react-native':{View:'View',Image:'Image',Pressable:'Pressable'},
 axios:{isAxiosError:e=>!!e?.isAxiosError},'expo-router':{useLocalSearchParams:()=>({}),router:{}},
 '@tanstack/react-query':{useQuery:opts=>opts.queryKey.includes('active-roles')?roles:query},
 [`${depth}/hooks/usePaginatedQuery`]:{usePaginatedQuery:()=>query},
 [`${depth}/design/theme`]:{useTheme:()=>({colors:{}}),fonts:{}},
 [`${depth}/lib/i18n`]:{useT:()=>s=>s},
 [`${depth}/lib/session`]:{useSession:f=>f({user:actor}),errorText:e=>e.message},
 [`${depth}/lib/organizations`]:{useOrganization:f=>f({organization:org}),permits:()=>true},
 [`${depth}/lib/team/model`]:{mergeTeam:members=>members.map(m=>({...m,user:{id:m.id}}))},
 [`${depth}/lib/photos`]:{canManagePhotos:()=>false},
 };
 const file=detail?'src/app/team/[kind]/[id].tsx':'src/app/team/index.tsx';
 const exports={};vm.runInNewContext(ts.transpileModule(readFileSync(file,'utf8')+'\nexports.Content=Content;',{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,setTimeout,clearTimeout,require:k=>deps[k]??new Proxy({},{get:(_,key)=>key})});
 return {query,roles,render:(kind='worker')=>nodes(exports.Content({kind,id:'person'}))};
}
test('team refresh failure retains cards and retry without an empty state',()=>{
 const f=fixture();f.query.error=Error('Offline');const n=f.render();
 assert.ok(n.some(x=>x.props.row?.user.id==='person'));
 const error=n.find(x=>x.type==='ErrorState');assert.equal(error.props.message,'Offline');error.props.onRetry();assert.equal(f.query.retries,1);
 assert.equal(n.some(x=>x.type==='EmptyState'),false);
 f.query.data=undefined;assert.equal(f.render().some(x=>x.props.row),false);
});
test('team role selector waits for successful lookup and offers retry on failure',()=>{
 const f=fixture();const picker=()=>f.render().find(x=>x.type==='OptionPicker'&&x.props.label==='Role');
 f.roles.isPending=true;assert.equal(picker().props.disabled,true);
 f.roles.isPending=false;f.roles.error=Error('Roles unavailable');assert.equal(picker().props.disabled,true);
 f.render().find(x=>x.type==='ErrorState').props.onRetry();assert.equal(f.roles.retried,true);
 f.roles.error=null;assert.equal(picker().props.disabled,false);
});
for(const kind of ['worker','staff']) {
 test(`${kind} cached detail reports refresh failure and preserves editor`,()=>{
  const f=fixture(true);f.query.error=Error('Offline');const n=f.render(kind);
  assert.ok(n.some(x=>x.props.person===f.query.data));assert.ok(n.some(x=>x.type==='ErrorState'));
 });
 for(const status of [401,403,404]) test(`${kind} cached detail hidden after ${status}`,()=>{
  const f=fixture(true);f.query.error=Object.assign(Error('Denied'),{isAxiosError:true,response:{status}});
  const n=f.render(kind);assert.equal(n.some(x=>x.props.person),false);assert.ok(n.some(x=>x.type==='ErrorState'));
  f.query.error=null;assert.ok(f.render(kind).some(x=>x.props.person));
 });
}

test('equivalent worker refresh preserves the editor while a changed record gets a fresh draft', () => {
 const f = fixture(true);
 const editorKey = () => f.render().find(node => node.props.person === f.query.data).key;
 const original = editorKey();
 assert.ok(original);
 f.query.dataUpdatedAt = 2;
 f.query.data = {...f.query.data, avatar_url: 'renewed-photo-url'};
 assert.equal(editorKey(), original);
 f.query.data = {...f.query.data, profession: 'Updated profession'};
 assert.notEqual(editorKey(), original);
});
