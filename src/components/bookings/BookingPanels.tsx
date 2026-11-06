import { historyValue } from "../../lib/bookingHistory";
import { useState, type ReactNode } from "react";
import { View, Pressable, useWindowDimensions } from "react-native";
import {
  CalendarClock,
  Clock3,
  MapPin,
  UserRound,
  Scissors,
  History,
  ChevronDown,
} from "lucide-react-native";
import { router } from "expo-router";
import { Label, Muted, Button } from "../ui";
import { StatusBadge } from "../StatusBadge";
import { fonts, useTheme } from "../../design/theme";
import { usePreferences } from "../../lib/preferences";
import { useT } from "../../lib/i18n";
import type { BookingDetail } from "../../types/booking.types";
const human = (value: string) =>
  value
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/^./, (s) => s.toUpperCase());
export function BookingSection({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        borderRadius: 8,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.surface,
        overflow: "hidden",
        minWidth: 0,
      }}
    >
      <View
        style={{
          paddingHorizontal: 16,
          paddingVertical: 14,
          borderBottomWidth: 1,
          borderColor: colors.border,
          gap: 4,
        }}
      >
        <Label
          accessibilityRole="header"
          style={{ fontFamily: fonts.semibold, fontSize: 14 }}
        >
          {title}
        </Label>
        <Muted style={{ fontSize: 12, lineHeight: 20 }}>{description}</Muted>
      </View>
      <View style={{ padding: 16, gap: 16 }}>{children}</View>
    </View>
  );
}
export function BookingHeading({
  booking: b,
  actions,
}: {
  booking: BookingDetail;
  actions: ReactNode;
}) {
  const { colors } = useTheme(),
    locale = usePreferences((s) => s.locale),
    { width } = useWindowDimensions();
  return (
    <View
      style={{
        flexDirection: width >= 640 ? "row" : "column",
        gap: 16,
        alignItems: width >= 640 ? "flex-start" : "stretch",
      }}
    >
      <View
        style={{ flexDirection: "row", gap: 12, flex: 1, alignItems: "center" }}
      >
        <View
          style={{
            width: 48,
            height: 48,
            borderRadius: 12,
            backgroundColor: colors["brand-subtle"],
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <CalendarClock size={22} color={colors.brand} />
        </View>
        <View style={{ flex: 1, gap: 4 }}>
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 8,
              alignItems: "center",
            }}
          >
            <Label
              accessibilityRole="header"
              style={{ fontFamily: fonts.bold, fontSize: 20, lineHeight: 28 }}
            >
              {b.customer_name_snapshot}
            </Label>
            <StatusBadge status={b.status} />
          </View>
          <Muted style={{ fontSize: 14, lineHeight: 20 }}>
            {b.service_name_snapshot} ·{" "}
            {new Date(b.starts_at).toLocaleString(locale, {
              timeZone: b.branch_timezone_snapshot,
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </Muted>
        </View>
      </View>
      <View style={{ gap: 8 }}>
        {actions}
        {width >= 640 ? <Muted style={{ fontSize: 11 }}>{b.id}</Muted> : null}
      </View>
    </View>
  );
}
export function AppointmentSnapshot({
  booking: b,
  children,
}: {
  booking: BookingDetail;
  children?: ReactNode;
}) {
  const t = useT(),
    { colors } = useTheme(),
    locale = usePreferences((s) => s.locale),
    { width } = useWindowDimensions();
  const date = (value: string) =>
    new Date(value).toLocaleString(locale, {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: b.branch_timezone_snapshot,
    });
  const details = [
    { label: "Starts", value: date(b.starts_at), icon: Clock3 },
    { label: "Ends", value: date(b.ends_at), icon: Clock3 },
    {
      label: "Branch",
      value: b.branch_name_snapshot,
      hint: b.branch_timezone_snapshot,
      icon: MapPin,
    },
    {
      label: "Worker",
      value: b.worker_name_snapshot || t("Unassigned"),
      icon: UserRound,
    },
    {
      label: "Service",
      value: b.service_name_snapshot,
      hint: t("{{minutes}} min", { minutes: b.duration_minutes }),
      icon: Scissors,
    },
    {
      label: "Source",
      value: t(
        b.intake_channel
          ? b.intake_channel === "WALK_IN"
            ? "Walk-in"
            : "Phone booking"
          : human(b.source),
      ),
      hint: t("Created {{date}}", { date: date(b.created_at) }),
      icon: CalendarClock,
    },
  ];
  return (
    <BookingSection
      title={t("Appointment")}
      description={t(
        "The immutable service and scheduling snapshot captured for this booking.",
      )}
    >
      <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
        {details.map(({ label, value, hint, icon: Icon }, index) => (
          <View
            key={label}
            style={{
              width: width >= 640 ? "50%" : "100%",
              minHeight: 80,
              paddingVertical: 14,
              paddingLeft: width >= 640 && index % 2 ? 20 : 0,
              paddingRight: width >= 640 && !(index % 2) ? 20 : 0,
              borderBottomWidth: 1,
              borderRightWidth: width >= 640 && !(index % 2) ? 1 : 0,
              borderColor: colors.border,
              flexDirection: "row",
              gap: 12,
            }}
          >
            <Icon size={16} color={colors["text-subtle"]} />
            <View style={{ flex: 1, gap: 4 }}>
              <Muted
                style={{
                  fontSize: 10,
                  fontFamily: fonts.semibold,
                  textTransform: "uppercase",
                }}
              >
                {t(label)}
              </Muted>
              <Label style={{ fontFamily: fonts.medium, fontSize: 14 }}>
                {value}
              </Label>
              {hint ? <Muted style={{ fontSize: 12 }}>{hint}</Muted> : null}
            </View>
          </View>
        ))}
      </View>
      {b.rebooked_from ? (
        <Button
          size="sm"
          variant="ghost"
          label={`${t("Booked from")} · ${date(b.rebooked_from.starts_at)}`}
          onPress={() =>
            router.push({
              pathname: "/booking/[id]",
              params: { id: b.rebooked_from!.id },
            })
          }
        />
      ) : null}
      {(b.rebookings ?? []).map((next) => (
        <Button
          key={next.id}
          size="sm"
          variant="ghost"
          label={`${t("Next visit")} · ${date(next.starts_at)}`}
          onPress={() =>
            router.push({ pathname: "/booking/[id]", params: { id: next.id } })
          }
        />
      ))}
      {children}
    </BookingSection>
  );
}
export function BookingTimeline({ booking: b }: { booking: BookingDetail }) {
  const { fontScale } = useWindowDimensions();
  const [historyWidth, setHistoryWidth] = useState(0);
  const t = useT(),
    { colors } = useTheme(),
    locale = usePreferences((s) => s.locale),
    [expanded, setExpanded] = useState<string | null>(null);
  return (
    <BookingSection
      title={t("Timeline")}
      description={t("A clear record of what happened, who did it, and when.")}
    >
      {b.history.map((h) => {
        const changes = Object.entries(h.changes ?? {}).filter(
          ([k, v]) => v != null && k !== "worker_request_hash",
        );
        const refund = h.action === "PAYMENT_REFUNDED";
        const title =
          refund && h.changes?.settlement_status === "PENDING"
            ? "Refund requested"
            : refund && h.changes?.settlement_status === "FAILED"
              ? "Refund failed"
              : human(h.action);
        return (
          <View key={h.id} style={{ flexDirection: "row", gap: 12 }}>
            <View style={{ width: 32, alignItems: "center" }}>
              <View
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 10,
                  backgroundColor: colors["surface-soft"],
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <History size={15} color={colors["text-muted"]} />
              </View>
              <View
                style={{
                  flex: 1,
                  width: 1,
                  backgroundColor: colors.border,
                  marginTop: 4,
                }}
              />
            </View>
            <View
              style={{
                flex: 1,
                gap: 8,
                paddingBottom: 20,
                borderBottomWidth: 1,
                borderColor: colors.border,
              }}
            >
              <Label style={{ fontFamily: fonts.semibold, fontSize: 14 }}>
                {t(title)}
              </Label>
              <Muted style={{ fontSize: 12 }}>
                {h.actor
                  ? `${h.actor.first_name} ${h.actor.last_name ?? ""}`
                  : t("System or removed user")}{" "}
                ·{" "}
                {new Date(h.changed_at).toLocaleString(locale, {
                  timeZone: b.branch_timezone_snapshot,
                })}
              </Muted>
              {h.from_status || h.to_status ? (
                <View
                  style={{
                    flexDirection: "row",
                    flexWrap: "wrap",
                    gap: 8,
                    alignItems: "center",
                  }}
                >
                  <StatusBadge status={h.from_status ?? "New"} />
                  <Muted>→</Muted>
                  <StatusBadge status={h.to_status ?? "No status"} />
                </View>
              ) : null}
              {h.reason ? (
                <Muted>
                  {t("Reason")}: {h.reason}
                </Muted>
              ) : null}
              {changes.length ? (
                <>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ expanded: expanded === h.id }}
                    onPress={() => setExpanded(expanded === h.id ? null : h.id)}
                    style={{
                      flexDirection: "row",
                      gap: 6,
                      alignItems: "center",
                    }}
                  >
                    <Label
                      style={{ fontSize: 12, color: colors["text-muted"] }}
                    >
                      {t("Event details")}
                    </Label>
                    <ChevronDown size={14} color={colors["text-muted"]} />
                  </Pressable>
                  {expanded === h.id ? (
                    <View onLayout={(event) => setHistoryWidth(event.nativeEvent.layout.width)} style={{ flexDirection: "row", flexWrap: "wrap", gap: 16, borderTopWidth: 1, borderColor: colors.border, paddingTop: 12 }}>
                    {changes.map(([k, v]) => (
                        <View key={k} style={{ gap: 3, width: historyWidth >= 440 * fontScale ? (historyWidth - 16) / 2 : "100%", minWidth: 0 }}>
                          <Muted style={{ fontSize: 11 }}>{t(k === "change" ? "Change type" : human(k))}</Muted>
                          <Label style={{ fontSize: 12 }}>
                            {historyValue(
                              k,
                              v,
                              b.currency,
                              b.branch_timezone_snapshot,
                              locale,
                              t,
                            )}
                          </Label>
                        </View>
                      ))}
                    </View>
                  ) : null}
                </>
              ) : null}
            </View>
          </View>
        );
      })}
    </BookingSection>
  );
}
function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View
      style={{ flexDirection: "row", justifyContent: "space-between", gap: 16 }}
    >
      <Muted style={{ flex: 1, fontSize: 13 }}>{label}</Muted>
      <Label style={{ flex: 1, textAlign: "right", fontSize: 13 }}>
        {value}
      </Label>
    </View>
  );
}
export function BookingTerms({ booking: b }: { booking: BookingDetail }) {
  const t = useT(),
    locale = usePreferences((s) => s.locale),
    { colors } = useTheme(),
    [open, setOpen] = useState(false);
  const money = (n: number) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: b.currency,
    }).format(n / 100);
  return (
    <View
      style={{
        gap: 12,
        borderTopWidth: 1,
        borderColor: colors.border,
        paddingTop: 16,
      }}
    >
      <Fact label={t("Timing")} value={t(human(b.payment_timing))} />
      <Fact
        label={t("Method at booking")}
        value={t(b.payment_method ? human(b.payment_method) : "Not recorded")}
      />
      <Fact label={t("Status")} value={t(human(b.payment_status))} />
      <Fact
        label={t("Booking guarantee")}
        value={t(
          b.card_guarantee_satisfied_at
            ? "Guaranteed by an authorized card"
            : b.card_guarantee_required_snapshot
              ? "Waiting for required card authorization"
              : "No card guarantee",
        )}
      />
      {b.customer_payment_policy_snapshot ? (
        <>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: open }}
            onPress={() => setOpen(!open)}
            style={{
              flexDirection: "row",
              gap: 8,
              alignItems: "center",
              paddingVertical: 8,
            }}
          >
            <Label style={{ flex: 1, fontFamily: fonts.medium }}>
              {t("Customer booking policy")}
            </Label>
            <ChevronDown size={16} color={colors["text-muted"]} />
          </Pressable>
          {open ? (
            <>
              <Fact
                label={t("Mode")}
                value={t(human(b.customer_payment_policy_snapshot.mode))}
              />
              <Fact
                label={t("Resolved from")}
                value={t(
                  b.customer_payment_policy_source?.level
                    ? human(b.customer_payment_policy_source.level)
                    : "Not recorded",
                )}
              />
              <Fact
                label={t("Required when booked")}
                value={money(b.required_payment_cents_snapshot)}
              />
              <Fact
                label={t("Customer checkout tips")}
                value={t(
                  b.tips_allowed_snapshot &&
                    b.customer_payment_policy_snapshot.allow_tips
                    ? "Allowed, customer chooses"
                    : "Not offered",
                )}
              />
              <Fact
                label={t("Policy version")}
                value={b.customer_payment_policy_version ?? t("Not recorded")}
              />
              <Fact
                label={t("Customer terms")}
                value={
                  b.customer_terms_accepted_at
                    ? t("{{version}} accepted {{date}}", { version: b.customer_terms_version ?? t("Version not recorded"), date: new Date(b.customer_terms_accepted_at).toLocaleString(locale, { timeZone: b.branch_timezone_snapshot, dateStyle: "medium", timeStyle: "short" }) })
                    : t("Not accepted through customer checkout")
                }
              />
            </>
          ) : null}
        </>
      ) : null}
    </View>
  );
}
export function BookingOutcome({ booking: b }: { booking: BookingDetail }) {
  const t = useT(),
    locale = usePreferences((s) => s.locale);
  const money = (n: number) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: b.currency,
    }).format(n / 100);
  if (!["CANCELLED", "NO_SHOW"].includes(b.status)) return null;
  return (
    <BookingSection
      title={t(b.status === "CANCELLED" ? "Cancellation" : "No-show")}
      description={t(
        b.status === "CANCELLED"
          ? "Recorded cancellation decision and fee outcome."
          : "Fee decision captured when this status was recorded.",
      )}
    >
      {b.status === "CANCELLED" ? (
        <>
          <Fact
            label={t("Cancelled")}
            value={
              b.cancelled_at
                ? new Date(b.cancelled_at).toLocaleString(locale, {
                    timeZone: b.branch_timezone_snapshot,
                  })
                : t("Not recorded")
            }
          />
          <Fact
            label={t("Initiator")}
            value={t(
              b.cancellation_initiator
                ? human(b.cancellation_initiator)
                : "Not recorded",
            )}
          />
        </>
      ) : null}
      <Fact
        label={t("Policy fee")}
        value={money(
          b.policy_fee_before_deposit_credit_cents || b.cancellation_fee_cents,
        )}
      />
      {b.deposit_retained_cents > 0 ? (
        <Fact
          label={t("Deposit retained")}
          value={money(b.deposit_retained_cents)}
        />
      ) : null}
      {b.deposit_cancellation_credit_cents > 0 ? (
        <Fact
          label={t("Deposit credit")}
          value={`−${money(b.deposit_cancellation_credit_cents)}`}
        />
      ) : null}
      {b.deposit_refund_due_cents > 0 ? (
        <Fact
          label={t("Deposit refund due")}
          value={money(b.deposit_refund_due_cents)}
        />
      ) : null}
      <Fact
        label={t("Additional fee")}
        value={money(b.cancellation_fee_cents)}
      />
      <Fact
        label={t("Total customer cost")}
        value={money(b.deposit_retained_cents + b.cancellation_fee_cents)}
      />
      {b.status === "CANCELLED" ? (
        <Fact
          label={t("Waived")}
          value={t(b.cancellation_fee_waived ? "Yes" : "No")}
        />
      ) : (
        <Fact
          label={t("Collection")}
          value={t(
            b.cancellation_fee_cents > 0
              ? "Tracked in payment activity"
              : "No additional fee due",
          )}
        />
      )}
      {b.cancellation_reason ? (
        <Muted>
          {t("Reason")}: {b.cancellation_reason}
        </Muted>
      ) : null}
    </BookingSection>
  );
}
