import { SheetPresence } from "./SheetPresence";
import { View } from "react-native";
import { Plus } from "lucide-react-native";
import { fonts, useTheme } from "../design/theme";
import { BookingTimeline } from "./bookings/BookingPanels";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, Label, Muted, Button } from "./ui";
import { Sheet } from "./Sheet";
import { Field } from "./Field";
import { CheckField } from "./WorkflowControls";
import { Pagination } from "./ListControls";
import { ActionFeedback } from "./ActionFeedback";
import { useWorkspaceAction } from "../hooks/useWorkspaceAction";
import { api, errorText } from "../lib/session";
import { permits, useOrganization } from "../lib/organizations";
import { useT } from "../lib/i18n";
import { usePreferences } from "../lib/preferences";
import type { BookingDetail } from "../types/booking.types";
import type { EffectiveServiceAddon } from "../types/service.types";
export function BookingExtras({
  booking: b,
  inline = false,
}: {
  booking: BookingDetail;
  inline?: boolean;
}) {
  const Container = inline ? View : Card;
  const { colors } = useTheme();
  const action = useWorkspaceAction(["UPDATE_BOOKING"]),
    org = action.org,
    t = useT(),
    locale = usePreferences((s) => s.locale);
  const [open, setOpen] = useState(false),
    [ids, setIds] = useState<string[]>([]),
    [reason, setReason] = useState(""),
    [confirmed, setConfirmed] = useState(false),
    [closing, setClosing] = useState(false),
    [conflict, setConflict] = useState(false);
  const addons = useQuery({
    queryKey: ["org", org.id, "booking-addons", b.id],
    enabled: open && permits(org, ["VIEW_SERVICES"]),
    queryFn: async ({ signal }) =>
      (
        await api.get<EffectiveServiceAddon[]>(
          `/orgs/${org.id}/services/${b.service_id}/addons`,
          {
            params: { branch_id: b.branch_id, worker_id: b.worker_id },
            signal,
          },
        )
      ).data,
  });
  const options = (addons.data ?? []).filter(
    (a) => !b.addons.some((x) => x.service_addon_id === a.id),
  );
  const selected = options.filter((a) => ids.includes(a.id)),
    money = (c: number) =>
      new Intl.NumberFormat(locale, {
        style: "currency",
        currency: b.currency,
      }).format(c / 100);
  const canAdd = action.allowed && permits(org, ["VIEW_SERVICES"]) && !b.class_session_id && !["CANCELLED", "NO_SHOW", "COMPLETED"].includes(b.status);
  return (
    <>
      {b.addons.length > 0 || canAdd ? (
        <Container style={{ gap: 12, ...(inline ? { borderTopWidth: 1, borderColor: colors.border, paddingTop: 16 } : {}) }}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
            <Muted style={{ fontSize: 12, fontFamily: fonts.semibold, textTransform: "uppercase", flex: 1 }}>{t("Selected add-ons")}</Muted>
            {canAdd ? <Button size="sm" variant="outline" label={t("Add extras")} leading={<Plus size={16} color={colors.text} />} onPress={() => setOpen(true)} /> : null}
          </View>
          {!b.addons.length ? <Muted>{t("No extras selected.")}</Muted> : null}
          {b.addons.map((a) => (
            <View key={a.id} style={{ flexDirection: "row", justifyContent: "space-between", gap: 12 }}>
              <View style={{ flex: 1, gap: 2 }}>
                <Label style={{ fontSize: 14, fontFamily: fonts.medium }}>{a.name_snapshot}</Label>
                <Muted style={{ fontSize: 12 }}>+{t("{{minutes}} min", { minutes: a.duration_minutes })}{a.description_snapshot ? ` · ${a.description_snapshot}` : ""}</Muted>
              </View>
              <Label style={{ fontSize: 14, fontFamily: fonts.semibold }}>+{money(a.price_cents)}</Label>
            </View>
          ))}
        </Container>
      ) : null}
      <SheetPresence>{open ? (
        <Sheet
          title={t("Add extras")}
          busy={action.busy}
          onClose={() => setOpen(false)}
        >
          <Muted>
            {t(
              "The appointment length and balance update immediately. Payments already collected are kept, and no card is charged automatically.",
            )}
          </Muted>
          {addons.error ? (
            <Label>
              {errorText(addons.error, t("Unable to load. Try again."))}
            </Label>
          ) : null}
          {options.map((a) => (
            <CheckField
              key={a.id}
              label={`${a.name} · ${a.duration_minutes} ${t("minutes")} · ${money(a.price_cents)}`}
              value={ids.includes(a.id)}
              onChange={(yes) => {
                setIds((current) =>
                  yes
                    ? [...current, a.id]
                    : current.filter((id) => id !== a.id),
                );
                setConfirmed(false);
              }}
              disabled={action.busy || action.uncertain}
            />
          ))}
          <Label>
            {t("Added duration")}:{" "}
            {selected.reduce((n, a) => n + a.duration_minutes, 0)}{" "}
            {t("minutes")}
          </Label>
          <Label>
            {t("Added price")}:{" "}
            {money(selected.reduce((n, a) => n + a.price_cents, 0))}
          </Label>
          <Field
            label={t("Reason")}
            value={reason}
            onChangeText={setReason}
            maxLength={500}
          />
          <CheckField
            label={t("Allow extending beyond closing hours")}
            value={closing}
            onChange={setClosing}
          />
          <CheckField
            label={t("Allow overlapping this customer's other bookings")}
            value={conflict}
            onChange={setConflict}
          />
          <CheckField
            label={t(
              "I confirm these extras and the updated duration and price.",
            )}
            value={confirmed}
            onChange={setConfirmed}
          />
          <ActionFeedback action={action} />
          <Button
            label={t("Add extras")}
            loading={action.busy}
            disabled={
              !confirmed ||
              !selected.length ||
              reason.trim().length < 3 ||
              action.uncertain ||
              addons.isFetching ||
              !!addons.error
            }
            onPress={() =>
              void action
                .run(() =>
                  api.post(`/orgs/${org.id}/bookings/${b.id}/addons`, {
                    addon_ids: ids,
                    reason: reason.trim(),
                    confirmation: true,
                    allow_closing_override: closing,
                    allow_customer_conflict: conflict,
                    override_reason: closing || conflict ? reason.trim() : null,
                  }),
                )
                .then((result) => {
                  if (result) {
                    setOpen(false);
                    setIds([]);
                    setConfirmed(false);
                  }
                })
            }
          />
        </Sheet>
      ) : null}</SheetPresence>
      {!inline ? (
        <>
          <BookingIntake bookingId={b.id} />
          <BookingTimeline booking={b} />
        </>
      ) : null}
    </>
  );
}
type Submission = {
  id: string;
  created_at: string;
  reviewed_at: string | null;
  withdrawal_requested_at: string | null;
  withdrawal_reviewed_at: string | null;
  answers: Record<string, string | boolean>;
};
export function BookingIntake({ bookingId }: { bookingId: string }) {
  const org = useOrganization((s) => s.organization)!,
    t = useT(),
    [open, setOpen] = useState(false),
    [page, setPage] = useState(1),
    action = useWorkspaceAction(["REVIEW_INTAKE"]);
  const base = `/orgs/${org.id}/bookings/${bookingId}`,
    canView = permits(org, ["VIEW_INTAKE"]);
  const status = useQuery({
    queryKey: ["org", org.id, "intake-status", bookingId],
    queryFn: async ({ signal }) =>
      (
        await api.get<{ status: string; title: string }>(
          base + "/intake-status",
          { signal },
        )
      ).data,
  });
  const answers = useQuery({
    queryKey: ["org", org.id, "intake-answers", bookingId, page],
    enabled: open && canView,
    gcTime: 0,
    queryFn: async ({ signal }) =>
      (
        await api.get<{
          submission: Submission | null;
          history: Submission[];
          total: number;
          version: {
            revision: number;
            description: string;
            fields: { id: string; label: string }[];
          } | null;
        }>(base + "/intake", { params: { page }, signal })
      ).data,
  });
  if (status.data?.status === "NOT_REQUIRED") return null;
  return (
    <Card>
      <Label>{t("Intake & consent forms")}</Label>
      <Muted>
        {status.data?.title} · {t(status.data?.status ?? "Loading…")}
      </Muted>
      {canView ? (
        <Button
          variant="outline"
          label={t(open ? "Hide answers" : "View answers")}
          onPress={() => setOpen(!open)}
        />
      ) : (
        <Muted>{t("Answers require separate intake permission.")}</Muted>
      )}
      {status.error || answers.error ? (
        <>
          <Button
            label={t("Refresh")}
            onPress={() => {
              void status.refetch();
              if (open && canView) void answers.refetch();
            }}
          />
          <Label>
            {errorText(
              status.error ?? answers.error,
              t("Unable to load. Try again."),
            )}
          </Label>
        </>
      ) : null}
      {open && canView && answers.data ? (
        <>
          <Label>
            {t("Version")}: {answers.data.version?.revision}
          </Label>
          {answers.data.history.map((s) => (
            <Card key={s.id}>
              <Muted>{new Date(s.created_at).toLocaleString()}</Muted>
              {s.withdrawal_requested_at ? (
                <>
                  <Label>
                    {t(
                      "Withdrawal requested. Do not treat this consent as current.",
                    )}
                  </Label>
                  {action.allowed && !s.withdrawal_reviewed_at ? (
                    <Button
                      label={t("Acknowledge withdrawal request")}
                      loading={action.busy}
                      disabled={action.uncertain}
                      onPress={() =>
                        void action.run(() =>
                          api.post(base + "/intake/withdrawal/review", {
                            submission_id: s.id,
                          }),
                        )
                      }
                    />
                  ) : null}
                </>
              ) : null}
              {answers.data!.version?.fields.map((f) => (
                <Label key={f.id}>
                  {f.label}:{" "}
                  {typeof s.answers[f.id] === "boolean"
                    ? t(s.answers[f.id] ? "Yes" : "No")
                    : String(s.answers[f.id] ?? "—")}
                </Label>
              ))}
            </Card>
          ))}
          <Pagination
            page={page}
            hasMore={page * 10 < answers.data.total}
            busy={answers.isFetching}
            onChange={setPage}
            onRefresh={() => void answers.refetch()}
          />
          {page === 1 &&
          action.allowed &&
          answers.data.submission &&
          !answers.data.submission.reviewed_at &&
          !answers.data.submission.withdrawal_requested_at ? (
            <Button
              label={t("Mark latest submission reviewed")}
              loading={action.busy}
              disabled={action.uncertain}
              onPress={() =>
                void action.run(() =>
                  api.post(base + "/intake/review", {
                    submission_id: answers.data!.submission!.id,
                  }),
                )
              }
            />
          ) : null}
        </>
      ) : null}
      <ActionFeedback action={action} />
    </Card>
  );
}
