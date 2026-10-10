import { useState } from "react";
import { View } from "react-native";
import { CalendarCheck2, CreditCard, Save } from "lucide-react-native";
import { useTheme } from "../../design/theme";
import { useT } from "../../lib/i18n";
import { permits, useOrganization } from "../../lib/organizations";
import { useSession } from "../../lib/session";
import { LocalValidationError } from "../../lib/validationError";
import { useWorkspaceAction } from "../../hooks/useWorkspaceAction";
import { useUnsavedChanges } from "../../hooks/useUnsavedChanges";
import { requestLeave } from "../../lib/unsavedChanges";
import { refreshTeamAccess } from "../../lib/team/refreshAccess";
import type { Worker } from "../../types/team.types";
import { Button, Card, Label, Muted } from "../ui";
import { ToggleField } from "../ToggleField";
import { ActionFeedback } from "../ActionFeedback";
import { Sheet } from "../Sheet";
import { SheetPresence } from "../SheetPresence";
type Permission = Worker["permissions"][number];
export const workerAccessGroups: {title:string;description:string;icon:typeof CalendarCheck2;items:{permission:Permission;title:string;description:string;required?:string}[]}[] = [
 {title:"Appointment actions",description:"These actions apply only to appointments assigned to this worker.",icon:CalendarCheck2,items:[
  {permission:"CREATE_OWN_BOOKING",title:"Create own bookings",description:"Add walk-ins and phone bookings for this worker at assigned branches. Enabled by default.",required:"CREATE_BOOKING"},
  {permission:"START_OWN_APPOINTMENT",title:"Start appointments",description:"Move an assigned appointment into In progress."},
  {permission:"COMPLETE_OWN_APPOINTMENT",title:"Complete appointments",description:"Finish an assigned appointment, including one they forgot to start."},
  {permission:"MARK_OWN_NO_SHOW",title:"Mark no-show",description:"Record a no-show after reviewing the deposit and fee outcome."},
  {permission:"WAIVE_OWN_NO_SHOW_FEE",title:"Waive no-show fees",description:"Allow this worker to override the policy fee with a required reason.",required:"MANAGE_BILLING"},
 ]},
 {title:"Payment actions",description:"Payment access is off by default and should be granted only to trusted workers.",icon:CreditCard,items:[
  {permission:"RECORD_OWN_PAYMENT",title:"Record manual payments",description:"Record cash or externally processed payments for assigned appointments.",required:"RECORD_PAYMENT"},
  {permission:"SEND_OWN_PAYMENT_LINK",title:"Send payment links",description:"Create a secure customer checkout link for an assigned appointment.",required:"RECORD_PAYMENT"},
  {permission:"CHARGE_OWN_SAVED_CARD",title:"Charge authorized cards",description:"Allow an explicitly confirmed no-show fee to use a customer card with valid consent.",required:"MANAGE_BILLING"},
 ]},
];
const ordered=(permissions:readonly string[])=>[...permissions].sort().join(",");
export function WorkerPermissions({worker}:{worker:Worker}) {
 const t=useT(),{colors}=useTheme(),action=useWorkspaceAction(["UPDATE_WORKER"],true);
 const [values,setValues]=useState(worker.permissions),[baseline,setBaseline]=useState(worker.permissions),[review,setReview]=useState(false),[saved,setSaved]=useState(false);
 const dirty=ordered(values)!==ordered(baseline),locked=action.busy||action.uncertain;
 useUnsavedChanges(dirty?JSON.stringify(values):null,action.busy);
 const save=()=>void action.run(async()=>{
  const url=`/orgs/${action.org.id}/workers/${worker.id}`;
  const latest=(await action.api.get<Worker>(url)).data;
  const state=useOrganization.getState(),org=state.organization;
  if(useSession.getState().user?.id!==action.user.id||state.mode!=="management"||org?.id!==action.org.id||!permits(org,["UPDATE_WORKER"],true))throw new LocalValidationError(t("Your access changed. Refresh and try again."));
  if(ordered(latest.permissions)!==ordered(baseline))throw new LocalValidationError(t("This record changed. Refresh and try again."));
  for(const item of workerAccessGroups.flatMap(g=>g.items)) {
   if(!values.includes(item.permission)||!item.required)continue;
   if(item.permission==="CREATE_OWN_BOOKING"&&latest.permissions.includes(item.permission))continue;
   if(!permits(org,[item.required],true))throw new LocalValidationError(t("Your access changed. Refresh and try again."));
  }
  await action.api.put(url+"/permissions",{permissions:values});
  return true;
 }).then(async result=>{if(result){setBaseline(values);setReview(false);setSaved(true);try{await refreshTeamAccess();}catch{/* Access is checked again on workspace refresh. */}}});
 return <View style={{gap:20}}>
  <View style={{gap:12}}><View style={{gap:4}}><Label accessibilityRole="header" style={{fontSize:18,fontWeight:"700"}}>{t("Worker access")}</Label><Muted>{t("Controls what this person can do from My work. Management permissions are configured separately.")}</Muted></View>
   {action.allowed?<View style={{flexDirection:"row",flexWrap:"wrap",gap:8}}><Button label={t("Save access")} leading={<Save size={16} color={colors.surface}/>} disabled={!dirty||locked} loading={action.busy} onPress={()=>setReview(true)}/><Button label={t("Discard changes")} variant="secondary" disabled={!dirty||locked} onPress={()=>requestLeave(()=>{setValues(baseline);setSaved(false);})}/></View>:null}
  </View>
  {saved?<Label accessibilityRole="alert">{t("Worker access saved")}</Label>:null}
  <ActionFeedback action={action}/>
  {workerAccessGroups.map(({title,description,icon:Icon,items})=><Card key={title} title={t(title)} description={t(description)}>{items.map((item,i)=>{
   const enabled=values.includes(item.permission);
   // Keeping an existing booking permission does not grant it anew. Revocation stays available.
   const grantBlocked=!!item.required&&!enabled&&!permits(action.org,[item.required],true)&&!(item.permission==="CREATE_OWN_BOOKING"&&baseline.includes(item.permission));
   return <View key={item.permission} style={{paddingTop:i?16:0,borderTopWidth:i?1:0,borderColor:colors.border}}><ToggleField label={t(item.title)} description={t(item.description)} value={enabled} disabled={!action.allowed||locked||grantBlocked} leading={<View style={{padding:8,borderRadius:8,backgroundColor:colors["surface-muted"]}}><Icon size={16} color={colors["text-muted"]}/></View>} onChange={next=>{setSaved(false);setValues(current=>next?[...new Set([...current,item.permission])]:current.filter(v=>v!==item.permission));}}/></View>;
  })}</Card>)}
  <SheetPresence>{review?<Sheet title={t("Worker access")} busy={action.busy} onClose={()=>setReview(false)}><Muted>{t("These permissions apply only to the worker’s own appointments.")}</Muted>{workerAccessGroups.flatMap(g=>g.items).filter(item=>values.includes(item.permission)).map(item=><Label key={item.permission}>{t(item.title)}</Label>)}{!values.length?<Muted>{t("No permissions selected")}</Muted>:null}<ActionFeedback action={action}/><Button label={t("Confirm and save")} disabled={locked||!dirty} loading={action.busy} onPress={save}/></Sheet>:null}</SheetPresence>
 </View>;
}
