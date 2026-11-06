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
      ).data.items[0],
  });
  const e = q.data;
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
      ) : q.isPending ? (
        <LoadingState />
      ) : !e ? (
        <EmptyState title={t("No results found.")} />
      ) : (
        <>
          <Card>
            <StatusBadge status={e.status} />
            <Muted>{t(e.billing_mode)}</Muted>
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
          {permits(org, ["MANAGE_BILLING"])
            ? e.course_cancellation_adjustments
                ?.filter((a) => a.requires_review)
                .map((a) => (
                  <Button
                    key={a.session_id}
                    variant="outline"
                    label={t("Review cancelled session")+" · "+enrollmentSessionLabel(e,a.session_id,locale)}
                    onPress={() => setReview(a.session_id)}
                  />
                ))
            : null}
          <EnrollmentActions key={`actions:${e.id}`} enrollment={e} />
          <RelatedBookings key={`bookings:${e.id}`} enrollmentId={e.id} />
          <Label style={{ fontWeight: "700" }}>{t("Transactions")}</Label>
          {e.transactions.map((x) => (
            <Card key={x.id}>
              <Label>
                {t(x.type)} · {money(x.amount_cents)}
              </Label>
              <Muted>
                {t(x.method)} · {t(x.settlement_status)}
              </Muted>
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
              onClose={() => setReview(null)}
            />
          ) : null}</SheetPresence>
        </>
      )}
    </Screen>
  );
}
