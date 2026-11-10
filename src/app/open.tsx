import { useEffect, useRef, useState } from "react";
import { Redirect, router, useLocalSearchParams, type Href } from "expo-router";
import { Screen, Title, Muted, Button } from "../components/ui";
import { api, useSession, errorText } from "../lib/session";
import { useOrganization, permits, type Organization, type WorkerOrganization } from "../lib/organizations";
import { appLinkTarget } from "../lib/appLink";
import { requestLeave } from "../lib/unsavedChanges";
import { useT } from "../lib/i18n";
export default function OpenAppLink() {
  const {path} = useLocalSearchParams<{path?:string}>();
  const target = appLinkTarget(path), user=useSession(s=>s.user), t=useT();
  const [access,setAccess]=useState<{actor:string;orgs:Organization[];worker_orgs:WorkerOrganization[]}|null>(null);
  const [error,setError]=useState("");
  const [retry,setRetry]=useState(0);
  const mounted=useRef(true), opening=useRef(false);
  const [busy,setBusy]=useState(false);
  const latestPath=useRef(path);
  useEffect(()=>{latestPath.current=path;},[path]);
  useEffect(()=>{mounted.current=true;return()=>{mounted.current=false};},[]);
  useEffect(()=>{
    let active=true;const controller=new AbortController();
    if (user && !user.legal?.acceptance_required) void api.get("/orgs/me",{signal:controller.signal}).then(({data})=>{
      if(active && useSession.getState().user?.id===user.id) setAccess({...data,actor:user.id});
    }).catch(e=>{if(active)setError(errorText(e,t("Unable to load. Try again.")));});
    return()=>{active=false;controller.abort();};
  },[user,retry,t]);
  const currentAccess=access?.actor===user?.id?access:null;
  const choices=target?.worker?currentAccess?.worker_orgs:currentAccess?.orgs.filter(o=>permits(o,target?.permissions??[]));
  const available=(choices??[]).filter(o=>!target?.organization || o.id===target.organization || ("slug" in o && o.slug===target.organization));
  const autoAttempt=useRef("");
  const openOrganization=(org: Organization | WorkerOrganization)=>requestLeave(()=>{
      if (!user || !target) return;
      if (opening.current) return;
      opening.current=true;setBusy(true);setError("");
      const actor=user.id, requestedPath=path;
      const valid=()=>mounted.current && latestPath.current===requestedPath && useSession.getState().user?.id===actor && !useSession.getState().user?.legal?.acceptance_required;
      void api.get("/orgs/me").then(({data})=>{
        if(!valid()) return;
        // Recheck after the leave prompt: access may have changed while it was open.
        const fresh=target.worker
          ? (data.worker_orgs as WorkerOrganization[]).find(o=>o.id===org.id)
          : (data.orgs as Organization[]).find(o=>o.id===org.id && permits(o,target.permissions));
        setAccess({...data,actor});
        if(!fresh){setError(t("Your role does not have access to this page."));return;}
        useOrganization.getState().setAccess(data.orgs,data.worker_orgs);
        if(target.worker)useOrganization.getState().selectWorker(fresh as WorkerOrganization);
        else useOrganization.getState().select(fresh as Organization);
        router.replace(target.destination as Href);
      }).catch(e=>{if(valid())setError(errorText(e,t("Unable to load. Try again.")));})
        .finally(()=>{opening.current=false;if(mounted.current)setBusy(false);});
    });
  useEffect(()=>{
    if (!user || user.legal?.acceptance_required || !target || available.length !== 1 || error) return;
    const key = `${user.id}:${path}:${available[0].id}`;
    if (autoAttempt.current === key) return;
    autoAttempt.current = key;
    openOrganization(available[0]);
  });
  if (!target) return <Redirect href="/+not-found"/>;
  const returnTo="/open?"+new URLSearchParams({path:path!});
  if (!user) return <Redirect href={{pathname:"/login",params:{returnTo}}}/>;
  if (user.legal?.acceptance_required) return <Redirect href={{pathname:"/legal-acceptance",params:{returnTo}}}/>;
  return <Screen maxWidth={640}><Title>{t("Open in Dation")}</Title><Muted>{t("Choose a workspace to open this link.")}</Muted>
    {error?<><Muted>{error}</Muted><Button label={t("Retry")} onPress={()=>{setError("");setRetry(v=>v+1);}}/></>:null}
    {!currentAccess&&!error?<Muted>{t("Loading…")}</Muted>:null}
    {currentAccess && !error && !available.length?<Muted>{t("Your role does not have access to this page.")}</Muted>:null}
    {available.map(org=><Button key={org.id} label={org.company_name} disabled={busy} onPress={()=>openOrganization(org)}/>)}
    <Button variant="ghost" label={t("Back to workspace")} onPress={()=>router.replace("/")}/>
  </Screen>;
}
