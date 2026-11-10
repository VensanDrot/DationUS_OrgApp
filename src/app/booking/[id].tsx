import { useRef, useState } from "react";
import { isAxiosError } from "axios";
import { bookingCreationPermissions } from "../../lib/rebooking";
import { BookingExtras, BookingIntake } from "../../components/BookingExtras";
import { LoadingState } from "../../components/LoadingState";
import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { Screen, Title, Label, Muted, Button } from "../../components/ui";
import { api, useSession, errorText } from "../../lib/session";
import { useOrganization, permits } from "../../lib/organizations";
import { useT } from "../../lib/i18n";
import { View, useWindowDimensions } from "react-native";
import {
  BookingHeading,
  AppointmentSnapshot,
  BookingTimeline,
  BookingSection,
  BookingTerms,
  BookingOutcome,
} from "../../components/bookings/BookingPanels";
import { Payments } from "../../components/Payments";
import { ManagementPaymentRequests } from "../../components/bookings/ManagementPaymentRequests";
import { ArrowLeft, RefreshCw, CalendarPlus } from "lucide-react-native";
import { useTheme } from "../../design/theme";
import { BookingManagement } from "../../components/bookings/BookingManagement";
import type { BookingDetail } from "../../types/booking.types";
export default function BookingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const t = useT();
  const content = useRef<View>(null);
  const [scrollTarget, setScrollTarget] = useState<{ y: number; key: number }>();
  const { width } = useWindowDimensions();
  const { colors } = useTheme();
  const user = useSession((s) => s.user);
  const org = useOrganization((s) => s.organization);
  const allowed =
    !!user &&
    !user.legal?.acceptance_required &&
    !!org &&
    permits(org, ["VIEW_BOOKINGS"]);
  const q = useQuery({
    queryKey: ["org", org?.id, user?.id, "booking", id],
    queryFn: async ({ signal }) =>
      (
        await api.get<BookingDetail>(
          `/orgs/${org!.id}/bookings/${encodeURIComponent(id)}`,
          { signal },
        )
      ).data,
    enabled: allowed && !!id,
  });
  if (!user) return <Redirect href="/login" />;
  if (user.legal?.acceptance_required)
    return <Redirect href="/legal-acceptance" />;
  if (!org) return <Redirect href="/organizations" />;
  if (!allowed)
    return (
      <Screen>
        <Title>{t("Access denied")}</Title>
      </Screen>
    );
  const readStatus = isAxiosError(q.error) ? q.error.response?.status : undefined;
  const b = [401, 403, 404].includes(readStatus ?? 0) ? undefined : q.data;
  return (
    <Screen
      maxWidth={1440}
      scrollTarget={scrollTarget}
      onRefresh={
        id
          ? () => {
              void q.refetch();
            }
          : undefined
      }
      refreshing={q.isRefetching}
    >
      <View ref={content} collapsable={false} style={{ gap: 24 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <Button
          label={t("Bookings")}
          variant="ghost"
          size="sm"
          leading={<ArrowLeft size={17} color={colors["text-muted"]} />}
          onPress={() =>
            router.canGoBack() ? router.back() : router.replace("/bookings")
          }
        />
        <Button
          label={t("Refresh")}
          variant="ghost"
          size="sm"
          leading={<RefreshCw size={16} color={colors["text-muted"]} />}
          loading={q.isFetching}
          onPress={() => {
            void q.refetch();
          }}
        />
      </View>
      {!b ? <Title>{t("Booking details")}</Title> : null}
      {q.isPending ? <LoadingState /> : null}
      {q.error ? (
        <Label accessibilityRole="alert">
          {errorText(q.error, t("Unable to load. Try again."))}
        </Label>
      ) : null}
      {b ? (
        <>
          <BookingHeading
            booking={b}
            actions={
              <>
                {!b.class_session_id &&
                b.customer &&
                permits(org, bookingCreationPermissions) ? (
                  <Button
                    label={t(
                      ["COMPLETED", "CANCELLED", "NO_SHOW"].includes(b.status)
                        ? "Book again"
                        : "Schedule next visit",
                    )}
                    leading={<CalendarPlus size={16} color="#fff" />}
                    disabled={q.isFetching || q.isError}
                    onPress={() =>
                      router.push({
                        pathname: "/booking/new",
                        params: { rebook: b.id },
                      })
                    }
                  />
                ) : null}
              </>
            }
          />
          <BookingIntake key={`${org.id}:${b.id}`} bookingId={b.id} />
          <View
            style={{
              flexDirection: width >= 1280 ? "row" : "column",
              gap: 20,
              alignItems: "stretch",
            }}
          >
            <View
              style={{
                flex: width >= 1280 ? 1.5 : undefined,
                gap: 20,
                minWidth: 0,
              }}
            >
              <AppointmentSnapshot booking={b}>
                <BookingManagement
                  key={`${org.id}:${user.id}:${id}`}
                  booking={b}
                  refreshing={q.isFetching}
                  loadError={q.isError}
                  reload={() => q.refetch({ throwOnError: true })}
                />
                <BookingExtras key={b.id} booking={b} inline bookingBlocked={q.isFetching || q.isError} bookingError={q.isError ? errorText(q.error, t("Unable to load. Try again.")) : undefined} />
              </AppointmentSnapshot>
              {width >= 1280 ? <BookingTimeline booking={b} /> : null}
            </View>
            <View
              style={{
                flex: width >= 1280 ? 0.85 : undefined,
                gap: 20,
                minWidth: 0,
              }}
            >
              {permits(org, ["VIEW_BILLING"]) ? (
                <BookingSection
                  title={t("Payment")}
                  description={t(
                    "Commercial terms captured when the booking was made.",
                  )}
                >
                  <Payments
                    key={`${org.id}:${user.id}:${b.id}`}
                    embedded
                    onRevealAction={(target) => {
                      const ancestor = content.current;
                      if (!ancestor) return;
                      target.measureLayout(ancestor, (_x, y) => {
                        if (content.current !== ancestor || !Number.isFinite(y)) return;
                        setScrollTarget((previous) => ({
                          y: Math.max(0, y - 12),
                          key: (previous?.key ?? 0) + 1,
                        }));
                      }, () => {});
                    }}
                    id={b.id}
                    booking={b}
                    bookingRefreshing={q.isFetching}
                    bookingError={
                      q.isError
                        ? errorText(q.error, t("Unable to load. Try again."))
                        : undefined
                    }
                    onRefreshBooking={() => void q.refetch()}
                    onBack={() => {}}
                    paymentLink={(
                      cashBusy,
                      onLinkBusy,
                      onCollectionBlocked,
                    ) => (
                      <ManagementPaymentRequests
                        booking={b}
                        bookingBlocked={cashBusy || q.isFetching || q.isError}
                        onBusyChange={onLinkBusy}
                        onCollectionBlockedChange={onCollectionBlocked}
                      />
                    )}
                  />
                  <BookingTerms booking={b} />
                </BookingSection>
              ) : null}
              <BookingSection
                title={t("Customer")}
                description={t(
                  "Current customer record linked to this snapshot.",
                )}
              >
                <Label style={{ fontSize: 14, fontWeight: "600" }}>{b.customer_name_snapshot}</Label>
                <Muted style={{ fontSize: 12 }}>
                  {t("Snapshot retained even if the customer changes later.")}
                </Muted>
                {b.customer && permits(org, ["VIEW_CUSTOMERS"]) ? (
                  <Button
                    variant="outline"
                    size="sm"
                    label={t("Open customer")}
                    onPress={() =>
                      router.push({
                        pathname: "/record/[kind]/[id]",
                        params: { kind: "customers", id: b.customer!.id },
                      })
                    }
                  />
                ) : null}
              </BookingSection>
              {b.customer_notes || b.internal_notes ? (
                <BookingSection
                  title={t("Notes")}
                  description={t(
                    "Customer-facing and internal booking context.",
                  )}
                >
                  {b.customer_notes ? (
                    <View style={{ gap: 4 }}>
                      <Muted>{t("Customer notes")}</Muted>
                      <Label>{b.customer_notes}</Label>
                    </View>
                  ) : null}
                  {b.internal_notes ? (
                    <View style={{ gap: 4 }}>
                      <Muted>{t("Internal notes")}</Muted>
                      <Label>{b.internal_notes}</Label>
                    </View>
                  ) : null}
                </BookingSection>
              ) : null}
              <BookingOutcome booking={b} />
            </View>
          </View>
          {width < 1280 ? <BookingTimeline booking={b} /> : null}
        </>
      ) : null}
      </View>
    </Screen>
  );
}
