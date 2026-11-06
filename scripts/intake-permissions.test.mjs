import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
function load(source, deps = {}) {
 const exports = {};
 vm.runInNewContext(ts.transpileModule(source, {compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText, {exports,require:key=>{assert.ok(key in deps,key);return deps[key];}});
 return exports;
}
const source=readFileSync('src/lib/organizations.ts','utf8');
const ast=ts.createSourceFile('organizations.ts',source,ts.ScriptTarget.Latest,true);
const permitsSource=ast.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name?.text==='permits').getText(ast);
const {permits}=load(permitsSource);
function render(org) {
 const jsx=(type,props)=>({type,props});
 const deps={
  'react/jsx-runtime':{jsx,jsxs:jsx},react:{Fragment:'Fragment'},
  'expo-router':{Redirect:'Redirect',router:{}},
  '../lib/session':{useSession:select=>select({user:{id:'user'}})},
  '../lib/organizations':{permits,useOrganization:select=>select({organization:org,mode:'management'})},
  '../lib/i18n':{useT:()=>text=>`translated:${text}`},
  './ui':{Screen:'Screen',Title:'Title',Muted:'Muted',Button:'Button'},
 };
 return load(readFileSync('src/components/OrganizationGate.tsx','utf8'),deps).OrganizationGate({permissions:['MANAGE_INTAKE'],organizationWide:true,children:'PRIVATE FORM'});
}
const manager={id:'org',role:{name:'STAFF'},effective_permissions:['MANAGE_INTAKE'],branch_scope:null};
test('intake scope gate allows an organization-wide intake manager',()=>assert.equal(render(manager).props.children,'PRIVATE FORM'));
test('intake scope gate hides content without intake permission',()=>{
 const result=render({...manager,effective_permissions:[]});
 assert.equal(result.props.children[0].props.children,'translated:Access denied');
 assert.ok(!JSON.stringify(result).includes('PRIVATE FORM'));
});
for(const role of ['STAFF','ORG_OWNER']) test(`branch-scoped ${role} cannot access shared intake settings`,()=>{
 const result=render({...manager,role:{name:role},branch_scope:['branch']});
 assert.equal(result.props.children[0].props.children,'translated:Organization-wide access required');
 assert.ok(!JSON.stringify(result).includes('PRIVATE FORM'));
});
