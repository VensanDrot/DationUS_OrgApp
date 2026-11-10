import { enrollmentSessionLabel } from "../../lib/enrollmentPresentation";
import { EnrollmentReview as Review } from "../../components/EnrollmentReview";
import { SheetPresence } from "../../components/SheetPresence";
import { PageBackLink } from "../../components/PageBackLink";
import { EnrollmentActions } from "../../components/EnrollmentActions";
import { RelatedBookings } from "../../components/RelatedBookings";
import { StatusBadge } from "../../components/StatusBadge";
import { LoadingState } from "../../components/LoadingState";
import { useState } from "react";
import { useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { OrganizationGate } from "../../components/OrganizationGate";
import { Screen, Card, Label, Muted, Button } from "../../components/ui";
import {
  PageHeader,
  ErrorState,
  EmptyState,
} from "../../components/PageElements";
import { api, errorText } from "../../lib/session";
import { useOrganization, permits } from "../../lib/organizations";
import { useT } from "../../lib/i18n";
import { usePreferences } from "../../lib/preferences";
import type {
  ClassEnrollmentList,
} from "../../types/class-enrollment.types";
export default function Page() {
  const { id } = useLocalSearchParams<{ id: string }>(),
    org = useOrganization((s) => s.organization);
  return (
    <OrganizationGate permissions={["VIEW_BILLING"]}>
      <Content key={`${org?.id}:${id}`} id={id} />
    </OrganizationGate>
  );
}
function Content({ id }: { id: string }) {
  const org = useOrganization((s) => s.organization)!,
    t = useT(),
    locale = usePreferences((s) => s.locale),
    [review, setReview] = useState<string | null>(null);
  const q = useQuery({
    queryKey: ["org", org.id, "enrollment", id],
    queryFn: async ({ signal }) =>
      (
        await api.get<ClassEnrollmentList>(
          `/orgs/${org.id}/class-enrollments`,
          { params: { enrollment_id: id, page: 1, page_size: 1 }, signal },
        )
      ).data.items[0] ?? null,
  });
  const status = (q.error as { response?: { status?: number } } | null)?.response?.status;
  const e = status === 401 || status === 403 || status === 404 ? undefined : q.data;
  const money = (c: number) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: e?.currency ?? "USD",
    }).format(c / 100);
  return (
    <Screen
      onRefresh={
        review
          ? undefined
          : () => {
              void q.refetch();
            }
      }
      refreshing={q.isRefetching}
    >
      <PageBackLink href="/classes" label="Classes" />
      <PageHeader
        title={e?.service.name ?? t("Enrollment")}
        description={
          e
            ? `${e.customer.first_name} ${e.customer.last_name ?? ""} · ${e.branch.name}`
            : undefined
        }
        actions={
          <Button
            variant="outline"
            label={t("Refresh")}
            onPress={() => {
              void q.refetch();
            }}
            loading={q.isFetching}
            disabled={!!review}
          />
        }
      />
      {q.error ? (
        <ErrorState
          message={errorText(q.error, t("Unable to load. Try again."))}
          onRetry={() => {
            void q.refetch();
          }}
        />
      ) : null}
      {q.isPending ? (
        <LoadingState />
      ) : !e && !q.error ? (
        <EmptyState title={t("No results found.")} />
      ) : e ? (
        <>
          <Card>
            <StatusBadge status={e.status} />
            <Muted>{t(e.billing_mode)}</Muted>
            <Muted>{e.cancel_at_cycle_end
              ? t("Cancels at cycle end")
              : e.billing_mode === "COURSE"
                ? t("Fixed course")
                : e.credits_granted == null
                  ? t("Unlimited visits")
                  : t("Visits left: {{count}}", { count: Math.max(0, e.credits_granted - e.credits_used - e.refunded_visits) })}</Muted>
            <Label>
              {t("Paid")}: {money(e.paid_cents)}
            </Label>
            <Label>
              {t("Refunded")}: {money(e.refunded_cents)}
            </Label>
            <Label>
              {t("Balance")}: {money(e.balance_cents)}
            </Label>
            {e.payment_due_at ? (
              <Muted>
                {t("Payment deadline")}:{" "}
                {new Intl.DateTimeFormat(locale, {
                  dateStyle: "medium",
                  timeStyle: "short",
                  timeZone: e.branch.timezone,
                }).format(new Date(e.payment_due_at))}
              </Muted>
            ) : null}
          </Card>
          {e.course_refund_review_required ? <Muted>{t("The business needs to review the adjustment for a cancelled course session.")}</Muted> : null}
          {e.course_refunds_due?.length ? <Muted>{t("Cancelled course sessions awaiting refund: {{count}}", { count: e.course_refunds_due.length })}</Muted> : null}
          {permits(org, ["MANAGE_BILLING"])
            ? e.course_cancellation_adjustments
                ?.filter((a) => a.requires_review)
                .map((a) => (
                  <Button
                    key={a.session_id}
                    variant="outline"
                    label={t("Review cancelled session")+" · "+enrollmentSessionLabel(e,a.session_id,locale)}
                    disabled={!!q.error}
                    onPress={() => { if (!q.error) setReview(a.session_id); }}
                  />
                ))
            : null}
          <EnrollmentActions key={`actions:${e.id}`} enrollment={e} disabled={!!q.error} onRetry={() => void q.refetch()} />
          <RelatedBookings key={`bookings:${e.id}`} enrollmentId={e.id} />
          <Label style={{ fontWeight: "700" }}>{t("Transactions")}</Label>
          {e.transactions.map((x) => (
            <Card key={x.id}>
              <Label>
                {x.type === "REFUND" ? t("Refund") : x.channel === "ONLINE_CHECKOUT" && x.provider === "STRIPE" ? "Stripe" : t(x.method)} · {money(x.amount_cents)}
              </Label>
              {x.type === "REFUND" || x.settlement_status !== "SUCCEEDED" ? <Muted>
                {x.type === "REFUND"
                  ? t(x.settlement_status === "FAILED" ? "Refund failed" : x.settlement_status === "SUCCEEDED" ? "Refund completed" : "Refund pending")
                  : t(x.settlement_status.toLowerCase())}
              </Muted> : null}
              <Muted>
                {new Intl.DateTimeFormat(locale, {
                  dateStyle: "medium",
                  timeStyle: "short",
                  timeZone: e.branch.timezone,
                }).format(new Date(x.created_at))}
              </Muted>
              {x.note ? <Muted>{x.note}</Muted> : null}
            </Card>
          ))}
          <SheetPresence>{review ? (
            <Review
              enrollment={e}
              sessionId={review}
              disabled={!!q.error}
              onRetry={() => void q.refetch()}
              onClose={() => setReview(null)}
            />
          ) : null}</SheetPresence>
        </>
      ) : null}
    </Screen>
  );
}
