import { useTheme } from "../design/theme";
import { useState } from "react";
import { View } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { Sheet } from "./Sheet";
import { Field } from "./Field";
import { Card, Label, Muted, Button } from "./ui";
import { Tabs, ErrorState } from "./PageElements";
import { TabPanel } from "./TabPanel";
import { CheckField, OptionPicker } from "./WorkflowControls";
import { TranslationStatusNotice } from "./TranslationStatusNotice";
import { OrganizationTranslations, type TranslationDraftState } from "./OrganizationTranslations";
import { ActionFeedback } from "./ActionFeedback";
import { useWorkspaceAction } from "../hooks/useWorkspaceAction";
import { useUnsavedChanges } from "../hooks/useUnsavedChanges";
import { api, errorText } from "../lib/session";
import { permits } from "../lib/organizations";
import { useT } from "../lib/i18n";
import { addonEditorPayload, type AddonDraft } from "../lib/addonEditor";
import type { ServiceAddon, ServiceDetail } from "../types/service.types";

export function ServiceAddonEditor({service,addon,onClose,loadError,retry}:{service:ServiceDetail;addon?:ServiceAddon;onClose:()=>void;loadError?:string;retry?:()=>void}) {
 const t=useT(),{colors}=useTheme(),action=useWorkspaceAction(["UPDATE_SERVICE"],true);
 const [initial]=useState<AddonDraft>(()=>({name:addon?.name??"",description:addon?.description??"",duration:String(addon?.duration_minutes??0),price:((addon?.price_cents??0)/100).toFixed(2),tax:addon?.stripe_tax_code??null,reason:""}));
 const [draft,setDraft]=useState(initial),[confirmed,setConfirmed]=useState(false),[tab,setTab]=useState("details"),[closeRequest,setCloseRequest]=useState<(()=>void)|null>(null);
 const [translationDraft,setTranslationDraft]=useState<TranslationDraftState>({dirty:false,busy:false});
 const busy=action.busy||translationDraft.busy;
 const canTranslate=!!addon&&permits(action.org,["MANAGE_ORG_SETTINGS"],true);
 const activeTab=canTranslate?tab:"details";
 const locked=!!loadError||action.busy||action.uncertain,dirty=JSON.stringify(initial)!==JSON.stringify(draft);
 useUnsavedChanges(dirty?JSON.stringify(draft):null,action.busy);
 const change=<K extends keyof AddonDraft>(key:K,value:AddonDraft[K])=>{setDraft(d=>({...d,[key]:value}));setConfirmed(false);};
 let valid=true;try{addonEditorPayload(draft,addon?.currency??service.base_currency);}catch{valid=false;}
 const requestClose=(dismiss:()=>void)=>{if(busy)return;if(dirty||translationDraft.dirty)setCloseRequest(()=>()=>dismiss());else dismiss();};
 return <Sheet title={t(addon?"Edit add-on":"Create add-on")} busy={busy} onClose={onClose} beforeClose={requestClose}>{dismiss=><>
  {loadError?<ErrorState message={loadError} onRetry={() => retry?.()}/>:null}
  <Muted>{t("These defaults apply everywhere unless Availability contains a more specific setting.")}</Muted>
  {closeRequest?<Card><Label accessibilityRole="alert">{t("Discard changes?")}</Label><Muted>{t("You have unsaved changes. Discard them and leave?")}</Muted><Button label={t("Keep editing")} onPress={()=>setCloseRequest(null)} /><Button variant="danger" label={t("Discard changes")} disabled={busy} onPress={closeRequest}/></Card>:null}
  {canTranslate?<Tabs value={activeTab} onChange={next=>{if(busy)return;if(translationDraft.dirty)setCloseRequest(()=>()=>{setTab(next);setCloseRequest(null);});else setTab(next);}} items={[{value:"details",label:t("Details")},{value:"translations",label:t("Translations")}]} />:null}
  <TabPanel value={activeTab}>
   {activeTab==="translations"&&addon?<OrganizationTranslations readOnly={!!loadError} orgId={action.org.id} entityType="SERVICE_ADDON" entityId={addon.id} onDraftState={setTranslationDraft}/>:<View style={{gap:16}}>
    <Muted>{t("Names and descriptions are automatically queued for AI translation after saving. Review them under Translations.")}</Muted>
    {addon?<TranslationStatusNotice orgId={action.org.id} entityType="SERVICE_ADDON" entityId={addon.id} monitorStatus={canTranslate} sourceChanged={draft.name!==initial.name||draft.description!==initial.description}/>:null}
    <Field required label={t("Name")} value={draft.name} onChangeText={v=>change("name",v)} maxLength={255} editable={!locked}/>
    <Field label={t("Description")} value={draft.description} onChangeText={v=>change("description",v)} maxLength={1000} multiline style={{minHeight:80,textAlignVertical:"top"}} editable={!locked}/>
    <View style={{flexDirection:"row",gap:12}}><View style={{flex:1}}><Field label={t("Additional time")} value={draft.duration} keyboardType="number-pad" onChangeText={v=>change("duration",v)} editable={!locked}/></View><View style={{flex:1}}><Field label={`${t("Additional price")} (${addon?.currency??service.base_currency})`} value={draft.price} keyboardType="decimal-pad" onChangeText={v=>change("price",v)} editable={!locked}/></View></View>
    <OptionPicker label={t("Tax category")} value={draft.tax===null?"inherit":"custom"} onChange={v=>change("tax",v==="inherit"?null:service.stripe_tax_code||"txcd_20030000")} options={[{value:"inherit",label:t("Same as service")},{value:"custom",label:t("Different tax category")}]} disabled={locked}/>
    {draft.tax!==null?<AddonTaxCategory value={draft.tax} onChange={v=>change("tax",v)} disabled={locked} orgId={action.org.id} actorId={action.user.id}/>:null}
    <Muted>{t("Tax categories are saved with each booking. Changes apply to new bookings and newly added extras.")}</Muted>
    <View style={{gap:12,borderTopWidth:1,borderColor:colors.border,paddingTop:16}}>
    <Field required placeholder={t("Record why this change is being made.")} style={{minHeight:72,textAlignVertical:"top"}} label={t(addon?"Reason for changing this add-on":"Reason for creating this add-on")} value={draft.reason} onChangeText={v=>change("reason",v)} maxLength={500} multiline editable={!locked}/>
    <CheckField label={t("I confirm these terms will be used for new bookings.")} value={confirmed} onChange={setConfirmed} disabled={locked}/>
    </View>
    <ActionFeedback action={action}/>
    <View style={{flexDirection:"row",flexWrap:"wrap",justifyContent:"flex-end",gap:8}}><Button variant="outline" label={t("Cancel")} disabled={busy} onPress={()=>requestClose(dismiss)}/>
    <Button label={t("Save add-on")} disabled={locked||!confirmed||!valid} loading={action.busy} onPress={()=>!locked&&void action.run(async()=>{
      const payload=addonEditorPayload(draft,addon?.currency??service.base_currency);
      const base=`/orgs/${action.org.id}/services/${service.id}/addons`;
      await (addon?api.patch(`${base}/${addon.id}`,payload):api.post(base,payload));return true;
    }).then(ok=>{if(ok)onClose();})}/></View>
   </View>}
  </TabPanel>
 </>}
 </Sheet>;
}
/** Inline results keep tax selection in the active iOS modal instead of opening a second modal. */
function AddonTaxCategory({value,onChange,disabled,orgId,actorId}:{value:string;onChange:(v:string)=>void;disabled:boolean;orgId:string;actorId:string}){
 const t=useT(),[open,setOpen]=useState(false),[search,setSearch]=useState(""),[limit,setLimit]=useState(20);
 const q=useQuery({queryKey:["org",orgId,actorId,"stripe-tax-codes"],queryFn:async({signal})=>(await api.get<{items:{id:string;name:string;description:string}[]}>(`/orgs/${orgId}/stripe/tax-codes`,{signal})).data.items});
 const rows=(q.data??[]).filter(r=>(r.name+" "+r.description).toLowerCase().includes(search.toLowerCase()));
 return <View style={{gap:10}}>
  <Button variant="outline" label={q.data?.find(r=>r.id===value)?.name??t("Choose a tax category.")} loading={q.isPending} disabled={disabled||q.isPending||!q.data} onPress={()=>setOpen(v=>!v)}/>
  {q.error?<ErrorState message={errorText(q.error,t("Unable to load. Try again."))} onRetry={()=>void q.refetch()}/>:null}
  {open?<><Field label={t("Search tax categories")} value={search} onChangeText={v=>{setSearch(v);setLimit(20);}} editable={!disabled}/>{rows.slice(0,limit).map(r=><Button key={r.id} variant={r.id===value?"secondary":"ghost"} label={r.name} disabled={disabled} onPress={()=>{onChange(r.id);setOpen(false);}}/>)}{!rows.length?<Muted>{t("No results")}</Muted>:null}{rows.length>limit?<Button variant="ghost" label={t("Load more")} onPress={()=>setLimit(v=>v+20)}/>:null}<Button variant="ghost" label={t("Close")} onPress={()=>setOpen(false)}/></>:null}
 </View>;
}
