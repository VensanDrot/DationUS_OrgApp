import { useQuery } from "@tanstack/react-query";
import { View } from "react-native";
import { AlertTriangle, Languages } from "lucide-react-native";
import { Label } from "./ui";
import { useTheme } from "../design/theme";
import { useT } from "../lib/i18n";
import { useSession } from "../lib/session";
import { getContentTranslations, type ContentTranslation } from "../lib/settings/contentTranslations";
import { translationNotice } from "../lib/translationPresentation";
export function TranslationStatusNotice({orgId,entityType,entityId,sourceChanged=false,monitorStatus=true}:{orgId:string;entityType:ContentTranslation["entity_type"];entityId:string;sourceChanged?:boolean;monitorStatus?:boolean}) {
 const t=useT(),{colors}=useTheme(),actor=useSession(s=>s.user?.id);
 const q=useQuery({queryKey:["org",orgId,"translations",actor,"notice",entityType,entityId],queryFn:()=>getContentTranslations(orgId,{entity_type:entityType,entity_id:entityId}),enabled:monitorStatus&&!!actor&&!!entityId,refetchInterval:q=>q.state.data?.items.some(i=>i.status==="PENDING"||i.status==="STALE")?5000:false});
 const notice=translationNotice(monitorStatus?q.data?.items??[]:[],sourceChanged);
 if(!notice)return null;
 const color=notice.warning?colors.warning:colors.brand,Icon=notice.warning?AlertTriangle:Languages;
 return <View accessibilityLiveRegion="polite" style={{flexDirection:"row",gap:12,borderWidth:1,borderColor:color,borderRadius:12,padding:16,backgroundColor:notice.warning?colors["warning-subtle"]:colors["brand-subtle"]}}><Icon size={18} color={color}/><View style={{flex:1,gap:4}}><Label style={{fontWeight:"600",color}}>{t(notice.title)}</Label><Label style={{color}}>{t(notice.description)}</Label></View></View>;
}
