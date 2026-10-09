import { View } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { Label, Muted } from "../ui";
import { fonts, useTheme } from "../../design/theme";
import { api, useSession } from "../../lib/session";
import { useOrganization } from "../../lib/organizations";
import { usePreferences } from "../../lib/preferences";
import { useT } from "../../lib/i18n";
import { bookingPaymentSummary } from "../../lib/bookingPaymentSummary";
import type { Booking, BookingDetail } from "../../types/booking.types";
import type { BookingPaymentLedger, BookingTaxPreview } from "../../types/booking-payment.types";

export function BookingPaymentSummary({ booking, ledger, worker }: { booking: Booking; ledger?: BookingPaymentLedger; worker: boolean }) {
  const { colors } = useTheme(), t = useT();
  const locale = usePreferences(s => s.locale);
  const userId = useSession(s => s.user?.id);
  const access = useOrganization();
  const org = worker ? access.workerOrganization : access.organization;
  const service = !["CANCELLED", "NO_SHOW"].includes(booking.status);
  const tax = useQuery({
    queryKey: [worker ? "worker" : "org", org?.id, userId, "booking-tax-preview", booking.id],
    queryFn: async ({ signal }) => (await api.get<BookingTaxPreview>(`/${worker ? "worker" : "orgs"}/${org!.id}/bookings/${encodeURIComponent(booking.id)}/payment-preview`, { signal })).data,
    enabled: !!org && !!ledger && service && (!worker || !!access.workerOrganization?.permissions.includes("SEND_OWN_PAYMENT_LINK")),
    staleTime: 30_000,
    retry: false,
  });
  if (!ledger) return <Muted>{t("Amount due")}: —</Muted>;
  const s = bookingPaymentSummary(booking, ledger, tax.data);
  const money = (cents: number) => new Intl.NumberFormat(locale, { style: "currency", currency: booking.currency }).format(cents / 100);
  const addons = (booking as Partial<BookingDetail>).addons?.reduce((total, addon) => total + addon.price_cents, 0) ?? 0;
  const row = (label: string, value: string, strong = false, divider = false) => (
    <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 16, ...(divider ? { borderTopWidth: 1, borderColor: colors.border, paddingTop: 8 } : {}) }}>
      <Muted style={{ flex: 1, fontSize: 14, ...(strong ? { fontFamily: fonts.semibold, color: colors.text } : {}) }}>{t(label)}</Muted>
      <Label style={{ flexShrink: 1, textAlign: "right", fontSize: 14, fontFamily: strong ? fonts.semibold : fonts.medium }}>{value}</Label>
    </View>
  );
  return <View style={{ padding: 12, gap: 8, borderRadius: 8, backgroundColor: colors["surface-soft"] }}>
    {s.service && booking.class_enrollment_id ? row("Enrollment", t("Covered by enrollment")) : null}
    {s.service && !booking.class_enrollment_id ? <>
      {row("Service", money(Math.max(0, booking.price_cents - addons)))}
      {addons > 0 ? row("Add-ons", money(addons)) : null}
      {row(s.estimated ? "Tax (recorded + estimated)" : "Tax", tax.isFetching && booking.tax_cents === 0 ? t("Calculating...") : tax.isError && booking.tax_cents === 0 ? t("Calculated at payment") : money(s.tax))}
      {booking.deposit_cents > 0 ? row("Deposit", money(booking.deposit_cents)) : null}
    </> : null}
    {row(s.estimated ? "Estimated service total" : s.service ? booking.class_enrollment_id ? "Additional charges" : "Service total" : booking.status === "NO_SHOW" ? "No-show fee" : "Cancellation fee", money(s.total), true, s.service)}
    {s.estimated ? <Muted style={{ fontSize: 12 }}>{t("Stripe Tax estimate for the remaining balance. Final tax is recalculated when payment starts.")}</Muted> : null}
    {tax.isError && s.service && s.expecting ? <Muted style={{ fontSize: 12 }}>{t("Tax is not available in advance and will be calculated when online payment starts.")}</Muted> : null}
    {s.tips > 0 ? <>{row("Subtotal", money(s.charged - s.tips))}{row("Tip", money(s.tips))}{row("Total charged", money(s.charged))}</> : row("Charged", money(s.charged))}
    {s.refunded > 0 ? row("Refunded", `−${money(s.refunded)}`) : null}
    {s.refundedTips > 0 ? row("Tip refunded", money(s.refundedTips)) : null}
    {s.pendingRefund > 0 ? row("Refund pending", money(s.pendingRefund)) : null}
    {row("Customer paid after refunds", money(s.netPaid), true, true)}
    {s.remaining > 0 ? row(s.estimated ? "Estimated remaining owed" : "Remaining owed", money(s.remaining), true) : null}
    {s.status === "REFUNDED" ? <Muted style={{ fontSize: 12 }}>{t("Fully refunded — nothing is currently owed.")}</Muted> : null}
  </View>;
}
