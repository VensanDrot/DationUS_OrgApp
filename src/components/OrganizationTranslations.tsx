import { useSettingsRead } from "./SettingsReadContext";
import { usePaginatedQuery } from "../hooks/usePaginatedQuery";
import { ResponsiveFields } from "./ResponsiveFields";
import { Sheet } from "./Sheet";
import { LoadingState } from "./LoadingState";
import { useCallback, useEffect, useState } from "react";
import { Keyboard, View, useWindowDimensions } from "react-native";
import { Check, Languages, RefreshCw } from "lucide-react-native";
import { Card, Label, Muted, Button } from "./ui";
import { Field } from "./Field";
import { OptionPicker } from "./WorkflowControls";
import { EmptyState, ErrorState, Tabs } from "./PageElements";
import { Pagination } from "./ListControls";
import { useTheme } from "../design/theme";
import { useT } from "../lib/i18n";
import { errorText } from "../lib/session";
import { useUnsavedChanges } from "../hooks/useUnsavedChanges";
import { useWorkspaceAction } from "../hooks/useWorkspaceAction";
import { ActionFeedback } from "./ActionFeedback";
import { getContentTranslations, retryAllContentTranslations, retryContentTranslation, saveContentTranslation, type ContentTranslation } from "../lib/settings/contentTranslations";
import { translationEntityLabels, translationLocales, translationEntities, translationStatuses, translationLocaleLabel } from "../lib/translationPresentation";

