import { PageBackLink } from "../../components/PageBackLink";
import { useEffect, useRef, useState } from "react";
import { router } from "expo-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { randomUUID } from "expo-crypto";
import * as SecureStore from "expo-secure-store";
import { isAxiosError } from "axios";
import { WorkerGate } from "../../components/WorkerGate";
import { Screen, Title, Card, Label, Muted, Button } from "../../components/ui";
import { Field } from "../../components/Field";
import { Choice, type ChoiceItem } from "../../components/Choice";
import { DateField } from "../../components/DateField";
import { Tabs, PageHeader } from "../../components/PageElements";
import { ArrowLeft } from "lucide-react-native";
import { useTheme } from "../../design/theme";
import { requestLeave } from "../../lib/unsavedChanges";
import { useUnsavedChanges } from "../../hooks/useUnsavedChanges";
import {
  useOrganization,
  type WorkerOrganization,
} from "../../lib/organizations";
import { api, useSession, errorText } from "../../lib/session";
import { useT, translate } from "../../lib/i18n";
import { usePreferences } from "../../lib/preferences";
import {
  bookingDate,
  workerAvailabilityMessage,
  canCheckOutsideHours,
  shouldResolveBookingFailure,
  resolveBookingDraft,
  restoreOwnBooking,
  type OwnBookingPayload,
  type OwnBookingCreated,
  type BookingChannel,
} from "../../lib/workerBookingDraft";
import type { BookingAvailability } from "../../types/booking.types";
function workerBookingScope() {
  const state = useOrganization.getState();
  const worker = state.workerOrganization;
  return JSON.stringify([
    useSession.getState().user?.id, state.mode, worker?.id, worker?.worker_id,
    [...(worker?.permissions ?? [])].sort(),
    (worker?.branches ?? []).map((item) => item.id).sort(),
  ]);
}
export default function Page() {
  const org = useOrganization((s) => s.workerOrganization),
    t = useT();
  return (
    <WorkerGate>
      {org ? (
        <Form key={org.id + org.worker_id} org={org} />
      ) : (
        <Screen>
          <PageBackLink href="/my-day" label="My day" />
          <Title>{t("New booking")}</Title>
          <Muted>{t("This worker action is not enabled")}</Muted>
        </Screen>
      )}
    </WorkerGate>
  );
}
function Form({ org }: { org: WorkerOrganization }) {
  const { colors } = useTheme();
  const t = useT(),
    locale = usePreferences((s) => s.locale),
    user = useSession((s) => s.user)!,
    cache = useQueryClient();
  const [branch, setBranch] = useState(
    org.branches.find((b) => b.is_primary) ?? org.branches[0],
  );
  const [channel, setChannel] = useState<BookingChannel>("WALK_IN");
  const [date, setDate] = useState(() =>
    bookingDate(branch?.timezone ?? "UTC"),
  );
  const [service, setService] = useState<ChoiceItem | null>(null),
    [customer, setCustomer] = useState<ChoiceItem | null>(null),
    [slot, setSlot] = useState<ChoiceItem | null>(null);
  const [outsideHours, setOutsideHours] = useState(false),
    [overrideReason, setOverrideReason] = useState("");
  const [mode, setMode] = useState<"existing" | "new">("existing");
  const [first, setFirst] = useState(""),
    [last, setLast] = useState(""),
    [email, setEmail] = useState(""),
    [phone, setPhone] = useState(""),
    [notes, setNotes] = useState("");
  const [pending, setPending] = useState<OwnBookingPayload | null>(null),
    [resolvedCreated, setResolvedCreated] = useState(false),
    [ready, setReady] = useState(false),
    [attempt, setAttempt] = useState(0),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [created, setCreated] = useState<OwnBookingCreated | null>(null);
  const flight = useRef(false),
    mounted = useRef(false),
    scopeEpoch = useRef(0),
    storageKey = `dation.worker-booking.${user.id}.${org.id}.${org.worker_id}`;
  useEffect(() => {
    let active = true;
    mounted.current = true;
    let fingerprint = workerBookingScope();
    const changed = () => {
      const next = workerBookingScope();
      if (next !== fingerprint) {
        fingerprint = next;
        scopeEpoch.current += 1;
      }
    };
    const unsubscribeSession = useSession.subscribe(changed);
    const unsubscribeOrganization = useOrganization.subscribe(changed);
    void SecureStore.getItemAsync(storageKey)
      .then((v) => {
        if (active) {
          setPending(restoreOwnBooking(v));
          setReady(true);
          setError("");
        }
      })
      .catch(() => {
        if (active)
          setError(translate("Unable to restore booking. Try again."));
      });
    return () => {
      active = false;
      mounted.current = false;
      scopeEpoch.current += 1;
      unsubscribeSession();
      unsubscribeOrganization();
    };
  }, [storageKey, attempt]);
  function current(version: number, permission = "CREATE_OWN_BOOKING", branchId = branch?.id) {
    const state = useOrganization.getState();
    const worker = state.workerOrganization;
    return mounted.current && version === scopeEpoch.current &&
      useSession.getState().user?.id === user.id && state.mode === "worker" &&
      worker?.id === org.id && worker.worker_id === org.worker_id &&
      worker.permissions.includes(permission) &&
      (!branchId || worker.branches.some((item) => item.id === branchId));
  }
  const [initialSelection] = useState(() => ({ branch: branch?.id, date, channel }));
  useUnsavedChanges(
    !created &&
      !resolvedCreated &&
      !pending &&
      (service || customer || first || last || email || phone || notes || branch?.id !== initialSelection.branch || date !== initialSelection.date || channel !== initialSelection.channel)
      ? JSON.stringify([
          branch?.id,
          service?.id,
          customer?.id,
          first,
          last,
          email,
          phone,
          date,
          channel,
          notes,
          outsideHours,
          overrideReason,
        ])
      : null,
    busy,
  );
  const key = ["worker", org.id, org.worker_id, user.id, "new-booking"];
  const q = useQuery({
    queryKey: [
      ...key,
      "availability",
      branch?.id,
      service?.id,
      channel,
      date,
      outsideHours,
    ],
    enabled:
      org.permissions.includes("CREATE_OWN_BOOKING") &&
      !!branch &&
      !!service &&
      !pending &&
      !created &&
      !resolvedCreated,
    queryFn: async ({ signal }) =>
      (
        await api.get<BookingAvailability>(
          `/worker/${org.id}/booking-availability`,
          {
            params: {
              branch_id: branch!.id,
              service_id: service!.id,
              channel,
              ...(outsideHours ? { include_schedule_overrides: "true" } : {}),
              ...(channel === "PHONE" ? { date } : {}),
            },
            signal,
          },
        )
      ).data,
    refetchInterval: 30000,
    retry: false,
  });
  const chosen =
    channel === "WALK_IN"
      ? q.data?.slots[0]
      : q.data?.slots.find((s) => s.starts_at === slot?.id);
  async function resolveRequest(payload: OwnBookingPayload, version: number) {
    if (!current(version, "CREATE_OWN_BOOKING", payload.branch_id)) return;
    const status = await resolveBookingDraft(
      payload,
      async (body) =>
        (await api.post(`/worker/${org.id}/booking-requests/resolve`, body))
          .data,
      async () => {
        if (current(version, "CREATE_OWN_BOOKING", payload.branch_id))
          await SecureStore.deleteItemAsync(storageKey);
      },
    );
    if (!current(version, "CREATE_OWN_BOOKING", payload.branch_id)) return;
    setPending(null);
    setSlot(null);
    setCustomer(null);
    setOutsideHours(false);
    setOverrideReason("");
    if (status === "CREATED") {
      setResolvedCreated(true);
      setError("");
      void cache.invalidateQueries({ queryKey: ["worker", org.id] });
    }
  }
  async function recover() {
    const version = scopeEpoch.current;
    if (flight.current || !pending || !current(version, "CREATE_OWN_BOOKING", pending.branch_id)) return;
    flight.current = true;
    setBusy(true);
    setError("");
    try {
      await resolveRequest(pending, version);
    } catch (e) {
      if (!current(version)) return;
      setError(
        errorText(e, t("Unable to confirm booking request. Try again.")),
      );
    } finally {
      flight.current = false;
      if (mounted.current) setBusy(false);
    }
  }
  async function submit(payload: OwnBookingPayload) {
    const version = scopeEpoch.current;
    if (flight.current || !current(version, "CREATE_OWN_BOOKING", payload.branch_id)) return;
    flight.current = true;
    setBusy(true);
    setError("");
    setPending(payload);
    let stored = false;
    try {
      await SecureStore.setItemAsync(storageKey, JSON.stringify(payload));
      stored = true;
      if (!current(version, "CREATE_OWN_BOOKING", payload.branch_id)) return;
      const { data } = await api.post<OwnBookingCreated>(
        `/worker/${org.id}/bookings`,
        payload,
      );
      if (!current(version, "CREATE_OWN_BOOKING", payload.branch_id)) return;
      await SecureStore.deleteItemAsync(storageKey);
      if (!current(version, "CREATE_OWN_BOOKING", payload.branch_id)) return;
      setPending(null);
      setCreated(data);
      void cache.invalidateQueries({ queryKey: ["worker", org.id] });
    } catch (e) {
      if (!current(version, "CREATE_OWN_BOOKING", payload.branch_id)) return;
      if (!stored) setPending(null);
      setError(errorText(e, t("Unable to save. Try again.")));
      if (isAxiosError(e) && shouldResolveBookingFailure(e.response?.status)) {
        try {
          await resolveRequest(payload, version);
        } catch {
          /* Keep the original request until its outcome is confirmed. */
        }
      }
    } finally {
      if (mounted.current) setBusy(false);
      flight.current = false;
    }
  }
  async function start() {
    const version = scopeEpoch.current;
    if (flight.current || !created || !current(version, "START_OWN_APPOINTMENT")) return;
    flight.current = true;
    setBusy(true);
    setError("");
    try {
      await api.patch(`/worker/${org.id}/bookings/${created.id}/status`, {
        status: "IN_PROGRESS",
      });
      if (!current(version, "START_OWN_APPOINTMENT")) return;
      setCreated({ ...created, status: "IN_PROGRESS" });
      void cache.invalidateQueries({ queryKey: ["worker", org.id] });
    } catch (e) {
      if (current(version, "START_OWN_APPOINTMENT"))
        setError(errorText(e, t("Unable to save. Try again.")));
    } finally {
      flight.current = false;
      if (mounted.current) setBusy(false);
    }
  }
  const filtered = (items: ChoiceItem[], search: string) => ({
    items: items.filter((i) =>
      i.label
        .toLocaleLowerCase(locale)
        .includes(search.toLocaleLowerCase(locale)),
    ),
    has_more: false,
  });
  const customerReady =
    mode === "existing"
      ? !!customer
      : !!first.trim() && !!(email.trim() || phone.trim());
  return (
    <Screen maxWidth={768}>
      <PageHeader title={t("New booking")} description={t("Add a walk-in or phone booking to your own calendar.")}
        actions={<Button secondary label={t("My day")} leading={<ArrowLeft size={16} color={colors.text}/>} disabled={busy}
          onPress={()=>requestLeave(()=>router.replace("/my-day"))}/>}/>

      {error ? <Label accessibilityRole="alert">{error}</Label> : null}
      {!ready ? (
        <Button
          label={t("Retry")}
          loading={!error}
          onPress={() => setAttempt((n) => n + 1)}
        />
      ) : resolvedCreated ? (
        <Card title={t("Booking created")}>
          <Muted>
            {t(
              "This request already created a booking. Check My day or contact your manager.",
            )}
          </Muted>
          <Button
            label={t("Back to My day")}
            onPress={() => router.replace("/my-day")}
          />
        </Card>
      ) : created ? (
        <Card title={t("Booking created")}>
          <Label>
            {created.customer_name_snapshot} · {created.service_name_snapshot}
          </Label>
          <Muted>
            {new Intl.DateTimeFormat(locale, {
              dateStyle: "medium",
              timeStyle: "short",
              timeZone: created.branch_timezone_snapshot,
            }).format(new Date(created.starts_at))}
          </Muted>
          {created.status === "CONFIRMED" &&
          created.intake_channel === "WALK_IN" &&
          org.permissions.includes("START_OWN_APPOINTMENT") ? (
            <Button
              label={t("Start appointment")}
              loading={busy}
              onPress={() => void start()}
            />
          ) : null}
          {created.status === "IN_PROGRESS" ? (
            <Muted>{t("In progress")}</Muted>
          ) : null}
          <Button
            secondary
            label={t("Back to My day")}
            disabled={busy}
            onPress={() => router.replace("/my-day")}
          />
        </Card>
      ) : pending ? (
        <Card>
          <Muted>
            {t(
              "A booking request needs confirmation. Retry it without creating another request.",
            )}
          </Muted>
          <Button
            label={t("Retry same request")}
            loading={busy}
            onPress={() => void submit(pending)}
          />
          <Muted>
            {t(
              "Check whether this request created a booking. If not, cancel the request so you can edit safely.",
            )}
          </Muted>
          <Button
            secondary
            label={t("Check result or cancel request")}
            disabled={busy}
            onPress={() => void recover()}
          />
        </Card>
      ) : !org.permissions.includes("CREATE_OWN_BOOKING") ? (
        <Muted>{t("This worker action is not enabled")}</Muted>
      ) : (
        <>
          <Card title={t("Appointment details")}>
            <Tabs
              value={channel}
              onChange={(v) => {
                setChannel(v);
                setOutsideHours(false);
                setOverrideReason("");
                setSlot(null);
              }}
              items={[
                { value: "WALK_IN", label: t("Walk-in") },
                { value: "PHONE", label: t("Phone booking") },
              ]}
            />
            <Choice
              label={t("Branch")}
              value={branch ? { id: branch.id, label: branch.name } : null}
              onChange={(v) => {
                const b = org.branches.find((b) => b.id === v.id)!;
                setBranch(b);
                setOutsideHours(false);
                setOverrideReason("");
                setDate(bookingDate(b.timezone));
                setService(null);
                setCustomer(null);
                setSlot(null);
              }}
              queryKey={[...key, "branches"]}
              load={async (search) =>
                filtered(
                  org.branches.map((b) => ({
                    id: b.id,
                    label: b.name,
                    detail: b.timezone,
                  })),
                  search,
                )
              }
            />
            <Choice
              label={t("Service")}
              disabled={!branch}
              value={service}
              onChange={(v) => {
                setService(v);
                setOutsideHours(false);
                setOverrideReason("");
                setSlot(null);
              }}
              queryKey={[...key, "services", branch?.id]}
              load={async (search, page) => {
                const { data } = await api.get(
                  `/worker/${org.id}/booking-options`,
                  { params: { branch_id: branch!.id, search, page } },
                );
                return {
                  items: data.items.map((s: { id: string; name: string }) => ({
                    id: s.id,
                    label: s.name,
                  })),
                  has_more: data.has_more,
                };
              }}
            />
            {channel === "PHONE" ? (
              <DateField
                label={t("Date")}
                minimumDate={new Date(`${bookingDate(branch?.timezone ?? "UTC")}T00:00:00`)}
                value={date}
                onChange={(v) => {
                  setDate(v);
                  setOutsideHours(false);
                  setOverrideReason("");
                  setSlot(null);
                }}
              />
            ) : (
              <Muted>
                {t("Starts now. Availability is checked again when you save.")}
              </Muted>
            )}
            {branch ? (
              <Muted>
                {t("Times shown in {{timezone}}", {
                  timezone: branch.timezone,
                })}
              </Muted>
            ) : null}
            {q.isFetching ? <Muted>{t("Checking availability…")}</Muted> : null}
            {q.isError ? (
              <Label accessibilityRole="alert">
                {errorText(q.error, t("Unable to load. Try again."))}
              </Label>
            ) : null}
            {service &&
            q.data &&
            !q.isFetching &&
            !q.isError &&
            !q.data.slots.length ? (
              <Muted>
                {t(
                  workerAvailabilityMessage(
                    channel,
                    q.data.workers[0]?.status,
                    outsideHours,
                  ),
                )}
              </Muted>
            ) : null}
            {channel === "WALK_IN" && chosen && !q.isError ? (
              <Label>
                {t(
                  chosen.requires_schedule_override
                    ? "Outside working hours"
                    : "Ready to book now",
                )}
              </Label>
            ) : null}
            {channel === "PHONE" && !!q.data?.slots.length && !q.isError ? (
              <Choice
                label={t(
                  outsideHours ? "Booking time" : "Choose an available time",
                )}
                disabled={q.isFetching}
                value={slot}
                onChange={(v) => {
                  setSlot(v);
                  setOverrideReason("");
                }}
                queryKey={[
                  ...key,
                  "slots",
                  branch?.id,
                  service?.id,
                  date,
                  outsideHours,
                  q.dataUpdatedAt,
                ]}
                load={async (search) =>
                  filtered(
                    (q.data?.slots ?? []).map((s) => ({
                      id: s.starts_at,
                      label: new Intl.DateTimeFormat(locale, {
                        timeStyle: "short",
                        timeZone: q.data!.timezone,
                      }).format(new Date(s.starts_at)),
                      ...(s.requires_schedule_override
                        ? { detail: t("Outside working hours") }
                        : {}),
                    })),
                    search,
                  )
                }
              />
            ) : null}
            {service &&
            q.data &&
            !q.isError &&
            canCheckOutsideHours(q.data.workers[0]?.status) ? (
              <>
                {outsideHours ? (
                  <Muted>
                    {t(
                      "Overrides working hours only. Existing bookings, reserved slots, time off, closures and daily limits remain blocked.",
                    )}
                  </Muted>
                ) : null}
                <Button
                  variant="outline"
                  size="sm"
                  disabled={q.isFetching}
                  label={t(
                    outsideHours
                      ? "Use scheduled hours"
                      : "Book outside working hours",
                  )}
                  onPress={() => {
                    setOutsideHours(!outsideHours);
                    setSlot(null);
                    setOverrideReason("");
                  }}
                />
              </>
            ) : null}
            {channel === "WALK_IN" && service && !chosen && !q.isFetching ? (
              <Button
                variant="outline"
                size="sm"
                label={t("Schedule for later")}
                onPress={() => {
                  setChannel("PHONE");
                  setSlot(null);
                  setOutsideHours(false);
                  setOverrideReason("");
                }}
              />
            ) : null}
            {service ? (
              <Button
                variant="ghost"
                size="sm"
                label={t(q.isError ? "Try again" : "Check again")}
                loading={q.isFetching}
                onPress={() => void q.refetch()}
              />
            ) : null}
          </Card>
          <Card title={t("Customer")}>
            <Tabs
              value={mode}
              onChange={setMode}
              items={[
                { value: "existing", label: t("Existing customer") },
                { value: "new", label: t("New customer") },
              ]}
            />
            {mode === "existing" ? (
              <>
                <Muted>
                  {t(
                    "Search by name or full email or phone number. Only customers in this branch are shown, with masked contact details.",
                  )}
                </Muted>
                <Choice
                  label={t("Customer")}
                  minSearchLength={2}
                  disabled={!branch}
                  value={customer}
                  onChange={setCustomer}
                  queryKey={[...key, "customers", branch?.id]}
                  load={async (search, page) => {
                    const { data } = await api.get(
                      `/worker/${org.id}/booking-customers`,
                      { params: { branch_id: branch!.id, search, page } },
                    );
                    return {
                      items: data.items.map(
                        (c: {
                          id: string;
                          first_name: string;
                          last_name: string | null;
                          email_hint: string | null;
                          phone_hint: string | null;
                        }) => ({
                          id: c.id,
                          label: [c.first_name, c.last_name]
                            .filter(Boolean)
                            .join(" "),
                          detail:
                            [c.email_hint, c.phone_hint]
                              .filter(Boolean)
                              .join(" · ") || undefined,
                        }),
                      ),
                      has_more: data.has_more,
                    };
                  }}
                />
              </>
            ) : (
              <>
                <Field
                  label={t("First name")}
                  required
                  value={first}
                  onChangeText={setFirst}
                  maxLength={255}
                />
                <Field
                  label={t("Last name")}
                  value={last}
                  onChangeText={setLast}
                  maxLength={255}
                />
                <Field
                  label={t("Email")}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  maxLength={255}
                />
                <Field
                  label={t("Phone")}
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                  maxLength={20}
                />
                <Muted>
                  {t("Provide at least one email or phone number.")}
                </Muted>
              </>
            )}
            <Field
              label={t("Booking notes")}
              value={notes}
              onChangeText={setNotes}
              multiline
              maxLength={1000}
            />
            <Muted>{t("Booking notes may be visible to the customer.")}</Muted>
          </Card>
          {chosen ? (
            <Card title={t("Review booking")}>
              <Label>
                {service?.label} · {org.company_name}
              </Label>
              <Muted>
                {branch?.name} ·{" "}
                {channel === "WALK_IN"
                  ? t("Starts now")
                  : date + " · " + slot?.label}
              </Muted>
              <Label>
                {new Intl.NumberFormat(locale, {
                  style: "currency",
                  currency: chosen.currency,
                }).format(chosen.price_cents / 100)}
              </Label>
              <Muted>
                {t(
                  "Pay on completion. No payment is recorded when creating this booking.",
                )}
              </Muted>
              {chosen.requires_schedule_override ? (
                <>
                  <Label>{t("Outside working hours")}</Label>
                  <Muted>
                    {t(
                      "Confirm that you can work at this time. Your reason will be saved in booking history.",
                    )}
                  </Muted>
                  <Field
                    label={t("Override reason (required)")}
                    value={overrideReason}
                    onChangeText={setOverrideReason}
                    multiline
                    maxLength={500}
                  />
                </>
              ) : null}
              <Button
                label={t(
                  chosen.requires_schedule_override
                    ? "Create with hours override"
                    : "Create booking",
                )}
                loading={busy}
                disabled={
                  !customerReady ||
                  q.isFetching ||
                  q.isError ||
                  (!!chosen.requires_schedule_override &&
                    overrideReason.trim().length < 3)
                }
                onPress={() =>
                  void submit({
                    branch_id: branch!.id,
                    service_id: service!.id,
                    channel,
                    ...(chosen.requires_schedule_override
                      ? {
                          allow_schedule_override: true,
                          override_reason: overrideReason.trim(),
                        }
                      : {}),
                    ...(channel === "PHONE"
                      ? { starts_at: chosen.starts_at }
                      : {}),
                    ...(mode === "existing"
                      ? { customer_id: customer!.id }
                      : {
                          new_customer: {
                            first_name: first.trim(),
                            ...(last.trim() ? { last_name: last.trim() } : {}),
                            ...(email.trim() ? { email: email.trim() } : {}),
                            ...(phone.trim() ? { phone: phone.trim() } : {}),
                          },
                        }),
                    ...(notes.trim() ? { customer_notes: notes.trim() } : {}),
                    creation_idempotency_key: randomUUID(),
                  })
                }
              />
            </Card>
          ) : null}
        </>
      )}
    </Screen>
  );
}
