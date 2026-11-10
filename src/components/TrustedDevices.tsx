import {usePreferences} from "../lib/preferences";
import {useRef,useState} from "react";
import {View} from "react-native";
import {useQuery} from "@tanstack/react-query";
import {Card,Label,Muted,Button} from "./ui";
import {useT} from "../lib/i18n";
import {api,useSession,errorText} from "../lib/session";
import {readDeviceTrust,clearDeviceTrust} from "../lib/trustedDeviceVault";
type Device = {id:string;device_name:string|null;browser:string|null;os:string|null;expires_at:string;current:boolean};

export function TrustedDevices({userId}:{userId:string}) {
 const t=useT();const locale=usePreferences(s=>s.locale);const flight=useRef(false);
 const [pending,setPending]=useState<string|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const current=()=>useSession.getState().user?.id===userId;
 const query=useQuery({queryKey:["trusted-devices",userId],queryFn:async()=>{
  const trust=await readDeviceTrust({userId}); if(!current())throw new Error("Account changed");
  return (await api.get<{items:Device[]}>("/auth/trusted-devices",{headers:trust?.userId===userId?{"X-Dation-Trusted-Device":trust.token}:{}})).data;
 },retry:false,staleTime:0});
 async function revoke(d:Device){if(flight.current||!current())return;flight.current=true;setBusy(true);setError("");
  try{await api.delete(`/auth/trusted-devices/${d.id}`);if(!current())return;if(d.current)await clearDeviceTrust(userId).catch(()=>undefined);
  // Server revocation is authoritative even if optional local cleanup fails.
  if(!current())return;setPending(null);await query.refetch();}
  catch(e){if(current())setError(errorText(e,t("Unable to save. Try again.")));}finally{flight.current=false;setBusy(false);}}
 return <Card><Label>{t("Trusted devices")}</Label><Muted>{t("These devices can skip the email code for up to 30 days. Your password is still required.")}</Muted>
 <Muted>{t("Removing trust requires a code at the next sign-in. It does not sign out an active session.")}</Muted>
 {query.isPending?<Muted>{t("Loading…")}</Muted>:query.isError?<><Label accessibilityRole="alert">{t("Unable to load trusted devices.")}</Label><Button secondary label={t("Try again")} onPress={()=>void query.refetch()}/></>:!query.data?.items.length?<Muted>{t("No trusted devices")}</Muted>:query.data.items.map(d=><View key={d.id} style={{gap:8,paddingVertical:12}}>
 <Label>{d.current ? t("This device") : d.device_name||[d.browser,d.os].filter(Boolean).join(" · ")||t("Unknown device")}</Label>
 <Muted>{t("Trusted until")} {new Date(d.expires_at).toLocaleString(locale)}</Muted>
 {pending===d.id?<><Label>{t("Remove trust from this device?")}</Label><Button loading={busy} label={t("Remove trust")} onPress={()=>void revoke(d)}/><Button secondary disabled={busy} label={t("Cancel")} onPress={()=>setPending(null)}/></>:<Button secondary disabled={busy} label={t("Remove trust")} onPress={()=>setPending(d.id)}/>}
 </View>)}{error?<Label accessibilityRole="alert">{error}</Label>:null}</Card>;
}
