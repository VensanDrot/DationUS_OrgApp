import { usePaginatedQuery } from "../hooks/usePaginatedQuery";
import { ServiceAuditHistory } from "./ServiceAuditHistory";
import { ReviewsPanel } from "./ReviewsPanel";
import {
  serviceEventPresentation,
  type ServiceHistoryRow,
} from "../lib/serviceHistory";
import { usePreferences } from "../lib/preferences";
import { useState } from "react";
import { api, errorText } from "../lib/session";
import { useOrganization } from "../lib/organizations";
import { useT } from "../lib/i18n";
import { Card, Label, Muted } from "./ui";
import { Pagination } from "./ListControls";
import { ErrorState, EmptyState } from "./PageElements";
import { LoadingState } from "./LoadingState";
export function RecordActivity(props: {kind:"customers"|"services"|"branches"|"workers";id:string;reviews?:boolean;currency?:string}) {
 if(props.kind==="services"&&!props.reviews)return <ServiceAuditHistory key={props.id} id={props.id} currency={props.currency??"USD"}/>;
 if(props.reviews&&(props.kind==="branches"||props.kind==="workers"))return <ReviewsPanel key={`${props.kind}:${props.id}`} kind={props.kind} id={props.id}/>;
 return <HistoryActivity {...props}/>;
}
function HistoryActivity({
  kind,
  id,
  reviews = false,
  currency = "USD",
}: {
  kind: "customers" | "services" | "branches" | "workers";
  id: string;
  reviews?: boolean;
  currency?: string;
}) {
  const t = useT(),
    org = useOrganization((s) => s.organization)!,
    [page, setPage] = useState(1),
    locale = usePreferences((s) => s.locale);
  const q = usePaginatedQuery({
    queryKey: ["org", org.id, kind, id, reviews ? "reviews" : "history", page],
    queryFn: async ({ signal }) =>
      (
        await api.get<{
          items: {
            actor?: ServiceHistoryRow["actor"];
            references?: ServiceHistoryRow["references"];
            id: string;
            action?: string;
            reason?: string;
            changed_at?: string;
            created_at?: string;
            submitted_at?: string;
            rating?: number;
            description?: string;
            changes?: unknown;
            booking?: {
              customer_name_snapshot: string;
              service_name_snapshot: string;
            };
          }[];
          total: number;
          pageSize: number;
          summary?: { average: number | null; count: number };
        }>(`/orgs/${org.id}/${kind}/${id}/${reviews ? "reviews" : "history"}`, {
          params: { page, pageSize: 20 },
          signal,
        })
      ).data,
  }, page, setPage, ["org", org.id, kind, id, reviews ? "reviews" : "history"]);
  return (
    <Card>
      <Label>{t(reviews ? "Reviews" : "Change history")}</Label>
      {q.isPending ? <LoadingState /> : null}
      {q.error ? (
        <ErrorState
          message={errorText(q.error, t("Unable to load. Try again."))}
          onRetry={() => void q.refetch()}
        />
      ) : null}
      {q.data?.summary ? (
        <Muted>
          {q.data.summary.average ?? "—"} / 5 · {q.data.summary.count}{" "}
          {t("Reviews")}
        </Muted>
      ) : null}
      {q.data?.items.map((r) => {
        const presentation =
          kind === "services" && !reviews
            ? serviceEventPresentation(r as ServiceHistoryRow, currency)
            : null;
        return (
          <Card key={r.id}>
            <Label>
              {reviews
                ? `${r.rating} / 5`
                : t(presentation?.label ?? r.action ?? "")}
            </Label>
            <Muted>
              {new Date(
                r.changed_at ?? r.created_at ?? r.submitted_at ?? "",
              ).toLocaleString(locale)}
            </Muted>
            {presentation ? (
              <>
                <Muted>{presentation.scope.join(" · ")}</Muted>
                <Muted>
                  {r.actor
                    ? [r.actor.first_name, r.actor.last_name]
                        .filter(Boolean)
                        .join(" ")
                    : t("System")}
                </Muted>
                {presentation.lines.map((line, i) => (
                  <Muted key={i}>
                    {t(line.label)}:{" "}
                    {line.value != null
                      ? t(line.value)
                      : `${t(line.from ?? "—")} → ${t(line.to ?? "—")}`}
                  </Muted>
                ))}
              </>
            ) : null}
            {r.booking ? (
              <Muted>
                {r.booking.customer_name_snapshot} ·{" "}
                {r.booking.service_name_snapshot}
              </Muted>
            ) : null}
            {r.description || r.reason ? (
              <Label>{r.description ?? r.reason}</Label>
            ) : null}
            {!reviews &&
            !presentation &&
            r.changes &&
            typeof r.changes === "object"
              ? Object.entries(r.changes as Record<string, unknown>).map(
                  ([key, value]) => (
                    <Muted key={key}>
                      {t(key.replace(/_/g, " "))}:{" "}
                      {typeof value === "object" && value !== null
                        ? Object.entries(value as Record<string, unknown>)
                            .map(
                              ([k, v]) =>
                                `${t(k)}: ${typeof v === "object" ? JSON.stringify(v) : String(v ?? "—")}`,
                            )
                            .join(" · ")
                        : String(value ?? "—")}
                    </Muted>
                  ),
                )
              : null}
          </Card>
        );
      })}
      {q.data && !q.data.items.length ? (
        <EmptyState title={t("No results found.")} />
      ) : null}
      <Pagination
        total={q.data?.total ?? 0}
        pageSize={20}
        page={q.displayPage}
        hasMore={!!q.data && q.displayPage * 20 < q.data.total}
        busy={q.isFetching}
        onChange={q.changePage}
        onRefresh={() => void q.refetch()}
      />
    </Card>
  );
}
