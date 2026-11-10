import { usePaginatedQuery } from "../hooks/usePaginatedQuery";
import { bookingCreationPermissions } from "../lib/rebooking";
import { useState } from "react";
import { router } from "expo-router";
import { Card, Label, Muted, Title, Button } from "./ui";
import { View, Pressable, useWindowDimensions } from "react-native";
import { CalendarClock, ExternalLink } from "lucide-react-native";
import { fonts, useTheme } from "../design/theme";
import { requestLeave } from "../lib/unsavedChanges";
import { Pagination } from "./ListControls";
import { LoadingState } from "./LoadingState";
import { EmptyState, ErrorState } from "./PageElements";
import { StatusBadge } from "./StatusBadge";
import { api, errorText, useSession } from "../lib/session";
import { useOrganization, permits } from "../lib/organizations";
import { useT } from "../lib/i18n";
import { usePreferences } from "../lib/preferences";
import type { Paginated } from "../types/pagination.types";
import type { Booking } from "../types/booking.types";
export function RelatedBookings({
  customerId,
  enrollmentId,
  variant = "history",
}: {
  customerId?: string;
  enrollmentId?: string;
  variant?: "history" | "associated";
}) {
  const org = useOrganization((s) => s.organization)!,
    user = useSession((s) => s.user)!,
    t = useT(),
    locale = usePreferences((s) => s.locale);
  const { colors } = useTheme(), { width } = useWindowDimensions();
  const pageSize = customerId || variant === "associated" ? 20 : 10;
  const [page, setPage] = useState(1),
    allowed = permits(org, ["VIEW_BOOKINGS"]);
  const q = usePaginatedQuery({
    queryKey: [
      "org",
      org.id,
      user.id,
      "related-bookings",
      customerId,
      enrollmentId,
      pageSize,
      page,
    ],
    enabled: allowed && !!(customerId || enrollmentId),
    queryFn: async ({ signal }) =>
      (
        await api.get<Paginated<Booking>>(`/orgs/${org.id}/bookings`, {
          params: {
            customer_id: customerId,
            class_enrollment_id: enrollmentId,
            page,
            pageSize,
          },
          signal,
        })
      ).data,
  }, page, setPage, ["org", org.id, user.id, "related-bookings", customerId, enrollmentId, pageSize]);
  if (!(customerId || enrollmentId)) return null;
  if (variant === "associated") return <Card style={{padding:16,borderRadius:8}}>
    <View style={{gap:4}}>
      <Label accessibilityRole="header" style={{fontWeight:"600",fontSize:18}}>{t("Associated bookings")}</Label>
      <Muted>{t("Visits linked to this enrollment, including past and cancelled bookings.")}</Muted>
    </View>
    {allowed && q.error && q.data ? <ErrorState message={errorText(q.error,t("Unable to load. Try again."))} onRetry={()=>void q.refetch()}/> : null}
    {!allowed ? <Muted>{t("Booking-view permission is required to see associated visits.")}</Muted> : q.isPending ? <LoadingState rows={2}/> : q.error && !q.data ? <ErrorState message={errorText(q.error,t("Unable to load. Try again."))} onRetry={()=>void q.refetch()}/> : <>
      {!q.data?.items.length ? <Muted>{t("No bookings are linked to this enrollment yet.")}</Muted> : null}
      <View>{q.data?.items.map((b,index)=><View key={b.id} style={{paddingVertical:16,borderTopWidth:index?1:0,borderColor:colors.border,gap:12,flexDirection:width>=640?"row":"column",alignItems:width>=640?"center":undefined}}>
        <View style={{gap:4,flex:width>=640?1:undefined,minWidth:0}}>
          <Label style={{fontWeight:"600"}}>{b.service_name_snapshot}</Label>
          <Label>{new Intl.DateTimeFormat(locale,{dateStyle:"medium",timeStyle:"short",timeZone:b.branch_timezone_snapshot}).format(new Date(b.starts_at))} · {b.branch_timezone_snapshot}</Label>
          <Muted>{b.worker_name_snapshot} · {b.branch_name_snapshot}</Muted>
          <Label>{t(b.status.toLowerCase().replace(/_/g," ").replace(/^./,c=>c.toUpperCase()))}</Label>
        </View>
        <Button variant="outline" style={{alignSelf:"flex-start"}} label={t("Booking details")} onPress={()=>requestLeave(()=>router.push({pathname:"/booking/[id]",params:{id:b.id}}))}/>
      </View>)}</View>
      {q.data ? <Pagination page={q.displayPage} pageSize={pageSize} total={q.data.total} hasMore={q.data.has_more} busy={q.isFetching} onChange={q.changePage}/> : null}
    </>}
  </Card>;
  if (!allowed) return null;
  return (
    <View style={{ gap: 16 }}>
      {!customerId ? <Title>{t("Bookings")}</Title> : null}
      {customerId && permits(org, bookingCreationPermissions) ? (
        <Button
          variant="secondary"
          size="sm"
          style={{ alignSelf: "flex-start" }}
          label={t("Add booking")}
          onPress={() => requestLeave(() =>
            router.push({ pathname: "/booking/new", params: { customer: customerId } })
          )}
        />
      ) : null}
      {q.error && q.data ? <ErrorState message={errorText(q.error,t("Unable to load. Try again."))} onRetry={()=>void q.refetch()}/> : null}
      {q.isPending ? (
        <LoadingState rows={2} />
      ) : q.error && !q.data ? (
        <ErrorState
          message={errorText(q.error, t("Unable to load. Try again."))}
          onRetry={() => {
            void q.refetch();
          }}
        />
      ) : (
        <>
          {!!q.data?.items.length ? <Card style={{ padding: 0, gap: 0, borderRadius: 12, overflow: "hidden" }}>
            {q.data.items.map((b, index) => (
              <View key={b.id} style={{ paddingHorizontal: 16, paddingVertical: 12, gap: width >= 640 ? 16 : 12, borderTopWidth: index ? 1 : 0, borderColor: colors.border, flexDirection: width >= 640 ? "row" : "column", alignItems: width >= 640 ? "center" : undefined }}>
                <View style={{ width: width >= 640 ? 112 : undefined }}>
                  <Label style={{ fontFamily: fonts.semibold }}>{new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", year: "numeric", timeZone: b.branch_timezone_snapshot }).format(new Date(b.starts_at))}</Label>
                  <Muted style={{ fontSize: 12 }}>{new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", timeZone: b.branch_timezone_snapshot }).format(new Date(b.starts_at))}</Muted>
                </View>
                <View style={{ flex: width >= 640 ? 1 : undefined, minWidth: 0 }}>
                  <Label numberOfLines={1} style={{ fontFamily: fonts.medium }}>{b.service_name_snapshot}</Label>
                  <Muted numberOfLines={1} style={{ fontSize: 12 }}>{b.branch_name_snapshot}</Muted>
                </View>
                <View style={{ flex: width >= 640 ? 1 : undefined, minWidth: 0 }}>
                  <Label numberOfLines={1}>{b.worker_name_snapshot}</Label>
                  <Muted style={{ fontSize: 12 }}>{new Intl.NumberFormat(locale, { style: "currency", currency: b.currency }).format(b.total_cents / 100)}</Muted>
                </View>
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "center", maxWidth: width >= 640 ? 240 : undefined }}>
                  <StatusBadge status={b.status} />
                  {!b.class_session_id && permits(org, bookingCreationPermissions) ? (
                    <Button size="sm" variant="secondary" leading={<CalendarClock size={14} color={colors.text} />}
                      label={t(["COMPLETED", "CANCELLED", "NO_SHOW"].includes(b.status) ? "Book again" : "Next visit")}
                      onPress={() => requestLeave(() => router.push({ pathname: "/booking/new", params: { rebook: b.id } }))}
                    />
                  ) : null}
                  <Pressable accessibilityRole="button" accessibilityLabel={t("Open booking details")} style={{ width: 44, height: 44, alignItems: "center", justifyContent: "center" }}
                    onPress={() => requestLeave(() => router.push({ pathname: "/booking/[id]", params: { id: b.id } }))}
                  ><ExternalLink size={14} color={colors["text-muted"]} /></Pressable>
                </View>
              </View>
            ))}
          </Card> : null}
          {!q.data?.items.length ? (
            <EmptyState title={t(customerId ? "No bookings yet" : "No bookings found.")} description={customerId ? t("This customer's appointments will appear here.") : undefined} />
          ) : null}
          <Pagination
            total={q.data?.total}
            pageSize={pageSize}
            alwaysShow
            page={q.displayPage}
            hasMore={!!q.data?.has_more}
            busy={q.isFetching}
            onChange={q.changePage}
            onRefresh={() => {
              void q.refetch();
            }}
          />
        </>
      )}
    </View>
  );
}