export type TranslationDraftState = {dirty:boolean;busy:boolean};
export function OrganizationTranslations({orgId,entityType,entityId,onDraftState,sourceFields,readOnly:providedReadOnly=false}:{orgId:string;entityType?:string;entityId?:string;onDraftState?:(state:TranslationDraftState)=>void;sourceFields?:{label:string;value:string|null|undefined}[];readOnly?:boolean}) {
 const settingsRead=useSettingsRead();
 const readOnly=providedReadOnly||Boolean(settingsRead?.blocked);
 const t=useT(),{colors}=useTheme(),action=useWorkspaceAction(["MANAGE_ORG_SETTINGS"],true);
 const [pendingLanguage,setPendingLanguage]=useState<string|null>(null);
 useUnsavedChanges(pendingLanguage,action.busy);
 const [entity,setEntity]=useState(""),[locale,setLocale]=useState(""),[status,setStatus]=useState(""),[page,setPage]=useState(1),[queued,setQueued]=useState<number|null>(null);
 const [drafts,setDrafts]=useState<Record<string,TranslationDraftState>>({}),[pendingLeave,setPendingLeave]=useState<(()=>void)|null>(null);
 const reportDraft=useCallback((id:string,state:TranslationDraftState|null)=>setDrafts(previous=>{const next={...previous};if(state)next[id]=state;else delete next[id];return next;}),[]);
 const anyDirty=Object.values(drafts).some(d=>d.dirty),anyBusy=action.busy||Object.values(drafts).some(d=>d.busy);
 useEffect(()=>onDraftState?.({dirty:anyDirty,busy:anyBusy}),[onDraftState,anyDirty,anyBusy]);
 useEffect(()=>()=>onDraftState?.({dirty:false,busy:false}),[onDraftState]);
 const leave=(next:()=>void)=>{if(anyBusy)return;if(anyDirty)setPendingLeave(()=>next);else next();};
 const filters={entity_type:entityType||entity||undefined,entity_id:entityId,target_locale:locale||undefined,status:status||undefined};
 const hasFilters=!!(locale||status||(!entityType&&entity));
 const allowed=action.allowed&&action.org.id===orgId;
 const query=usePaginatedQuery({queryKey:["org",orgId,"translations",action.user.id,filters,page],queryFn:()=>getContentTranslations(orgId,{...filters,page}),enabled:allowed,refetchInterval:q=>q.state.data?.items.some(i=>i.status==="PENDING"||i.status==="STALE")?5000:false}, page, setPage, ["org", orgId, "translations", action.user.id, filters]);
 const missingSource=sourceFields?.filter(f=>!f.value?.trim())??[],hasSource=sourceFields?.some(f=>!!f.value?.trim())??false;
 const grouped=new Map<string,ContentTranslation[]>();
 for(const row of query.data?.items??[]){const key=[row.entity_type,row.entity_id,row.field].join(":");grouped.set(key,[...(grouped.get(key)??[]),row]);}
 const changeFilter=(set:(v:string)=>void,v:string)=>leave(()=>{set(v);setPage(1);setQueued(null);});
 if(!allowed)return null;
 return <View style={{gap:20}}>
  {pendingLeave?<Card><Label accessibilityRole="alert">{t("Discard changes?")}</Label><Button label={t("Keep editing")} onPress={()=>setPendingLeave(null)}/><Button variant="danger" label={t("Discard changes")} disabled={anyBusy} onPress={()=>{pendingLeave();setPendingLeave(null);}}/></Card>:null}
  <Card style={{padding:20,gap:20}}>
   <View style={{flexDirection:"row",gap:12}}><View style={{backgroundColor:colors["brand-subtle"],padding:10,borderRadius:12,alignSelf:"flex-start"}}><Languages size={20} color={colors.brand}/></View><View style={{flex:1,gap:4}}><Label style={{fontWeight:"600"}}>{t("AI content translations")}</Label><Muted>{t("New and changed business content is translated once, stored, and reused. Review anything here and replace it with your own wording at any time.")}</Muted></View></View>
   <Button variant="outline" label={t("Regenerate all")} leading={<RefreshCw size={16} color={colors.text}/>} style={{alignSelf:"flex-start"}} loading={action.busy} disabled={readOnly||anyBusy||anyDirty||action.uncertain||!!pendingLanguage||query.isPending||query.isError||status==="MANUAL"} onPress={()=>!readOnly&&void action.run(()=>{settingsRead?.assertCurrent();return retryAllContentTranslations(orgId,filters);}).then(result=>{if(result)setQueued(result.queued);})}/>
   {queued!==null?<Label accessibilityLiveRegion="polite">{t(queued?"Translations queued":"Nothing to regenerate")}</Label>:null}
   <Muted style={{fontSize:12}}>{t("Regenerates the current view and keeps manual translations.")}</Muted>
   {!entityType?<Tabs value={entity} onChange={v=>changeFilter(setEntity,v)} items={translationEntities.map(o=>({...o,label:t(o.label)}))}/>:null}
   {!entityId&&query.data?.source_locale?<View style={{padding:16,gap:12,borderWidth:1,borderColor:colors.border,borderRadius:12,backgroundColor:colors["surface-muted"]}}><Label style={{fontWeight:"600"}}>{t("Primary content language")}</Label><Muted style={{fontSize:12}}>{t("Choose the language your team uses when entering business content. AI translates from this source; it does not guess the language.")}</Muted><OptionPicker label={t("Primary content language")} value={query.data.source_locale} disabled={readOnly||anyBusy||anyDirty||action.uncertain} options={translationLocales.map(o=>({...o,label:t(o.label)}))} onChange={language=>{if(language!==query.data?.source_locale)setPendingLanguage(language);}}/>
   {pendingLanguage?<View style={{gap:12}}><Label style={{fontWeight:"600"}}>{t("Change primary content language?")}</Label><Muted>{t("This changes the source language for all customer-facing business content.")}</Muted><Label style={{color:colors.warning}}>{t("All AI translations will be marked outdated and regenerated from {{language}}. Manual translations remain available for review but must be checked against the new source language.",{language:t(translationLocaleLabel(pendingLanguage))})}</Label><Button variant="outline" label={t("Cancel")} disabled={anyBusy} onPress={()=>setPendingLanguage(null)}/><Button label={t("Change language and regenerate")} disabled={readOnly||action.uncertain||anyBusy} loading={action.busy} onPress={()=>!readOnly&&void action.run(async()=>{settingsRead?.assertCurrent();await action.api.patch(`/orgs/${orgId}/settings`,{language:pendingLanguage});return true;}).then(saved=>{if(saved)setPendingLanguage(null);})}/></View>:null}</View>:null}
   <ResponsiveFields><OptionPicker hideLabel label={t("Language")} value={locale} onChange={v=>changeFilter(setLocale,v)} options={[{value:"",label:t("All languages")},...translationLocales.map(o=>({...o,label:t(o.label)}))]}/><OptionPicker hideLabel label={t("Status")} value={status} onChange={v=>changeFilter(setStatus,v)} options={translationStatuses.map(o=>({...o,label:t(o.label)}))}/></ResponsiveFields>
   <ActionFeedback action={action}/>
  </Card>
  {missingSource.length?<Card style={{padding:16,backgroundColor:colors["warning-subtle"],borderColor:colors.warning}}><Label style={{color:colors.warning,fontWeight:"600"}}>{t("Some source content is missing")}</Label><Muted>{t("Add the missing fields in the Profile tab before generating translations.")}</Muted><View style={{flexDirection:"row",flexWrap:"wrap",gap:8}}>{missingSource.map(f=><Label key={f.label} style={{color:colors.warning,fontWeight:"600",fontSize:12}}>{t(f.label)}</Label>)}</View></Card>:null}
  {query.isError?<ErrorState message={errorText(query.error,t("Unable to load. Try again."))} onRetry={()=>void query.refetch()}/>:null}
  {query.isPending?<LoadingState/>:!query.data&&query.isError?null:!grouped.size?<EmptyState title={t(hasFilters?"No translations match these filters":sourceFields?(hasSource?"Translations not generated yet":"Nothing to translate"):"No translations yet")} description={t(hasFilters?"Try another language or status, or clear the filters.":sourceFields?(hasSource?"Select Regenerate all to create translations for the available content.":"Add customer-facing content in the Profile tab first."):"Translations appear here after business content is created or changed.")}>{hasFilters?<Button variant="outline" label={t("Clear filters")} disabled={anyBusy} onPress={()=>leave(()=>{setLocale("");setStatus("");setEntity("");setPage(1);setQueued(null);})}/>:null}</EmptyState>:Array.from(grouped.entries()).map(([key,items])=><TranslationCard key={`${orgId}:${JSON.stringify(filters)}:${query.displayPage}:${key}`} orgId={orgId} items={items} pagePending={readOnly||(query.isFetching&&page!==query.displayPage)} reportDraft={reportDraft}/>)}
  {query.data?<Pagination page={query.displayPage} pageSize={query.data.pagination.page_size} total={query.data.pagination.total} onChange={v=>leave(()=>query.changePage(v))} hasMore={query.displayPage<query.data.pagination.total_pages} busy={anyBusy||query.isFetching}/>:null}
 </View>;
}
function TranslationCard({orgId,items,reportDraft,pagePending}:{orgId:string;items:ContentTranslation[];pagePending:boolean;reportDraft:(id:string,state:TranslationDraftState|null)=>void}) {
 const t=useT(),{colors}=useTheme(),[contentWidth,setContentWidth]=useState(0),source=items[0];
 const horizontal=contentWidth>=900;
 const targets=[...items].sort((a,b)=>translationLocales.findIndex(l=>l.value===a.target_locale)-translationLocales.findIndex(l=>l.value===b.target_locale));
 return <Card style={{padding:20,gap:16}}><View style={{gap:4}}><Label style={{fontWeight:"600"}}>{source.entity_label}</Label><Muted style={{fontSize:12,textTransform:"uppercase",fontWeight:"600"}}>{t(translationEntityLabels[source.entity_type]??source.entity_type)} · {t(({ name: "Name", description: "Description", profession: "Profession", about: "About" } as Record<string, string>)[source.field] ?? source.field.replace(/_/g," "))} · {t(translationLocaleLabel(source.source_locale))} {t("source")}</Muted></View><View onLayout={event=>setContentWidth(event.nativeEvent.layout.width)} style={{flexDirection:horizontal?"row":"column",gap:16}}><View style={{flex:horizontal?1:undefined,borderWidth:1,borderColor:colors.border,borderRadius:12,padding:16,backgroundColor:colors["surface-muted"],gap:12}}><Muted style={{fontSize:12,textTransform:"uppercase",fontWeight:"600"}}>{t("Original")} · {t(translationLocaleLabel(source.source_locale))}</Muted><Label style={{fontSize:14,lineHeight:20}}>{source.source_text}</Label></View>{targets.map(item=><TranslationTarget key={item.id} orgId={orgId} item={item} pagePending={pagePending} reportDraft={reportDraft} horizontal={horizontal}/>)}</View></Card>;
}
export function TranslationTarget({orgId,item,reportDraft,horizontal=false,pagePending=false}:{orgId:string;item:ContentTranslation;pagePending?:boolean;horizontal?:boolean;reportDraft?:(id:string,state:TranslationDraftState|null)=>void}) {
 const settingsRead=useSettingsRead();
 const t=useT(),{colors}=useTheme(),action=useWorkspaceAction(["MANAGE_ORG_SETTINGS"],true);
 const {width}=useWindowDimensions();
 const [draft,setDraft]=useState<{initial:string;text:string}|null>(null),[discard,setDiscard]=useState(false);
 const dirty=!!draft&&draft.text!==draft.initial,locked=Boolean(settingsRead?.blocked)||pagePending||action.busy||action.uncertain||!action.allowed||action.org.id!==orgId;
 useEffect(()=>{reportDraft?.(item.id,{dirty,busy:action.busy});return ()=>reportDraft?.(item.id,null);},[reportDraft,item.id,dirty,action.busy]);
 useUnsavedChanges(dirty?`${item.id}:${draft?.text}`:null,action.busy);
 const tone=item.status==="MACHINE"?"brand":item.status==="MANUAL"?"success":item.status==="FAILED"?"danger":"warning";
 return <View style={{flex:horizontal?1:undefined,borderRadius:12,padding:16,gap:12,backgroundColor:colors["surface-muted"]}}>
  <View style={{flexDirection:"row",flexWrap:"wrap",alignItems:"center",justifyContent:"space-between",gap:8}}>
  <View style={{flexDirection:"row",flexWrap:"wrap",alignItems:"center",gap:8}}><Muted style={{fontSize:12,fontWeight:"600",textTransform:"uppercase"}}>{t(translationLocaleLabel(item.target_locale))}</Muted><Label style={{fontSize:11,fontWeight:"600",color:colors[tone],backgroundColor:colors[`${tone}-subtle`],borderRadius:99,paddingHorizontal:8,paddingVertical:2}}>{t(translationStatuses.find(s=>s.value===item.status)?.label??item.status)}</Label></View>
  <View style={{flexDirection:"row",gap:8,flexWrap:"wrap"}}><Button size="sm" variant="ghost" label={t(draft?"Cancel":"Edit")} disabled={locked} onPress={()=>{if(locked)return;if(draft){Keyboard.dismiss();if(dirty)setDiscard(true);else setDraft(null);}else{setDraft({initial:item.translated_text??"",text:item.translated_text??""});setDiscard(false);}}}/><Button size="sm" variant="outline" label={width>=1280?t("Regenerate"):""} accessibilityLabel={t("Regenerate")} leading={<RefreshCw size={16} color={colors.text}/>} loading={action.busy&&!draft} disabled={locked||!!draft} onPress={()=>{if(!locked)void action.run(()=>{settingsRead?.assertCurrent();return retryContentTranslation(orgId,item.id);});}}/></View></View>
  {discard?<View style={{gap:8}}><Label accessibilityRole="alert">{t("Discard changes?")}</Label><Button label={t("Keep editing")} onPress={()=>setDiscard(false)}/><Button variant="danger" label={t("Discard changes")} disabled={action.busy} onPress={()=>{setDraft(null);setDiscard(false);}}/></View>:null}
  {item.status==="STALE" ? <View style={{flexDirection:"row",alignItems:"flex-start",gap:8,padding:12,borderRadius:8,borderWidth:1,borderColor:colors.warning+"4d",backgroundColor:colors["warning-subtle"]}}>
    <RefreshCw size={16} color={colors.warning}/><Muted accessibilityRole="alert" style={{flex:1,fontSize:14}}>{t("The original content changed after this translation was created. A fresh translation is queued; the previous wording below is not shown to customers.")}</Muted>
  </View>:null}
  {draft?<><Field hideLabel multiline label={t("Translation")} value={draft.text} maxLength={5000} editable={!locked} onChangeText={text=>{if(!locked)setDraft({...draft,text});}} style={{minHeight:120,textAlignVertical:"top"}}/><Button size="sm" style={{alignSelf:"flex-start"}} leading={<Check size={16} color="#fff"/>} label={t("Save manual translation")} loading={action.busy} disabled={locked||!draft.text.trim()} onPress={()=>{if(!locked)void action.run(()=>{settingsRead?.assertCurrent();return saveContentTranslation(orgId,item.id,draft.text);}).then(result=>{if(result){setDraft(null);setDiscard(false);}});}}/></>:<Label style={{fontSize:14,lineHeight:20,...(!item.translated_text?{color:colors["text-muted"],fontStyle:"italic" as const}:{})}}>{item.translated_text??t(item.status==="FAILED"?"Translation failed. You can regenerate it.":"Waiting for the translation worker.")}</Label>}
  <ActionFeedback action={action}/>
 </View>;
}

/** The preview can already be a native modal, so its discard UI must live in that same modal. */
export function TranslationSheet({orgId,entityId,onClose,loadError,retry}:{orgId:string;entityId:string;onClose:()=>void;loadError?:string;retry?:()=>void}) {
 const t=useT(),[draft,setDraft]=useState<TranslationDraftState>({dirty:false,busy:false}),[closeRequest,setCloseRequest]=useState<(()=>void)|null>(null);
 return <Sheet title={t("Translations")} busy={draft.busy} onClose={onClose} beforeClose={dismiss=>{if(draft.dirty)setCloseRequest(()=>()=>dismiss());else dismiss();}}>
 {closeRequest?<Card><Label accessibilityRole="alert">{t("Discard changes?")}</Label><Button label={t("Keep editing")} onPress={()=>setCloseRequest(null)}/><Button variant="danger" label={t("Discard changes")} disabled={draft.busy} onPress={closeRequest}/></Card>:null}
 {loadError?<ErrorState message={loadError} onRetry={() => retry?.()}/>:null}
 <OrganizationTranslations readOnly={!!loadError} orgId={orgId} entityType="SERVICE_ADDON" entityId={entityId} onDraftState={setDraft}/>
 </Sheet>;
}
