import { usePreferences } from "../lib/preferences";
import { CollapsibleContent } from "./CollapsibleContent";
import { roleAuditBatches, roleAuditCategory, roleAuditDetails } from "../lib/roleHistory";
import { ToggleField } from "./ToggleField";
import { View, Pressable, ScrollView } from "react-native";
import { Check, ChevronDown, ChevronRight, CalendarDays, CreditCard, Users, Scissors, Building2, ShieldCheck, History, Search, KeyRound, UserRound } from "lucide-react-native";
import { useTheme } from "../design/theme";
import { useState } from "react";
import { Label, Muted } from "./ui";
import { Field } from "./Field";
import { OptionPicker } from "./WorkflowControls";
import { useT } from "../lib/i18n";
import {
  setConnectedPermissionState,
  setConnectedGroupState,
} from "../lib/permissionGraph";
import type {
  OrgPermission,
  PermissionCatalog,
  OrgRoleAuditEvent,
} from "../types/permissions.types";
const groups: [string, (p: OrgPermission) => boolean][] = [
  ["Bookings", (p) => p.includes("BOOKING") || p === "ASSIGN_WORKER"],
  [
    "Payments",
    (p) =>
      p.includes("BILLING") || p === "RECORD_PAYMENT" || p === "VIEW_REPORTS",
  ],
  ["Customers", (p) => p.includes("CUSTOMER") || p.includes("INTAKE")],
  ["Services", (p) => p.includes("SERVICE")],
  ["Team", (p) => p.includes("WORKER") && p !== "ASSIGN_WORKER"],
  [
    "Branches & schedules",
    (p) => p.includes("BRANCH") || p.includes("SCHEDULE"),
  ],
  [
    "Roles & settings",
    (p) => p.includes("ROLE") || p === "MANAGE_ORG_SETTINGS",
  ],
];
const label = (p: string) =>
  p
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/^./, (c) => c.toUpperCase());
export function RolePermissions({
  catalog,
  value,
  disabled,
  search,
  system = false,
  onChange,
}: {
  catalog: PermissionCatalog;
  value: OrgPermission[];
  disabled: boolean;
  search: string;
  system?: boolean;
  onChange: (v: OrgPermission[]) => void;
}) {
  const { colors } = useTheme();
  const t = useT(),
    [open, setOpen] = useState<string[]>(["Bookings"]);
  return (
    <>
      {groups.map(([title, match]) => {
        const all = catalog.permissions.filter(match),
          visible = all.filter((p) =>
            t(label(p)).toLowerCase().includes(search.toLowerCase()),
          ),
          expanded = !!search || open.includes(title);
        return visible.length ? (
          <View key={title} style={{ borderBottomWidth: 1, borderColor: colors.border }}>
            <Pressable accessibilityRole="button" accessibilityState={{ expanded }}
              onPress={() => setOpen(v => v.includes(title) ? v.filter(x => x !== title) : [...v, title])}
              style={{ minHeight: 64, paddingHorizontal: 16, paddingVertical: 12, flexDirection: "row", alignItems: "center", gap: 12 }}>
              <View style={{ width:36, height:36, borderRadius:8, backgroundColor:colors["surface-muted"], alignItems:"center", justifyContent:"center" }}>
                {(() => { const Icon = ({Bookings:CalendarDays,Payments:CreditCard,Customers:Users,Services:Scissors,Team:Users,"Branches & schedules":Building2,"Roles & settings":ShieldCheck} as Record<string,typeof Users>)[title]; return <Icon size={16} color={colors.brand}/>; })()}
              </View>
              <View style={{flex:1,gap:2}}><Label style={{fontSize:14,fontWeight:"600"}}>{t(title)}</Label><Muted style={{fontSize:12}}>{t("{{enabled}} of {{total}} enabled",{enabled:all.filter(p=>value.includes(p)).length,total:all.length})}</Muted></View>
              {expanded ? <ChevronDown size={16} color={colors["text-muted"]}/> : <ChevronRight size={16} color={colors["text-muted"]}/>}
            </Pressable>
            <CollapsibleContent open={expanded}>
              <View style={{ paddingHorizontal: 20, paddingBottom: 16, gap: 12 }}>
                {system && !visible.some(p => value.includes(p)) ? <Muted style={{fontSize:12}}>{t("This system role has no access in this area.")}</Muted> : null}
                {!system ? <ToggleField
                  label={t("Select all in this group")}
                  value={all.every((p) => value.includes(p))}
                  disabled={disabled}
                  onChange={(yes) =>
                    onChange([
                      ...setConnectedGroupState(
                        value,
                        all,
                        yes,
                        catalog.dependencies,
                      ),
                    ])
                  }
                /> : null}
                {visible.filter(p => !system || value.includes(p)).map((p) => system ? (
                  <View key={p} style={{flexDirection:"row",alignItems:"center",gap:8,minHeight:48}}>
                    <View style={{width:20,height:20,borderRadius:10,backgroundColor:colors["success-subtle"],alignItems:"center",justifyContent:"center"}}><Check size={12} color={colors.success}/></View>
                    <Label style={{fontSize:14,flex:1}}>{t(label(p))}</Label>
                  </View>
                ) : (
                  <ToggleField
                    key={p}
                    label={t(label(p))}
                    value={value.includes(p)}
                    disabled={disabled}
                    onChange={(yes) =>
                      onChange([
                        ...setConnectedPermissionState(
                          value,
                          p,
                          yes,
                          catalog.dependencies,
                        ),
                      ])
                    }
                  />
                ))}
              </View>
            </CollapsibleContent>
          </View>
        ) : null;
      })}
    </>
  );
}
export function RoleHistory({ events }: { events: OrgRoleAuditEvent[] }) {
 const locale=usePreferences(s=>s.locale);
 const t=useT(),{colors}=useTheme(),[search,setSearch]=useState(""),[filter,setFilter]=useState("ALL");
 const [panelWidth,setPanelWidth]=useState(0);
 const wide=panelWidth>=768, tableWidth=Math.max(panelWidth,1024);
 const TableContainer=wide?ScrollView:View;
 const columnWidths=[144,128,(tableWidth-32-64-144-128-192)*0.55,192,(tableWidth-32-64-144-128-192)*0.45];
 const batches=roleAuditBatches(events),needle=search.trim().toLowerCase();
 const rows=batches.filter(batch=>(filter==="ALL"||roleAuditCategory(batch)===filter)&&
  [batch.actor?.name,batch.actor?.email,batch.reason,...roleAuditDetails(batch,t),...batch.events.map(e=>e.permission)].filter(Boolean).join(" ").toLowerCase().includes(needle));
 const meta={
  LIFECYCLE:{label:"Lifecycle",Icon:ShieldCheck,tone:"success"},
  DETAILS:{label:"Role details",Icon:UserRound,tone:"info"},
  PERMISSIONS:{label:"Permissions",Icon:KeyRound,tone:"brand"},
 } as const;
 return <View onLayout={event=>setPanelWidth(event.nativeEvent.layout.width)} style={{gap:16}}>
  <View style={{flexDirection:wide?"row":"column",alignItems:wide?"center":undefined,justifyContent:"space-between",gap:12}}>
   <View style={{flexDirection:"row",alignItems:"center",gap:8}}><View style={{width:8,height:8,borderRadius:4,backgroundColor:colors.brand}}/><Label style={{fontSize:14,fontWeight:"600"}}>{t(batches.length===1?"{{count}} audit batch":"{{count}} audit batches",{count:batches.length})}</Label></View>
   <View style={{flexDirection:wide?"row":"column",gap:8}}>
    <View style={wide?{width:288}:undefined}><Field hideLabel label={t("Search audit history")} placeholder={t("Search audit history")} value={search} onChangeText={setSearch} leading={<Search size={16} color={colors["text-muted"]}/>}/></View>
    <View style={wide?{width:176}:undefined}><OptionPicker hideLabel label={t("Filter")} value={filter} onChange={setFilter} options={[["ALL","All changes"],["LIFECYCLE","Lifecycle"],["DETAILS","Role details"],["PERMISSIONS","Permissions"]].map(([value,key])=>({value,label:t(key)}))}/></View>
   </View>
  </View>
  <TableContainer {...(wide?{horizontal:true,showsHorizontalScrollIndicator:true,style:{width:panelWidth},contentContainerStyle:{minWidth:tableWidth}}:{})}>
  <View style={{width:wide?tableWidth:"100%",gap:12}}>
  {wide && rows.length ? <View style={{flexDirection:"row",gap:16,paddingHorizontal:16}}>{["When","Category","Changes","Changed by","Reason"].map((heading,index)=><Muted key={heading} style={{width:columnWidths[index],fontSize:11,fontWeight:"600",textTransform:"uppercase"}}>{t(heading)}</Muted>)}</View>:null}
  {!rows.length?<View style={{padding:32,gap:8,alignItems:"center",borderWidth:1,borderStyle:"dashed",borderColor:colors.border,borderRadius:8}}>
   <History size={24} color={colors["text-muted"]}/><Label style={{fontSize:14,fontWeight:"600"}}>{t(batches.length?"No audit batches match":"No role history yet")}</Label>
   <Muted style={{fontSize:12}}>{t(batches.length?"Adjust the search or filter.":"Confirmed role changes will appear here.")}</Muted>
  </View>:rows.map(batch=>{
   const date=new Date(batch.changedAt),category=meta[roleAuditCategory(batch)],Icon=category.Icon;
   const initials=(batch.actor?.name||t("System")).split(/\s+/).filter(Boolean).slice(0,2).map(s=>s[0]).join("").toUpperCase();
   return <View key={batch.id} style={{flexDirection:wide?"row":"column",alignItems:wide?"flex-start":undefined,gap:16,padding:16,borderWidth:1,borderColor:colors.border,borderRadius:8,backgroundColor:colors.surface}}>
    <View style={{gap:4,width:wide?columnWidths[0]:undefined}}><Label style={{fontSize:14,fontWeight:"600"}}>{date.toLocaleDateString(locale,{month:"short",day:"numeric",year:"numeric"})}</Label><Muted style={{fontSize:12}}>{date.toLocaleTimeString(locale,{hour:"numeric",minute:"2-digit",second:"2-digit"})}</Muted><Label style={{fontSize:11,color:colors.brand}}>{t(batch.events.length===1?"{{count}} record":"{{count}} records",{count:batch.events.length})}</Label></View>
    <View style={{width:wide?columnWidths[1]:undefined}}><View style={{alignSelf:"flex-start",flexDirection:"row",gap:6,alignItems:"center",borderRadius:6,borderWidth:1,borderColor:colors[category.tone]+"40",backgroundColor:colors[category.tone+"-subtle" as "brand-subtle"],padding:6}}><Icon size={14} color={colors[category.tone]}/><Label style={{fontSize:12,color:colors[category.tone]}}>{t(category.label)}</Label></View></View>
    <View style={{gap:8,width:wide?columnWidths[2]:undefined}}>{roleAuditDetails(batch,t).map((detail,i)=><Label key={i} style={{fontSize:14,fontWeight:"500"}}>{detail}</Label>)}
     {(["ADDED","REMOVED"] as const).map(action=><View key={action} style={{flexDirection:"row",flexWrap:"wrap",gap:6}}>{batch.events.filter(e=>e.kind==="PERMISSION"&&e.action===action&&e.permission).map(e=><Label key={e.id} style={{fontSize:11,paddingHorizontal:8,paddingVertical:4,borderRadius:6,color:action==="ADDED"?colors.success:colors.danger,backgroundColor:action==="ADDED"?colors["success-subtle"]:colors["danger-subtle"]}}>{action==="ADDED"?"+":"−"} {t(label(e.permission!))}</Label>)}</View>)}
    </View>
    <View style={{width:wide?columnWidths[3]:undefined,flexDirection:"row",gap:8,alignItems:"center"}}><View style={{width:32,height:32,borderRadius:16,backgroundColor:colors["brand-subtle"],alignItems:"center",justifyContent:"center"}}><Label style={{fontSize:11,fontWeight:"600",color:colors.brand}}>{initials}</Label></View><View style={{flex:1}}><Label style={{fontSize:14,fontWeight:"500"}}>{batch.actor?.name||t("System")}</Label><Muted style={{fontSize:12}}>{batch.actor?.email||t("Automated change")}</Muted></View></View>
    <Label style={{width:wide?columnWidths[4]:undefined,fontSize:14,lineHeight:20,color:batch.reason?colors.text:colors.warning}}>{batch.reason||t("No reason recorded")}</Label>
   </View>;
  })}
  </View></TableContainer>
 </View>;
}
