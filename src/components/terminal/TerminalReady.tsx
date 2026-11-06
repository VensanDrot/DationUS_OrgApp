import { Field } from "../Field";
import { useTheme } from "../../design/theme";
import { usePreferences } from "../../lib/preferences";
import { terminalTipPreview, terminalQuoteMatchesSelection, type TerminalQuote } from "../../lib/terminal/tipping";
import { Sheet } from "../Sheet";
import { cleanupTerminalReader, terminalMountEffect } from "../../lib/terminal/lifecycle";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Platform, View } from "react-native";
import { StripeTerminalProvider, useStripeTerminal, requestNeededAndroidPermissions } from "@stripe/stripe-terminal-react-native";
import * as SecureStore from "expo-secure-store";
import { randomUUID } from "expo-crypto";
import { api, errorText } from "../../lib/session";
import { collectTerminalIntent, requireTerminalPermissions, resetTerminalAccount } from "../../lib/terminal/sdk.native";
import { Label, Muted, Button } from "../ui";
import { useT } from "../../lib/i18n";
import type { TerminalPanelProps } from "./types";
import type { TerminalIntent } from "../../lib/terminal/checkout";
type Quote=TerminalQuote;
type Props=TerminalPanelProps&{onClose:()=>void;release:()=>void};
export function TerminalReady(props:Props) {
  const operation=useRef<string|null>(null);const mounted=useRef(true);const initial=useRef(props);
  const assertCurrent=()=>{if(!mounted.current||props.storageKey!==initial.current.storageKey||props.prefix!==initial.current.prefix||!initial.current.isCurrent())throw Error("Payment workspace changed. Reopen the payment screen.");};
  useEffect(()=>{mounted.current=true;return ()=>{mounted.current=false;};},[]);
  return <StripeTerminalProvider logLevel="none" tokenProvider={async()=>{
    assertCurrent();if(!operation.current)throw Error("Prepare the payment first");
    const {data}=await api.post<{secret:string}>(`${props.prefix}/terminal/${operation.current}/token`);
    assertCurrent();return data.secret;
  }}><Checkout {...props} getOperation={()=>operation.current} setOperation={key=>{operation.current=key;}} assertCurrent={assertCurrent}/></StripeTerminalProvider>;
}
function Checkout(props:Props&{getOperation:()=>string|null;setOperation:(key:string|null)=>void;assertCurrent:()=>void;release:()=>void}) {
  const t=useT();const [quote,setQuote]=useState<Quote|null>(null);const [busy,setBusy]=useState(false);const [message,setMessage]=useState("");const [paid,setPaid]=useState(false);const [testMode,setTestMode]=useState(false);
  const [attempt,setAttempt]=useState(false);
  const [collecting,setCollecting]=useState(false);
  const [tipDraft,setTipDraft]=useState("0.00");
  const [customTip,setCustomTip]=useState(false);
  const {colors}=useTheme();const locale=usePreferences(s=>s.locale);
  const preview=quote?terminalTipPreview(quote,tipDraft):null;
  const money=(cents:number)=>new Intl.NumberFormat(locale,{style:"currency",currency:quote?.currency??"USD"}).format(cents/100);
  const lock=useRef(false);const live=useRef(true);
  const sdk=useStripeTerminal({onDidRequestReaderDisplayMessage:message=>{if(live.current)setMessage(String(message));}});
  const sdkRef=useRef(sdk);useEffect(()=>{sdkRef.current=sdk;},[sdk]);
  const propsRef=useRef(props);useEffect(()=>{propsRef.current=props;},[props]);
  useEffect(()=>terminalMountEffect(live,()=>cleanupTerminalReader(sdkRef.current,()=>{propsRef.current.onBusy(false);propsRef.current.release();})),[]);
  const run=async(work:()=>Promise<void>)=>{if(lock.current)return;lock.current=true;setBusy(true);props.onBusy(true);setMessage("");try{props.assertCurrent();await work();}catch(e){if(live.current)setMessage(errorText(e,t("Unable to complete the payment. Check its status before retrying.")));}finally{lock.current=false;if(live.current){setBusy(false);props.onBusy(false);}}};
  const root=()=>`${props.prefix}/terminal/${props.getOperation()}`;
  const finish=async()=>{props.assertCurrent();await SecureStore.deleteItemAsync(props.storageKey);props.assertCurrent();setPaid(true);setAttempt(false);setQuote(null);props.onPaid();};
  const prepare=(tip?:number)=>run(async()=>{
    const {data:status}=await api.get<{available:boolean;reason:string;test_mode:boolean;active:Quote|null}>(props.prefix+"/terminal");props.assertCurrent();
    setTestMode(status.test_mode);
    const stored=await SecureStore.getItemAsync(props.storageKey);props.assertCurrent();
    if(!status.available&&!status.active&&!stored)throw Error(status.reason);
    const key=status.active?.operation_key??stored??randomUUID();
    props.setOperation(key);setAttempt(true);
    await SecureStore.setItemAsync(props.storageKey,key);props.assertCurrent();
    // Never create a second attempt if the server has an unresolved one.
    const {data:q}=await api.post<Quote>(root()+"/prepare",tip===undefined?{}:{tip_cents:tip});props.assertCurrent();
    if(q.status==="PAID"){await finish();return;}
    if(q.status==="CANCELLED"){await SecureStore.deleteItemAsync(props.storageKey);props.assertCurrent();props.setOperation(null);setAttempt(false);setMessage(t("Payment cancelled. You can prepare a new payment."));return;}
    if(q.status!=="PROCESSING")throw Error("This payment needs review");
    setQuote(q);setTipDraft((q.tip_cents/100).toFixed(2));
  });
  const prepareOnOpen=useEffectEvent(()=>{void prepare();});
  useEffect(()=>{
    // Defer until parent effects are mounted; cancel React's development replay.
    let cancelled=false;
    void Promise.resolve().then(()=>{if(!cancelled)prepareOnOpen();});
    return ()=>{cancelled=true;};
  },[]);
  const reconcile=async()=>{const {data}=await api.post<{status:string}>(root()+"/reconcile");props.assertCurrent();if(data.status==="paid"){await finish();return true;}if(data.status==="cancelled"){await SecureStore.deleteItemAsync(props.storageKey);props.assertCurrent();setQuote(null);props.setOperation(null);setAttempt(false);setMessage(t("Payment cancelled. You can prepare a new payment."));return true;}return false;};
  const pay=()=>run(async()=>{
    if(!quote||!preview?.valid)return;
    let reviewed=quote;
    if(preview.changed){
      const {data:updated}=await api.post<Quote>(root()+"/prepare",{tip_cents:preview.tip});props.assertCurrent();
      setQuote(updated);setTipDraft((updated.tip_cents/100).toFixed(2));
      if(!terminalQuoteMatchesSelection(updated,preview.total,preview.tip,quote.currency)){
        setMessage(t("The total changed. Review the breakdown before paying."));return;
      }
      reviewed=updated;
    }
    if(await reconcile())return;
    if(Platform.OS==="android")await requireTerminalPermissions(requestNeededAndroidPermissions);
    props.assertCurrent();
    if(!sdk.isInitialized){const init=await sdk.initialize();if(init.error)throw init.error;props.assertCurrent();}
    await resetTerminalAccount(sdk);props.assertCurrent();
    const simulated=process.env.EXPO_PUBLIC_TERMINAL_SIMULATED==="true";
    if(simulated&&!testMode)throw Error("Simulated readers require Stripe test mode");
    const connected=await sdk.easyConnect({discoveryMethod:"tapToPay",simulated,locationId:reviewed.location_id,tosAcceptancePermitted:props.canAcceptMerchantTerms===true});
    if(connected.error)throw connected.error;props.assertCurrent();
    // Once start is sent, even a lost response may mean Stripe reserved this total.
    setQuote({...reviewed,tip_editable:false});
    const {data:intent}=await api.post<TerminalIntent>(root()+"/start",{expected_total_cents:reviewed.total_cents});props.assertCurrent();
    await collectTerminalIntent(sdk,intent,props.assertCurrent,value=>{if(live.current)setCollecting(value);});
    if(!await reconcile())setMessage(t("Payment is processing. Check its status before trying again."));
  });
  const cancel=()=>run(async()=>{
    const {data}=await api.post<{status:string}>(root()+"/cancel");props.assertCurrent();
    if(data.status==="paid"){await finish();return;}
    if(data.status!=="cancelled")throw Error("Payment cancellation needs review");
    await SecureStore.deleteItemAsync(props.storageKey);props.assertCurrent();props.setOperation(null);setAttempt(false);setQuote(null);setMessage(t("Payment cancelled. You can prepare a new payment."));
  });
  return <Sheet title={t("Tap to Pay")} busy={busy} onClose={props.onClose}>{dismiss => <View style={{gap:16}}>
    {testMode?<Muted>{t("Stripe test mode — no real payment.")}</Muted>:null}
    {paid?<Label>{t("Payment received")}</Label>:null}
    {quote?<>
      {quote.tips_allowed&&quote.tip_editable?<View style={{gap:12}}>
        <Label>{t("Add a tip (optional)")}</Label>
        <Muted>{t("Choose a tip before tapping the card. Percentages use the amount due before tax.")}</Muted>
        <View style={{flexDirection:"row",flexWrap:"wrap",gap:8}}>
          {[0,15,20,25].map(percent=>{const cents=Math.round(quote.subtotal_cents*percent/100);return <Button key={percent} style={{flexGrow:1,flexBasis:"40%"}} variant={!customTip&&preview?.tip===cents?"primary":"outline"} disabled={busy} label={percent===0?t("No tip"):`${percent}% · ${money(cents)}`} onPress={()=>{setCustomTip(false);setTipDraft((cents/100).toFixed(2));}}/>;})}
        </View>
        <Button variant={customTip?"primary":"outline"} disabled={busy} label={t("Custom tip")} onPress={()=>setCustomTip(true)}/>
        {customTip?<Field label={t("Tip amount")} value={tipDraft} onChangeText={setTipDraft} keyboardType="decimal-pad" editable={!busy}/>:null}
        {!preview?.valid?<Muted>{t("Enter a valid tip no greater than the amount due before tax.")}</Muted>:null}
      </View>:null}
      <View style={{backgroundColor:colors["surface-muted"],borderRadius:12,padding:16,gap:12}}>
        <View style={{flexDirection:"row",justifyContent:"space-between",gap:12}}><Muted style={{flex:1}}>{t(quote.allocation==="SERVICE"?"Amount due before tax":"Cancellation / no-show fee")}</Muted><Label>{money(quote.subtotal_cents)}</Label></View>
        <View style={{flexDirection:"row",justifyContent:"space-between",gap:12}}><Muted>{t("Tax")}</Muted><Label>{money(quote.tax_cents)}</Label></View>
        <View style={{flexDirection:"row",justifyContent:"space-between",gap:12}}><Muted>{t("Tip")}</Muted><Label>{preview?.valid?money(preview.tip!):"—"}</Label></View>
        <View style={{flexDirection:"row",justifyContent:"space-between",gap:12,borderTopWidth:1,borderTopColor:colors.border,paddingTop:12}}><Label style={{flex:1}}>{t(preview?.changed?"Estimated total":"Total to pay")}</Label><Label>{preview?.total!==null&&preview?.total!==undefined?money(preview.total):"—"}</Label></View>
      </View>
      <Muted>{t("No additional card fee.")}</Muted>
      <Button label={`${t("Pay")} ${preview?.total!==null&&preview?.total!==undefined?money(preview.total):""}`} disabled={busy||props.disabled||!preview?.valid} loading={busy} onPress={pay}/>
      {!quote.tip_editable?<Muted>{t("This payment total is locked. Cancel the payment to change the tip.")}</Muted>:null}
      <Muted>{t("Unused payments are scheduled for cancellation after 15 minutes. Processing or uncertain payments stay reserved until their status is confirmed.")}</Muted>
      <Button label={t("Check payment status")} disabled={busy} onPress={()=>run(async()=>{if(!await reconcile())setMessage(t("Payment is processing. Check its status before trying again."));})}/>
      <Button variant="outline" label={t("Cancel payment")} disabled={busy} onPress={cancel}/>
    </>:!paid?<Button label={t("Review payment total")} disabled={busy||props.disabled} loading={busy} onPress={()=>prepare()}/>:null}
    {attempt&&!quote&&!paid?<>
      <Button variant="outline" label={t("Check payment status")} disabled={busy} onPress={()=>run(async()=>{if(!await reconcile())setMessage(t("Payment is processing. Check its status before trying again."));})}/>
      <Button variant="outline" label={t("Cancel payment")} disabled={busy} onPress={cancel}/>
    </>:null}
    {collecting?<Button variant="outline" label={t("Stop reading card")} onPress={()=>{void sdk.cancelCollectPaymentMethod().then(result=>{if(result.error&&live.current)setMessage(t("Unable to stop reading. Check payment status before retrying."));}).catch(()=>{if(live.current)setMessage(t("Unable to stop reading. Check payment status before retrying."));});}}/>:null}
    {message?<Muted>{message}</Muted>:null}
    <Button variant="outline" label={t("Close")} disabled={busy} onPress={()=>dismiss()}/>
  </View>}</Sheet>;
}
