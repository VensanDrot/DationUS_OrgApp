import { bookingCreationPermissions } from "../lib/rebooking";
import { useState } from "react";
import { router } from "expo-router";
import { useQuery } from "@tanstack/react-query";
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
}: {
  customerId?: string;
  enrollmentId?: string;
}) {
  const org = useOrganization((s) => s.organization)!,
    user = useSession((s) => s.user)!,
    t = useT(),
    locale = usePreferences((s) => s.locale);
  const { colors } = useTheme(), { width } = useWindowDimensions();
  const [page, setPage] = useState(1),
    allowed = permits(org, ["VIEW_BOOKINGS"]);
  const q = useQuery({
    queryKey: [
      "org",
      org.id,
      user.id,
      "related-bookings",
      customerId,
      enrollmentId,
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
            pageSize: 10,
          },
          signal,
        })
      ).data,
  });
  if (!allowed || !(customerId || enrollmentId)) return null;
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
      {q.isPending ? (
        <LoadingState rows={2} />
      ) : q.error ? (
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
            page={page}
            hasMore={!!q.data?.has_more}
            busy={q.isFetching}
            onChange={setPage}
            onRefresh={() => {
              void q.refetch();
            }}
          />
        </>
      )}
    </View>
  );
}
