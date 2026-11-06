import { useState } from "react";
import { Pressable, View } from "react-native";
import { ChevronDown, ChevronRight } from "lucide-react-native";
import { CollapsibleContent } from "./CollapsibleContent";
import { Label, Muted } from "./ui";
import { useTheme } from "../design/theme";
import { useT } from "../lib/i18n";
import { usePreferences } from "../lib/preferences";
import type { ClassSessionDetail } from "../types/class-session.types";
export function ClassActivity({events}:{events:ClassSessionDetail["events"]}){
 const [open,setOpen]=useState(false),t=useT(),{colors}=useTheme(),locale=usePreferences(s=>s.locale);
 if(!events?.length)return null;
 const Icon=open?ChevronDown:ChevronRight;
 return <View style={{borderWidth:1,borderColor:colors.border,borderRadius:12,overflow:"hidden"}}>
  <Pressable accessibilityRole="button" accessibilityState={{expanded:open}} accessibilityLabel={t("Recent class activity")} onPress={()=>setOpen(v=>!v)} style={{padding:16,minHeight:48,flexDirection:"row",alignItems:"center",gap:6}}>
   <Icon size={16} color={colors.text}/><Label style={{fontSize:14,fontWeight:"600"}}>{t("Recent class activity")}</Label>
  </Pressable>
  <CollapsibleContent open={open}><View style={{paddingHorizontal:16,paddingBottom:16,gap:12}}>
   {events.map(event=><View key={event.id} style={{gap:4}}><View style={{flexDirection:"row",flexWrap:"wrap",gap:8}}><Label style={{fontSize:14,fontWeight:"600"}}>{t(event.action.toLowerCase().replace(/_/g," "))}</Label><Muted style={{fontSize:14}}>{new Date(event.created_at).toLocaleString(locale)}</Muted></View>{event.changes?.reason?<Muted style={{fontSize:14}}>{event.changes.reason}</Muted>:null}</View>)}
  </View></CollapsibleContent>
 </View>;
}
