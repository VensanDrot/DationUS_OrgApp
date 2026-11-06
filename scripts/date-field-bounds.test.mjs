import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import * as dates from "date-fns";
const exports={};
let fontScale = 1;
const jsx=(type,props)=>({type,props});
const deps={"react":{useState:()=>[true,()=>{}]},"react/jsx-runtime":{jsx,jsxs:jsx},"react-native":{View:"View",Pressable:"Pressable",Platform:{OS:"ios"},useWindowDimensions:()=>({fontScale})},"lucide-react-native":{CalendarDays:"Icon"},"@react-native-community/datetimepicker":{default:"Picker"},"date-fns":dates,"./SheetPresence":{SheetPresence:"Presence"},"./Sheet":{Sheet:"Sheet"},"./ui":{Label:"Label",Button:"Button"},"../lib/i18n":{useT:()=>s=>s},"../lib/preferences":{usePreferences:fn=>fn({locale:"en"})},"../design/theme":{useTheme:()=>({dark:false,colors:{}})}};
vm.runInNewContext(ts.transpileModule(readFileSync("src/components/DateField.tsx","utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,require:k=>{assert.ok(k in deps,k);return deps[k];}});
test("date bounds include the whole boundary day and reject days outside the range",()=>{
 const changes=[];
 const tree=exports.DateField({label:"To",value:"2026-10-10",minimumDate:new Date(2026,9,1),maximumDate:new Date(2026,9,10),onChange:v=>changes.push(v)});
 const presence=tree.props.children.at(-1);
 assert.equal(presence.type,"Presence");
 const sheet=presence.props.children;
 assert.equal(sheet.type,"Sheet");
 const picker=sheet.props.children(()=>{}).props.children[0].props.children;
 picker.props.onChange({type:"set"},new Date(2026,9,10,18,30));
 picker.props.onChange({type:"set"},new Date(2026,9,11));
 picker.props.onChange({type:"set"},new Date(2026,8,30));
 picker.props.onChange({type:"dismissed"},new Date(2026,9,5));
 assert.deepEqual(changes,["2026-10-10"]);
});

test("date trigger announces its displayed value and invalid dates do not masquerade as today",()=>{
 const dated=exports.DateField({label:"Date",value:"2026-10-14",onChange:()=>{}});
 assert.equal(dated.props.children[1].props.accessibilityValue.text,"Oct 14, 2026");
 const invalid=exports.DateField({label:"Date",value:"not-a-date",placeholder:"Choose date",onChange:()=>{}});
 assert.equal(invalid.props.children[1].props.accessibilityValue.text,"Choose date");
 const empty=exports.DateField({label:"Date",value:"",onChange:()=>{}});
 assert.equal(empty.props.children[1].props.accessibilityValue.text,"All dates");
});

 test("large text uses wheel selection without dropping date bounds",()=>{
  fontScale=3;
  try {
   const tree=exports.DateField({label:"To",value:"2026-10-10",minimumDate:new Date(2026,9,1),maximumDate:new Date(2026,9,10),onChange:()=>{}});
   const picker=tree.props.children.at(-1).props.children.props.children(()=>{}).props.children[0].props.children;
   assert.equal(picker.props.display,"spinner");
   assert.equal(picker.props.minimumDate.getDate(),1);
   assert.equal(picker.props.maximumDate.getDate(),10);
  } finally {fontScale=1;}
 });

 test("Done dismisses independently of the clipped native picker",()=>{
  const changes=[];
  const tree=exports.DateField({label:"Date",value:"2026-10-19",onChange:v=>changes.push(v)});
  const sheet=tree.props.children.at(-1).props.children;
  let dismissed=0;
  const content=sheet.props.children(()=>{dismissed++;});
  const [container,done]=content.props.children;
  assert.equal(container.props.style.overflow,"hidden");
  container.props.children.props.onChange({type:"set"},new Date(2026,9,20));
  done.props.onPress();
  assert.equal(dismissed,1);
  assert.deepEqual(changes,["2026-10-20"]);
 });
