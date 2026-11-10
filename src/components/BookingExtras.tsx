import { usePaginatedQuery } from "../hooks/usePaginatedQuery";
import { LoadingState } from "./LoadingState";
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
  bookingBlocked = false,
  bookingError,
}: {
  booking: BookingDetail;
  inline?: boolean;
  bookingBlocked?: boolean;
  bookingError?: string;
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
    [conflict, setConflict] = useState(false),
    [overrideError, setOverrideError] = useState(false);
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
            {canAdd ? <Button size="sm" variant="outline" label={t("Add extras")} disabled={bookingBlocked} leading={<Plus size={16} color={colors.text} />} onPress={() => { if (bookingBlocked) return; setIds([]); setReason(""); setConfirmed(false); setClosing(false); setConflict(false); setOverrideError(false); action.clearError(); setOpen(true); }} /> : null}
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
          <Label>{b.customer_name_snapshot} · {b.service_name_snapshot}</Label>
          <Label>{t("Choose what the customer wants to add.")}</Label>
          {bookingError ? <Label accessibilityRole="alert" style={{color: colors.danger}}>{bookingError}</Label> : null}
          <Muted>
            {t(
              "The appointment length and balance update immediately. Payments already collected are kept, and no card is charged automatically.",
            )}
          </Muted>
          <Label>{t("Available extras")}</Label>
          {addons.isPending ? <LoadingState rows={2} /> : addons.error ? (
            <>
              <Label accessibilityRole="alert">
                {errorText(addons.error, t("Extras could not be loaded. Try again."))}
              </Label>
              <Button secondary label={t("Retry")} loading={addons.isFetching} onPress={() => void addons.refetch()} />
            </>
          ) : options.length === 0 ? (
            <Muted>{t("No other extras are currently available for this team member and location.")}</Muted>
          ) : null}
          {!addons.error && options.map((a) => (
            <View key={a.id} style={{ gap: 4 }}>
            <CheckField
              label={`${a.name} · ${a.duration_minutes} ${t("minutes")} · ${money(a.price_cents)}`}
              value={ids.includes(a.id)}
              onChange={(yes) => {
                setIds((current) =>
                  yes
                    ? [...current, a.id]
                    : current.filter((id) => id !== a.id),
                );
                setConfirmed(false);
                setClosing(false);
                setConflict(false);
                setOverrideError(false);
                action.clearError();
              }}
              disabled={bookingBlocked || action.busy || action.uncertain || addons.isFetching}
            />
            {a.description ? <Muted>{a.description}</Muted> : null}
            </View>
          ))}
          {selected.length > 0 && !addons.error ? <>
          <Label>
            {t("+{{minutes}} min · {{total}} min total", {
              minutes: selected.reduce((n, a) => n + a.duration_minutes, 0),
              total: b.duration_minutes + selected.reduce((n, a) => n + a.duration_minutes, 0),
            })}
          </Label>
          <Label>
            {t("Added price")}:{" "}
            {money(selected.reduce((n, a) => n + a.price_cents, 0))}
          </Label>
          </> : null}
          <Field
            label={t("Reason for adding extras")}
            required
            multiline
            editable={!bookingBlocked && !action.busy && !action.uncertain}
            value={reason}
            onChangeText={setReason}
            maxLength={500}
          />
          {(closing || conflict) && selected.length > 0 ? (
            <Card style={{ borderColor: colors.warning }}>
              {closing ? <Label accessibilityRole="alert">{t("These extras extend the appointment beyond closing. Confirm the override to continue.")}</Label> : null}
              {conflict ? <Label accessibilityRole="alert">{t("The longer appointment overlaps another booking for this customer. Confirm the override to continue.")}</Label> : null}
              <Muted>{t("Select “Add with override” to record this decision in audit history.")}</Muted>
            </Card>
          ) : null}
          <CheckField
            label={t(
              "I confirm these extras and the updated duration and price.",
            )}
            value={confirmed}
            onChange={setConfirmed}
            disabled={bookingBlocked || action.busy || action.uncertain || addons.isFetching || !!addons.error || !selected.length}
          />
          <ActionFeedback action={{ ...action, error: overrideError ? "" : action.error }} recoveryMessage={t("We could not confirm whether the extras were saved. Refresh and review the booking's selected extras. Before making another change, leave this booking page and open it again. Do not repeat extras already recorded.")} />
          <Button
            label={t(closing || conflict ? "Add with override" : "Add extras")}
            loading={action.busy}
            disabled={
              bookingBlocked ||
              !confirmed ||
              !selected.length ||
              reason.trim().length < 3 ||
              action.uncertain ||
              addons.isFetching ||
              !!addons.error
            }
            onPress={() => {
              if (bookingBlocked) return;
              void action
                .run(() =>
                  api.post(`/orgs/${org.id}/bookings/${b.id}/addons`, {
                    addon_ids: ids,
                    reason: reason.trim(),
                    confirmation: true,
                    allow_closing_override: closing,
                    allow_customer_conflict: conflict,
                    override_reason: closing || conflict ? reason.trim() : null,
                  }).catch((error) => {
                    setOverrideError(["CLOSING_OVERRIDE_REQUIRED", "CUSTOMER_CONFLICT"].includes(error?.response?.data?.code));
                    if (error?.response?.data?.code === "CLOSING_OVERRIDE_REQUIRED") setClosing(true);
                    if (error?.response?.data?.code === "CUSTOMER_CONFLICT") setConflict(true);
                    throw error;
                  }),
                )
                .then((result) => {
                  if (result) {
                    setOpen(false);
                    setIds([]);
                    setConfirmed(false);
                  }
                });
            }}
          />
          <Button secondary label={t("Cancel")} disabled={action.busy} onPress={() => setOpen(false)} />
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
  const answers = usePaginatedQuery({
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
  }, page, setPage, ["org", org.id, "intake-answers", bookingId]);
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
            page={answers.displayPage}
            hasMore={answers.displayPage * 10 < answers.data.total}
            busy={answers.isFetching}
            onChange={answers.changePage}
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
