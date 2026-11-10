import { enrollmentSessionLabel } from "../lib/enrollmentPresentation";
import { useState } from "react";
import { Pressable, View } from "react-native";
import { router } from "expo-router";
import { fonts, useTheme } from "../design/theme";
import { useT } from "../lib/i18n";
import { usePreferences } from "../lib/preferences";
import { permits, useOrganization } from "../lib/organizations";
import { Button, Label, Muted } from "./ui";
import { EnrollmentActions } from "./EnrollmentActions";
import { EnrollmentReview } from "./EnrollmentReview";
import { SheetPresence } from "./SheetPresence";
import type { ClassEnrollment } from "../types/class-enrollment.types";
export function EnrollmentDirectoryRow({enrollment: e, first, disabled = false, onRetry}: {enrollment: ClassEnrollment; first: boolean; disabled?: boolean; onRetry?: () => void}) {
  const t = useT(), {colors} = useTheme(), locale = usePreferences(s => s.locale), org = useOrganization(s => s.organization)!;
  const [review, setReview] = useState<string | null>(null);
  const canManage = permits(org, ["MANAGE_BILLING"]);
  return <View style={{paddingHorizontal: 16, paddingVertical: 12, gap: 12, borderTopWidth: first ? 0 : 1, borderColor: colors.border}}>
    <Pressable accessibilityRole="button" accessibilityLabel={[t("Enrollment details"),[e.customer.first_name,e.customer.last_name].filter(Boolean).join(" "),e.service.name,t(e.status)].join(" · ")} onPress={() => router.push({pathname: "/enrollment/[id]", params:{id:e.id}})} style={{gap: 4}}>
      <Label style={{fontFamily: fonts.bold, fontSize: 14, lineHeight: 20}}>{e.customer.first_name} {e.customer.last_name}</Label>
      <Muted style={{fontSize: 12, lineHeight: 16}}>{e.service.name} · {e.series?.name ?? t(e.billing_mode)} · {t(e.status)}</Muted>
    </Pressable>
    <View style={{gap: 2}}><Label style={{fontFamily: fonts.bold, fontSize: 14, lineHeight: 20}}>{t("{{amount}} due", {amount: new Intl.NumberFormat(locale,{style:"currency",currency:e.currency}).format(e.balance_cents / 100)})}</Label>
      <Muted style={{fontSize: 12, lineHeight: 16}}>{e.cancel_at_cycle_end ? t("Cancels at cycle end") : e.billing_mode === "COURSE" ? t("Fixed course") : e.credits_granted == null ? t("Unlimited visits") : t("Visits left: {{count}}",{count: Math.max(0,e.credits_granted-e.credits_used-e.refunded_visits)})}</Muted>
    </View>
    {e.payment_due_at && e.status === "PENDING" ? <Muted style={{fontSize: 12}}>{t("Payment deadline")}: {new Intl.DateTimeFormat(locale,{dateStyle:"medium",timeStyle:"short",timeZone:e.branch.timezone}).format(new Date(e.payment_due_at))}</Muted> : null}
    {e.course_refund_review_required ? <Muted>{t("The business needs to review the adjustment for a cancelled course session.")}</Muted> : null}
    {canManage ? e.course_cancellation_adjustments?.filter(a=>a.requires_review).map(a=><Button key={a.session_id} size="sm" variant="secondary" label={t("Review cancelled session")+" · "+enrollmentSessionLabel(e,a.session_id,locale)} disabled={disabled} onPress={()=>{if(!disabled)setReview(a.session_id)}} />) : null}
    {e.course_refunds_due.length ? <Muted>{t("Cancelled course sessions awaiting refund: {{count}}",{count:e.course_refunds_due.length})}</Muted> : null}
    <EnrollmentActions enrollment={e} compact disabled={disabled} onRetry={onRetry} />
    <SheetPresence>{review ? <EnrollmentReview enrollment={e} sessionId={review} disabled={disabled} onRetry={onRetry} onClose={()=>setReview(null)} /> : null}</SheetPresence>
  </View>;
}
