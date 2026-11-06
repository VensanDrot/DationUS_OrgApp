import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

function fixture(reduced = false) {
 const cells=[], effects=[], animations=[];
 let cursor=0,dirty=false;
 const hooks={
  useState(initial){const i=cursor++;if(!(i in cells))cells[i]=typeof initial==='function'?initial():initial;
   return [cells[i],value=>{if(cells[i]!==value){cells[i]=value;dirty=true;}}];},
  useEffect(fn,deps){const i=cursor++,old=cells[i];if(!old||deps.some((d,j)=>d!==old.deps[j])){effects.push(()=>{old?.cleanup?.();cells[i]={deps,cleanup:fn()};});}}
 };
 const jsx=(type,props)=>({type,props});
 const exports={};
 vm.runInNewContext(ts.transpileModule(readFileSync(new URL('../src/components/CollapsibleContent.tsx',import.meta.url),'utf8'),{
  compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}
 }).outputText,{exports,require:key=>({
  react:hooks,'react/jsx-runtime':{jsx,jsxs:jsx},
  '../design/motion':{useReducedMotion:()=>reduced,motion:{page:150}},
  'react-native':{View:'View',Easing:{out:x=>x,cubic:'cubic'},Animated:{View:'AnimatedView',
   Value:class {interpolate(){return 'height';}},
   timing(value,config){const animation={config,start(cb){this.callback=cb;},stop(){this.callback?.({finished:false});}};animations.push(animation);return animation;}
  }}
 }[key])});
 return {
  animations,
  render(open,lazy=true){let result,attempts=0;do{dirty=false;cursor=0;result=exports.CollapsibleContent({open,lazy,children:'editor'});while(effects.length)effects.shift()();assert.ok(++attempts<10);}while(dirty);return result;}
 };
}
test('lazy editors stay mounted for exit then discard their form state',()=>{
 const f=fixture();assert.equal(f.render(false),null);
 assert.ok(f.render(true));assert.ok(f.render(false));
 f.animations.at(-1).callback({finished:true});
 assert.equal(f.render(false),null);
 assert.ok(f.render(true));
});
test('interrupted close cannot unmount a reopened editor',()=>{
 const f=fixture();f.render(true);f.render(false);const close=f.animations.at(-1);
 f.render(true);close.callback({finished:true});
 assert.ok(f.render(true));
});
test('non-lazy panels preserve their children after closing',()=>{
 const f=fixture();f.render(true,false);f.render(false,false);
 f.animations.at(-1).callback({finished:true});assert.ok(f.render(false,false));
});
test('reduced motion also cleans up a closed editor',()=>{
 const f=fixture(true);f.render(true);f.render(false);
 assert.equal(f.animations.at(-1).config.duration,0);
 f.animations.at(-1).callback({finished:true});assert.equal(f.render(false),null);
});
