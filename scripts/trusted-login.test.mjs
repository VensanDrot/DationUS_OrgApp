import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import ts from "typescript";
import {readFileSync} from "node:fs";
const KIND="native", SOURCE="src/app/login.tsx";
const jsx=(type,props)=>({type,props});
const nodes=v=>Array.isArray(v)?v.flatMap(nodes):v&&typeof v==="object"&&v.props?[v,...nodes(v.props.children)]:[];
const isTrust=n=>n.props.label?.startsWith?.("Trust this device")||n.props.accessibilityRole==="checkbox"&&nodes(n).some(c=>typeof c.props.children==="string"&&c.props.children.startsWith("Trust this device"))||n.type==="input"&&n.props.type==="checkbox"&&!n.props.name;
function fixture(){
 const state=[],refs=[],cleanups=[],writes=[],calls=[],events=[];let si=0,ri=0,initialized=false,pending=false,callbacks,resolve,reject;
 const response=()=>new Promise((yes,no)=>{resolve=yes;reject=no;});
 const formValues={email:"first@example.test",password:"secret",login_code:"123456"};
 const react={useState:v=>{const i=si++;if(!(i in state))state[i]=typeof v==="function"?v():v;return[state[i],x=>{state[i]=typeof x==="function"?x(state[i]):x;writes.push(i);}];},useRef:v=>refs[ri++]??(refs[ri-1]={current:v}),useEffect:fn=>{if(!initialized){const cleanup=fn();if(cleanup)cleanups.push(cleanup);}}};
 class ApiError extends Error {constructor(status,message,code,challenge,available){super(message);Object.assign(this,{status,code,challenge,trustDeviceAvailable:available});}}
 const session=Object.assign(selector=>selector({user:null,biometrics:false}),{getState:()=>({user:null,biometrics:false})});
 const deps={react,"react/jsx-runtime":{jsx,jsxs:jsx,Fragment:"Fragment"},
  "react-router-dom":{useNavigate:()=>v=>events.push(v),useSearchParams:()=>[new URLSearchParams()],useLocation:()=>({search:""}),Link:"Link"},
  "expo-router":{useLocalSearchParams:()=>({}),Redirect:"Redirect",router:{push:v=>events.push(v)}},
  "@tanstack/react-query":{useQueryClient:()=>({removeQueries:()=>events.push("clear")})},
  "@/store/user":{useUserStore:selector=>selector({setUser:v=>events.push(v)})},"@/store/org":{useOrgStore:selector=>selector({clearOrgs:()=>{}})},
  "@/hooks/mutations/auth/useLogin":{useLogin:opts=>{callbacks=opts;return{isPending:pending,mutate:body=>{calls.push(body);pending=true;}};}},
  "@/lib/authTokens":{setAuthTokens:()=>events.push("token")},"@/lib/apiError":{getFieldErrors:()=>({}),getServerError:e=>e.message},
  "@/utils/pendingInvite":{setPendingAuthRedirect:()=>{},consumePendingInviteRedirect:()=>null},
  "@/components/ui/Toast":{useToast:()=>({showToast:v=>events.push(v)})},
  "./accountApi":{AccountApiError:ApiError,accountRequest:async(path,body)=>{calls.push(body);return response();}},
  "./legal":{useLegalAcceptance:()=>({checked:false,setChecked:()=>{},acceptance:{},refresh:()=>{}}),isLegalVersionOutdated:()=>false},
  "../lib/session":{useSession:session,signIn:async body=>{calls.push(body);return response();},errorText:e=>e.message,supportsBiometrics:()=>false},
  "../lib/pendingInvite":{usePendingInvite:selector=>selector({token:null})},
  "../hooks/useAutomaticBiometricSignIn":{useAutomaticBiometricSignIn:()=>{}},
  "../design/theme":{useTheme:()=>({colors:{brand:"purple",surface:"white","border-strong":"gray"}}),fonts:{}},
  "axios":{isAxiosError:e=>e.isAxiosError},
 };
 const i18n={useI18n:()=>({t:x=>x}),useT:()=>x=>x,LocalizedText:"LocalizedText",LocalizedElement:"LocalizedElement"};
 const exports={};
 vm.runInNewContext(ts.transpileModule(readFileSync(SOURCE,"utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022}}).outputText,{exports,require:key=>deps[key]??(key.endsWith("i18n")?i18n:new Proxy({},{get:(_,name)=>String(name)})),URLSearchParams,sessionStorage:{getItem:()=>null},FormData:class{constructor(){return Object.entries(formValues);}},console});
 function render(){si=0;ri=0;const tree=KIND==="customer"?exports.CustomerAuth({register:false,invite:false,navigate:()=>{},completed:async()=>events.push("completed")}):exports.default();initialized=true;return nodes(tree);}
 const trust=()=>render().find(isTrust);
 function fill(){const ns=render();if(KIND==="native"){ns.find(n=>n.type==="Field"&&n.props.label==="Email address").props.onChangeText(formValues.email);ns.find(n=>n.type==="Field"&&n.props.label==="Password").props.onChangeText(formValues.password);}else if(KIND==="org"){for(const name of ["email","password"])ns.find(n=>n.props.name===name).props.onChange({target:{name,type:"text",value:formValues[name]}});}}
 function submit(){const ns=render();return KIND==="native"?ns.find(n=>["Sign in","Verify & continue"].includes(n.props.label)).props.onPress():ns.find(n=>n.type==="form").props.onSubmit({preventDefault(){},currentTarget:{}});}
 async function challenge(available=true){fill();const work=submit();await failure(available);await work;}
 async function failure(available=true){const challenge="c".repeat(43);if(KIND==="org"){pending=false;callbacks.onError({response:{status:428,data:{code:"LOGIN_VERIFICATION_REQUIRED",challenge,trust_device_available:available}}});}else reject(KIND==="native"?{isAxiosError:true,response:{status:428,data:{code:"LOGIN_VERIFICATION_REQUIRED",challenge,trust_device_available:available}}}:new ApiError(428,"code","LOGIN_VERIFICATION_REQUIRED",challenge,available));await Promise.resolve();}
 function toggle(){const n=trust();if(KIND==="native")n.props.onPress();else if(KIND==="customer")n.props.onChange(true);else n.props.onChange({target:{checked:true}});}
 function restart(){const ns=render();if(KIND==="native")ns.find(n=>n.props.label==="Use another email").props.onPress();else ns.find(n=>["button","Button"].includes(n.type)&&nodes(n).some(c=>c.props.text==="Use another email")).props.onClick();}
 return{render,trust,fill,submit,challenge,failure,toggle,restart,calls,events,writes,unmount:()=>cleanups.forEach(f=>f()),resolve:v=>resolve(v)};
}
test("trust checkbox is hidden unless the server offers it",async()=>{const f=fixture();assert.equal(f.trust(),undefined);await f.challenge(false);assert.equal(f.trust(),undefined);});
test("trust starts unchecked, toggles, and resets after Start again",async()=>{const f=fixture();await f.challenge();const checked=()=>KIND==="native"?f.trust().props.accessibilityState.checked:f.trust().props.checked;assert.equal(checked(),false);f.toggle();assert.equal(checked(),true);f.restart();assert.equal(f.trust(),undefined);/* Keep the existing credentials: editing them would independently reset consent. */const retry=f.submit();await f.failure();await retry;assert.equal(checked(),false);});
test("unavailable trust is never submitted",async()=>{const f=fixture();await f.challenge(false);const work=f.submit();assert.equal(f.calls.at(-1).trust_device,false);await f.failure(false);await work;});

test("unchecked native trust box has no checkmark; selected box has one",async()=>{const f=fixture();await f.challenge();assert.equal(nodes(f.trust()).filter(n=>n.type==="Check").length,0);f.toggle();assert.equal(nodes(f.trust()).filter(n=>n.type==="Check").length,1);f.toggle();assert.equal(nodes(f.trust()).filter(n=>n.type==="Check").length,0);});

// A later challenge can withdraw the offer while the prior consent is still in state.
// Exercise that transition instead of leaving consent false throughout the test.
test("withdrawn trust offer never submits previously selected consent",async()=>{
 const f=fixture();await f.challenge();f.toggle();
 const selected=f.submit();assert.equal(f.calls.at(-1).trust_device,true);
 await f.failure(false);await selected;
 assert.equal(f.trust(),undefined);
 const retry=f.submit();assert.equal(f.calls.at(-1).trust_device,false);
 await f.failure(false);await retry;
});

test("verification is a separate step and restart restores credentials",async()=>{
 const f=fixture();await f.challenge();const ns=f.render();
 if(KIND==="native") {assert.equal(ns.some(n=>n.type==="Field"&&n.props.label==="Password"),false);assert.ok(ns.some(n=>n.type==="OtpInput"));}
 else if(KIND==="org") {assert.equal(ns.some(n=>n.props.name==="password"),false);assert.ok(ns.some(n=>n.type==="OtpInput"));}
 else {assert.ok(ns.some(n=>n.props.hidden===true&&nodes(n).some(c=>c.props.name==="password")));assert.ok(ns.some(n=>n.type==="OtpInput"&&n.props.name==="login_code"));}
 f.restart();const restored=f.render();
 assert.ok(restored.some(n=>KIND==="native"?n.type==="Field"&&n.props.label==="Password":n.props.name==="password"));
 if(KIND==="customer")assert.equal(restored.some(n=>n.props.hidden===true),false);
});


test("unmounted native login ignores a late challenge response", async () => {
 const f=fixture();f.fill();const work=f.submit();f.unmount();const before=f.writes.length;
 await f.failure();await work;
 assert.equal(f.writes.length,before);assert.deepEqual(f.events,[]);
});
test("unmounted native login ignores a late successful response", async () => {
 const f=fixture();await f.challenge();f.toggle();const work=f.submit();f.unmount();const before=f.writes.length;
 f.resolve({trustSaved:false});await work;
 assert.equal(f.writes.length,before);assert.deepEqual(f.events,[]);
});
