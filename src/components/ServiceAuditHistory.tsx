import { usePaginatedQuery } from "../hooks/usePaginatedQuery";
import { useState } from "react";
import { View, useWindowDimensions } from "react-native";
import { ArrowRight, Building2, Clock3, Copy, DollarSign, History, Pencil, Plus, RefreshCcw, Trash2, UserRound } from "lucide-react-native";
import { api, errorText, useSession } from "../lib/session";
import { useOrganization } from "../lib/organizations";
import { useT } from "../lib/i18n";
import { usePreferences } from "../lib/preferences";
import { useTheme, fonts } from "../design/theme";
import { serviceEventPresentation, serviceEventReason, type ServiceHistoryRow } from "../lib/serviceHistory";
import type { Paginated } from "../types/pagination.types";
import { Label, Muted } from "./ui";
import { ErrorState, EmptyState } from "./PageElements";
import { LoadingState } from "./LoadingState";
import { Pagination } from "./ListControls";

const icons: Record<string, typeof History> = {
  CREATED: Plus, UPDATED: Pencil, ACTIVATED: RefreshCcw, DEACTIVATED: RefreshCcw, DELETED: Trash2,
  CATEGORY_CHANGED: Pencil, PRICE_CHANGED: DollarSign,
  ADDON_CREATED: Plus, ADDON_UPDATED: Pencil, ADDONS_COPIED: Copy, ADDON_RETIRED: Trash2,
  ADDON_BRANCH_SETTING_CHANGED: Building2, ADDON_WORKER_SETTING_CHANGED: UserRound,
};
export function ServiceAuditHistory({ id, currency }: { id: string; currency: string }) {
  const org = useOrganization(s => s.organization)!, user = useSession(s => s.user)!;
  const t = useT(), locale = usePreferences(s => s.locale), { colors } = useTheme(), { width } = useWindowDimensions();
  const [page, setPage] = useState(1);
  const q = usePaginatedQuery({
    queryKey: ["org", org.id, user.id, "services", id, "history", page],
    queryFn: async ({ signal }) => (await api.get<Paginated<ServiceHistoryRow>>(`/orgs/${org.id}/services/${id}/history`, { params: {page,pageSize:100}, signal })).data,
  }, page, setPage, ["org", org.id, user.id, "services", id, "history"]);
  if (q.isPending) return <LoadingState rows={6}/>;
  if (q.error && !q.data) return <ErrorState message={errorText(q.error,t("Unable to load. Try again."))} onRetry={() => void q.refetch()}/>;
  if (!q.data) return null;
  const pagination = q.data.total>100 || q.displayPage>1 ? <View style={{padding:16,borderTopWidth:1,borderColor:colors.border}}><Pagination page={q.displayPage} pageSize={100} total={q.data.total} hasMore={q.data.has_more} busy={q.isFetching} onChange={q.changePage}/></View> : null;
  if (!q.data.items.length) return <View><EmptyState title={t("No service history yet")} description={t("Audited service and add-on changes will appear here.")}/>{pagination}</View>;
  return <View style={{borderWidth:1,borderColor:colors.border,borderRadius:8,overflow:"hidden",backgroundColor:colors.surface}}>
    <View style={{paddingHorizontal:16,paddingVertical:12,flexDirection:"row",gap:16,alignItems:"center",borderBottomWidth:1,borderColor:colors.border}}>
      <View style={{flex:1,gap:4}}><Label style={{fontFamily:fonts.semibold,fontSize:14}}>{t("Audit history")}</Label><Muted style={{fontSize:12}}>{t("What changed, who changed it, and why.")}</Muted></View>
      <Muted style={{fontSize:12}}>{q.data.total} {t("events")}</Muted>
    </View>
    {q.error ? <ErrorState message={errorText(q.error,t("Unable to load. Try again."))} onRetry={()=>void q.refetch()}/> : null}
    {q.data.items.map((row,index) => {
      const event = serviceEventPresentation(row,currency), reason = serviceEventReason(row);
      const change = row.changes && typeof row.changes === "object" && "change" in row.changes ? String(row.changes.change) : row.action;
      const Icon = icons[change] ?? (row.action.startsWith("BRANCH_") ? Building2 : row.action.startsWith("WORKER_") ? UserRound : History);
      const actor = row.actor ? [row.actor.first_name,row.actor.last_name].filter(Boolean).join(" ") : t("System");
      return <View key={row.id} style={{padding:16,gap:12,borderTopWidth:index?1:0,borderColor:colors.border,flexDirection:width>=640?"row":"column"}}>
        <View style={{flexDirection:"row",gap:8,alignItems:"flex-start",width:width>=640?170:undefined}}>
          <Clock3 size={14} color={colors["text-muted"]}/><Muted style={{fontSize:12,flexShrink:1}}>{new Intl.DateTimeFormat(locale,{dateStyle:"medium",timeStyle:"short"}).format(new Date(row.changed_at))}</Muted>
        </View>
        <View style={{flex:width>=640?1:undefined,minWidth:0,gap:12}}>
          <View style={{flexDirection:"row",gap:8,alignItems:"flex-start"}}>
            <View style={{width:28,height:28,borderRadius:6,backgroundColor:colors["brand-subtle"],alignItems:"center",justifyContent:"center"}}><Icon size={14} color={colors.brand}/></View>
            <View style={{flex:1,gap:2}}><Label style={{fontFamily:fonts.semibold,fontSize:14}}>{t(event.label)}</Label>{event.scope.length ? <Muted style={{fontSize:12}}>{event.scope.join(" · ")}</Muted> : null}</View>
          </View>
          {event.lines.length ? <View style={{backgroundColor:colors["surface-soft"],borderRadius:6,paddingHorizontal:12}}>{event.lines.map((line,i) => <View key={i} style={{paddingVertical:8,gap:4,borderTopWidth:i?1:0,borderColor:colors.border}}>
            <Muted style={{fontSize:12,fontFamily:fonts.medium}}>{t(line.label)}</Muted>
            {line.value != null ? <Label style={{fontSize:12}}>{t(line.value)}</Label> : <View style={{flexDirection:"row",flexWrap:"wrap",gap:8,alignItems:"center"}}><Muted style={{fontSize:12,flexShrink:1}}>{t(line.from ?? "—")}</Muted><ArrowRight size={14} color={colors["text-subtle"]}/><Label style={{fontSize:12,flexShrink:1,fontFamily:fonts.medium}}>{t(line.to ?? "—")}</Label></View>}
          </View>)}</View> : null}
          {reason ? <View style={{borderLeftWidth:2,borderColor:colors.brand,paddingLeft:12,gap:2}}><Label style={{fontSize:12,fontFamily:fonts.medium}}>{t("Reason")}</Label><Muted style={{fontSize:12}}>{reason}</Muted></View> : null}
          <Muted style={{fontSize:12,color:colors["text-subtle"]}}>{t("Changed by")} {actor}</Muted>
        </View>
      </View>;
    })}
    {pagination}
  </View>;
}
