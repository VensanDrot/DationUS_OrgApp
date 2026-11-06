import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const jsx=(type,props)=>({type,props});
const nodes=n=>Array.isArray(n)?n.flatMap(nodes):n?.props?[n,...nodes(n.props.children)]:[];
function fixture(reduced=false,fontScale=1){
 let cursor=0,effects=[];const state=[],animations=[];
 class Value{constructor(value){this.value=value;}stopAnimation(){}setValue(value){this.value=value;}}
 const react={useState:init=>{const i=cursor++;if(!(i in state))state[i]=typeof init==='function'?init():init;return[state[i],v=>state[i]=typeof v==='function'?v(state[i]):v];},useRef:init=>state[cursor++]??={current:init},useEffect:fn=>effects.push(fn)};
 const exports={},deps={react,'react/jsx-runtime':{jsx,jsxs:jsx},'react-native':{useWindowDimensions:()=>({fontScale}),View:'View',Pressable:'Pressable',Platform:{OS:'ios'},Animated:{Value,View:'Highlight',spring:(value,config)=>({start(){animations.push(config);value.setValue(config.toValue);}})}},'../design/theme':{useTheme:()=>({colors:{}}),fonts:{}},'../design/motion':{useReducedMotion:()=>reduced},'./ui':{Label:'Label'}};
 vm.runInNewContext(ts.transpileModule(readFileSync('src/components/SegmentedControl.tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,require:k=>deps[k]});
 const props={value:'month',label:'Range',onChange:v=>props.value=v,options:[{value:'week',label:'Week'},{value:'month',label:'Month'},{value:'lifetime',label:'Lifetime'},{value:'custom',label:'Custom'}]};
 return {props,animations,render(){cursor=0;effects=[];const result=nodes(exports.SegmentedControl(props));effects.forEach(fn=>fn());return result;}};
}
test('range highlight uses the selected button bounds rather than dividing the container',()=>{
 const f=fixture();let n=f.render();const buttons=n.filter(n=>n.type==='Pressable');
 buttons[1].props.onLayout({nativeEvent:{layout:{x:68.5,width:82.25}}});n=f.render();let h=n.find(n=>n.type==='Highlight');assert.equal(h.props.style.width,82.25);assert.equal(h.props.style.transform[0].translateX.value,68.5);
 // New font/viewport geometry must update both bounds without a stale offset.
 buttons[1].props.onLayout({nativeEvent:{layout:{x:94,width:94}}});n=f.render();h=n.find(n=>n.type==='Highlight');assert.equal(h.props.style.width,94);assert.equal(h.props.style.transform[0].translateX.value,94);
 buttons[3].props.onLayout({nativeEvent:{layout:{x:282,width:94}}});buttons[3].props.onPress();n=f.render();assert.equal(f.props.value,'custom');assert.equal(f.animations.at(-1).toValue,282);assert.equal(n.filter(n=>n.type==='Pressable')[3].props.accessibilityState.selected,true);
});
test('reduced motion keeps the same alignment without running a spring',()=>{
 const f=fixture(true);let n=f.render();const buttons=n.filter(n=>n.type==='Pressable');buttons[1].props.onLayout({nativeEvent:{layout:{x:70,width:70}}});f.render();buttons[2].props.onLayout({nativeEvent:{layout:{x:140,width:70}}});buttons[2].props.onPress();n=f.render();assert.equal(n.find(n=>n.type==='Highlight').props.style.transform[0].translateX.value,140);assert.equal(f.animations.length,0);
});

test('large text stacks options and preserves selection without a horizontal highlight',()=>{
 const f=fixture(false,3);let n=f.render();let buttons=n.filter(n=>n.type==='Pressable');
 assert.equal(buttons[1].props.accessibilityState.selected,true);
 assert.equal(buttons[1].props.style.flexBasis,'auto');
 buttons[2].props.onPress();n=f.render();
 assert.equal(n.filter(n=>n.type==='Pressable')[2].props.accessibilityState.selected,true);
 assert.equal(n.some(n=>n.type==='Highlight'),false);
 assert.equal(f.animations.length,0);
});
