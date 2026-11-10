import { isAxiosError } from "axios";
import { SheetPresence } from "./SheetPresence";
import { LocalValidationError } from "../lib/validationError";
import { useState } from "react";
import { View } from "react-native";
import { ShieldCheck, TriangleAlert, RefreshCw } from "lucide-react-native";
import { fonts, useTheme } from "../design/theme";
import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { api, errorText } from "../lib/session";
import { useOrganization, permits } from "../lib/organizations";
import { useT } from "../lib/i18n";
import { parseUsd } from "../lib/money";
import { Card, Label, Muted, Button } from "./ui";
import { FormSheet } from "./FormSheet";
import { Sheet } from "./Sheet";
import { LoadingState } from "./LoadingState";
import { ErrorState } from "./PageElements";
import { RowLink } from "./ListControls";
import type {
  StripeReconciliationState,
  StripeRefundReconciliationPreview,
} from "../types/stripe-reconciliation.types";
export function StripeReconciliation() {
  const t = useT(),
    org = useOrganization((s) => s.organization)!,
    [action, setAction] = useState<{
      type: "scan" | "acknowledge" | "refund";
      eventId?: string;
    } | null>(null),
    base = `/orgs/${org.id}/stripe/reconciliation`;
  const q = useQuery({
    queryKey: ["org", org.id, "stripe-reconciliation"],
    enabled: permits(org, ["VIEW_BILLING"], true),
    queryFn: async ({ signal }) =>
      (await api.get<StripeReconciliationState>(base, { signal })).data,
    refetchInterval: (q) => (q.state.data?.scan_in_progress ? 5000 : false),
  });
  const preview = useQuery({
    queryKey: ["org", org.id, "stripe-refund-preview", action?.eventId],
    enabled: action?.type === "refund",
    queryFn: async ({ signal }) =>
      (
        await api.get<StripeRefundReconciliationPreview>(
          `${base}/events/${encodeURIComponent(action!.eventId!)}/refund-preview`,
          { signal },
        )
      ).data,
  });
  const {colors,dark} = useTheme();
  const manage = permits(org, ["MANAGE_BILLING"], true);
  if (q.isPending) return <LoadingState />;
  const accessDenied = isAxiosError(q.error) && [401, 403].includes(q.error.response?.status ?? 0);
  const previewDenied = isAxiosError(preview.error) && [401, 403].includes(preview.error.response?.status ?? 0);
  const readBlocked = !!q.error || (action?.type === "refund" && (!!preview.error || preview.isFetching || !preview.data));
  const retryReads = () => { void q.refetch(); if (action?.type === "refund") void preview.refetch(); };
  if (q.error && (!q.data || accessDenied)) return <ErrorState message={t("Payment details unavailable")} onRetry={()=>void q.refetch()} />;
  if (!q.data?.connected) return null;
  const state=q.data, checking=state.scan_in_progress, failed=!!state.cursor?.last_error, unchecked=!state.cursor?.last_checked_at;
  const attention=state.needs_attention_count>0 || checking || failed || unchecked;
  const title=checking ? "Checking Stripe activity" : failed ? "Stripe check failed" : state.needs_attention_count>0 ? "{{count}} Stripe records need review" : unchecked ? "Stripe activity has not been checked yet" : "Stripe activity is reconciled";
  const Icon=attention?TriangleAlert:ShieldCheck;
  return (
    <Card style={{padding:16,borderRadius:12,borderColor:attention?(dark?"#92400e":"#fcd34d"):(dark?"#064e3b":"#a7f3d0"),backgroundColor:attention?(dark?"rgba(69,26,3,0.2)":"rgba(255,251,235,0.7)"):(dark?"rgba(2,44,34,0.15)":"rgba(236,253,245,0.6)"),gap:12}}>
      {q.error ? <ErrorState message={t("Payment details unavailable")} onRetry={retryReads} /> : null}
      <View style={{flexDirection:"row",gap:12,alignItems:"flex-start"}}>
        <View style={{width:32,height:32,borderRadius:8,alignItems:"center",justifyContent:"center",backgroundColor:attention?(dark?"#451a03":"#fef3c7"):(dark?"#022c22":"#d1fae5")}}><Icon size={16} color={attention?colors.warning:colors.success}/></View>
        <View style={{flex:1,gap:4}}><Label style={{fontSize:14,fontFamily:fonts.bold,minHeight:28}}>{t(title,{count:state.needs_attention_count})}</Label>
          <Muted style={{fontSize:12,lineHeight:16}}>{t("Only Stripe activity that Dation could not match automatically appears here. Normal Dation payments and refunds are already reconciled.")}</Muted>
          {checking ? <Muted style={{fontSize:12,lineHeight:16}}>{t("Reconciliation is in progress. Remaining activity will be checked on the next run.")}</Muted> : null}
          {failed && !checking ? <Label accessibilityRole="alert" style={{fontSize:12,color:colors.danger}}>{t("We couldn’t verify Stripe activity. Please try checking again.")}</Label> : null}
        </View>
      </View>
      {manage ? <Button variant="outline" size="sm" label={t("Check Stripe now")} leading={<RefreshCw size={14} color={colors["text-muted"]}/>} disabled={checking || !!q.error} onPress={()=>{if(!q.error&&!checking)setAction({type:"scan"});}} /> : null}
      {attention ? <>
              {q.data.events.map((e) => (
                <Card key={e.event_id}>
                  <Label>
                    {e.event_type} · {t(e.status)}
                  </Label>
                  <Muted>{e.error}</Muted>
                  <Muted>{new Date(e.received_at).toLocaleString()}</Muted>
                  {manage && e.can_reconcile_refund ? (
                    <Button
                      variant="outline"
                      label={t("Reconcile refund")}
                      disabled={!!q.error}
                      onPress={() =>
                        !q.error && setAction({ type: "refund", eventId: e.event_id })
                      }
                    />
                  ) : null}
                  {manage && e.can_mark_unrelated ? (
                    <Button
                      variant="outline"
                      label={t("Mark unrelated")}
                      disabled={!!q.error}
                      onPress={() =>
                        !q.error && setAction({ type: "acknowledge", eventId: e.event_id })
                      }
                    />
                  ) : null}
                </Card>
              ))}
              {q.data.disputes.filter(d=>d.needs_reconciliation).map((d) => (
                <Card key={d.provider_dispute_id}>
                  <Label>
                    {t("Dispute")} ·{" "}
                    {new Intl.NumberFormat(undefined, {
                      style: "currency",
                      currency: d.currency,
                    }).format(d.amount_cents / 100)}
                  </Label>
                  <Muted>
                    {d.status} · {d.reason}
                  </Muted>
                  {d.booking_payment && permits(org, ["VIEW_BOOKINGS"]) ? (
                    <RowLink
                      label={t("Booking details")}
                      onPress={() =>
                        router.push({
                          pathname: "/booking/[id]",
                          params: { id: d.booking_payment!.booking_id },
                        })
                      }
                    />
                  ) : null}
                </Card>
              ))}
              {q.data.payment_operations.map((o) => (
                <Card key={o.id}>
                  <Label>{t(o.status)}</Label>
                  <Muted>{o.error_message}</Muted>
                  {permits(org, ["VIEW_BOOKINGS"]) ? (
                    <RowLink
                      label={t("View payments")}
                      onPress={() =>
                        router.push({
                          pathname: "/booking/payments/[id]",
                          params: { id: o.booking_id },
                        })
                      }
                    />
                  ) : null}
                </Card>
              ))}
      </> : null}
      <SheetPresence>{action?.type === "refund" && (!preview.data || previewDenied) ? (
        <Sheet title={t("Reconcile refund")} onClose={() => setAction(null)}>
          {preview.isPending ? (
            <LoadingState />
          ) : (
            <ErrorState
              message={errorText(
                preview.error,
                t("Unable to load. Try again."),
              )}
              onRetry={retryReads}
            />
          )}
        </Sheet>
      ) : action ? (
        <FormSheet
          disabled={readBlocked}
          summary={q.error || (action.type === "refund" && preview.error) ? <ErrorState message={t("Payment details unavailable")} onRetry={retryReads} /> : undefined}
          title={
            action.type === "scan"
              ? "Run reconciliation"
              : action.type === "acknowledge"
                ? "Mark unrelated"
                : "Reconcile refund"
          }
          description={
            action.type === "refund"
              ? `${t("Record a refund already issued in Stripe. This does not send another refund.")} ${new Intl.NumberFormat(undefined, { style: "currency", currency: preview.data!.currency }).format(preview.data!.amount_cents / 100)}`
              : undefined
          }
          permissions={["MANAGE_BILLING"]}
          wide
          fields={
            action.type === "scan"
              ? []
              : [
                  ...(action.type === "refund"
                    ? [
                        {
                          key: "tip",
                          label: "Refunded tip",
                          type: "number" as const,
                          initial: "0",
                        },
                        {
                          key: "fee",
                          label: "Refunded customer fee",
                          type: "number" as const,
                          initial: "0",
                        },
                      ]
                    : []),
                  {
                    key: "reason",
                    label: "Reason",
                    required: true,
                    maxLength: 500,
                  },
                ]
          }
          onClose={() => setAction(null)}
          write={(v) => {
            if (readBlocked) throw new LocalValidationError(t("Unable to load. Try again."));
            if (action.type === "scan") return api.post(`${base}/run`);
            const reason = String(v.reason).trim();
            if (reason.length < 3)
              throw new LocalValidationError(
                t("Enter a reason of at least 3 characters."),
              );
            if (action.type === "acknowledge")
              return api.post(
                `${base}/events/${encodeURIComponent(action.eventId!)}/acknowledge`,
                { reason },
              );
            const tip = parseUsd(String(v.tip)),
              fee = parseUsd(String(v.fee)),
              p = preview.data!;
            if (
              tip === null ||
              fee === null ||
              tip > p.max_tip_cents ||
              fee > p.max_customer_fee_cents ||
              tip + fee > p.amount_cents
            )
              throw new LocalValidationError(
                t("Refund allocation exceeds the refundable amount."),
              );
            return api.post(
              `${base}/events/${encodeURIComponent(action.eventId!)}/reconcile-refund`,
              { reason, tip_cents: tip, customer_fee_cents: fee },
            );
          }}
        />
      ) : null}</SheetPresence>
    </Card>
  );
}
