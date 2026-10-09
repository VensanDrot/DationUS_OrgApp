import { View } from "react-native";
import { ArrowLeft, Plus } from "lucide-react-native";
import { useTheme } from "../../design/theme";
import { PageHeader } from "../../components/PageElements";
import { ScreenFooter } from "../../components/ScreenFooter";
import { requestLeave } from "../../lib/unsavedChanges";
import { validCalendarDate } from "../../lib/bookingCalendar";
import { SheetPresence } from "../../components/SheetPresence";
import { LocalValidationError } from "../../lib/validationError";
import { FormSheet } from "../../components/FormSheet";
import { customerPayload } from "../../lib/customerForm";
import { CheckField, OptionPicker } from "../../components/WorkflowControls";
import { parseUsd } from "../../lib/money";
import type {
  EffectiveServiceAddon,
  ServiceListItem,
} from "../../types/service.types";
import { useUnsavedChanges } from "../../hooks/useUnsavedChanges";
import { useEffect, useRef, useState, type PropsWithChildren } from "react";
import { router, useLocalSearchParams } from "expo-router";
import {
  bookingCreationPermissions,
  rebookingChoices,
} from "../../lib/rebooking";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { randomUUID } from "expo-crypto";
import * as SecureStore from "expo-secure-store";
import { isAxiosError } from "axios";
import { format } from "date-fns";
import { OrganizationGate } from "../../components/OrganizationGate";
import { Screen, Title, Card, Label, Muted, Button } from "../../components/ui";
import { Field } from "../../components/Field";
import { Choice, type ChoiceItem } from "../../components/Choice";
import { DateField } from "../../components/DateField";
import { api, errorText, useSession } from "../../lib/session";
import { useOrganization, permits } from "../../lib/organizations";
import { usePreferences } from "../../lib/preferences";
import { translate, useT } from "../../lib/i18n";
import type {
  Booking,
  BookingDetail,
  BookingAvailability,
  CreateBookingPayload,
} from "../../types/booking.types";
import type { Paginated } from "../../types/pagination.types";
import type { BranchSummary } from "../../types/branch.types";
import type {
  CustomerDetail,
  CustomerListItem,
} from "../../types/customer.types";
export default function Page() {
  const { rebook, customer, branch, date } = useLocalSearchParams<{
    branch?: string;
    date?: string;
    rebook?: string;
    customer?: string;
  }>();
  const rebookId = typeof rebook === "string" ? rebook : undefined;
  const customerId =
    !rebookId && typeof customer === "string" ? customer : undefined;
  return (
    <OrganizationGate permissions={bookingCreationPermissions}>
      <NewBooking
        key={
          rebookId
            ? `rebook:${rebookId}`
            : customerId
              ? `customer:${customerId}`
              : "new"
        }
        rebookId={rebookId}
        customerId={customerId}
        initialBranchId={!rebookId && typeof branch === "string" ? branch : undefined}
        initialDate={!rebookId && validCalendarDate(date) ? date : undefined}
      />
    </OrganizationGate>
  );
}
function NewBooking({
  rebookId,
  customerId,
  initialBranchId,
  initialDate,
}: {
  rebookId?: string;
  customerId?: string;
  initialBranchId?: string;
  initialDate?: string;
}) {
  const t = useT();
  const { colors } = useTheme();
  const leave = () => requestLeave(() => router.canGoBack() ? router.back() : router.replace("/bookings"));
  const locale = usePreferences((s) => s.locale);
  const org = useOrganization((s) => s.organization)!;
  const user = useSession((s) => s.user)!;
  const cache = useQueryClient();
  const [branch, setBranch] = useState<ChoiceItem | null>(null);
  const [newCustomer, setNewCustomer] = useState(false);
  const [customerConflict, setCustomerConflict] = useState(false);
  const [customer, setCustomer] = useState<ChoiceItem | null>(null);
  const [service, setService] = useState<ChoiceItem | null>(null);
  const [worker, setWorker] = useState<ChoiceItem | null>(null);
  const [slot, setSlot] = useState<ChoiceItem | null>(null);
  const [startingDate] = useState(() => initialDate ?? format(new Date(), "yyyy-MM-dd"));
  const [date, setDate] = useState(startingDate);
  const [addonIds, setAddonIds] = useState<string[]>([]),
    [paymentAction, setPaymentAction] = useState("PAY_LATER"),
    [paymentMethod, setPaymentMethod] = useState("CASH"),
    [deposit, setDeposit] = useState(""),
    [confirm, setConfirm] = useState(false),
    [override, setOverride] = useState(false),
    [overrideReason, setOverrideReason] = useState("");
  const isDeposit = paymentAction.endsWith("DEPOSIT"),
    recordPayment = paymentAction.startsWith("RECORD"),
    requestPayment = paymentAction.startsWith("REQUEST");
  const depositCents = parseUsd(deposit);
  const [notes, setNotes] = useState("");
  const [pending, setPending] = useState<CreateBookingPayload | null>(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const flight = useRef(false);
  const [error, setError] = useState("");
  const [restoreAttempt, setRestoreAttempt] = useState(0);
  const [nextPayment, setNextPayment] = useState<string | null>(null);
  const [createdId, setCreatedId] = useState<string | null>(null);
  useUnsavedChanges(
    !createdId && !pending && ((branch && branch.id !== initialBranchId) || customer || service || notes || date !== startingDate || paymentAction !== "PAY_LATER" || deposit)
      ? JSON.stringify([
          branch?.id,
          customer?.id,
          service?.id,
          worker?.id,
          slot?.id,
          date,
          notes,
          addonIds,
          paymentAction,
          paymentMethod,
          deposit,
          override,
          customerConflict,
          overrideReason,
        ])
      : null,
    busy && !createdId,
  );
  useEffect(() => {
    if (createdId)
      router.replace({
        pathname:
          nextPayment !== null ? "/booking/payments/[id]" : "/booking/[id]",
        params: {
          id: createdId,
          ...(nextPayment !== null
            ? { action: "request", principal: nextPayment }
            : {}),
        },
      });
  }, [createdId, nextPayment]);
  const storageKey = `dation.booking.${user.id}.${org.id}`;
  useEffect(() => {
    let active = true;
    void SecureStore.getItemAsync(storageKey)
      .then((v) => {
        if (active) {
          setPending(v ? JSON.parse(v) : null);
          setReady(true);
        }
      })
      .catch(() => {
        if (active)
          setError(translate("Unable to restore booking. Try again."));
      });
    return () => {
      active = false;
    };
  }, [storageKey, restoreAttempt]);
  const [seededBranch, setSeededBranch] = useState(false);
  const branchSource = useQuery({
    queryKey:["org",org.id,user.id,"booking-branch",initialBranchId],
    enabled:ready && !pending && !rebookId && !!initialBranchId,
    queryFn:async({signal})=>(await api.get<BranchSummary>(`/orgs/${org.id}/branches/${encodeURIComponent(initialBranchId!)}`,{signal})).data,
  });
  if (!seededBranch && !branch && branchSource.data?.id === initialBranchId && branchSource.data?.is_active) {
    setBranch({id:branchSource.data.id,label:branchSource.data.name,detail:branchSource.data.timezone});
    setSeededBranch(true);
  }
  const [seededCustomer, setSeededCustomer] = useState<string | null>(null);
  const customerSource = useQuery({
    queryKey: ["org", org.id, user.id, "booking-customer", customerId],
    enabled: ready && !pending && !rebookId && !!customerId,
    queryFn: async ({ signal }) =>
      (
        await api.get<CustomerDetail>(
          `/orgs/${org.id}/customers/${encodeURIComponent(customerId!)}`,
          { signal },
        )
      ).data,
  });
  if (
    ready &&
    !pending &&
    !rebookId &&
    customerId &&
    customerSource.data?.id === customerId &&
    !seededCustomer
  ) {
    setCustomer({
      id: customerSource.data.id,
      label: [customerSource.data.first_name, customerSource.data.last_name]
        .filter(Boolean)
        .join(" "),
    });
    setSeededCustomer(customerId);
  }
  const customerSourceBlocked =
    !rebookId &&
    !!customerId &&
    (seededCustomer !== customerId || !!customerSource.error);
  const [seededSource, setSeededSource] = useState<string | null>(null);
  const source = useQuery({
    queryKey: ["org", org.id, user.id, "rebook-source", rebookId],
    queryFn: async ({ signal }) =>
      (
        await api.get<BookingDetail>(
          `/orgs/${org.id}/bookings/${encodeURIComponent(rebookId!)}`,
          { signal },
        )
      ).data,
    enabled: ready && !pending && !!rebookId,
    staleTime: 0,
  });
  // Initialize once before exposing the form; background refetches must not overwrite edits.
  if (
    ready &&
    !pending &&
    rebookId &&
    source.data?.id === rebookId &&
    !seededSource
  ) {
    const choices = rebookingChoices(source.data);
    if (choices) {
      setCustomer(choices.customer);
      setBranch(choices.branch);
      setService(choices.service);
      setWorker(choices.worker);
      setSlot(null);
      setConfirm(false);
      setSeededSource(rebookId);
    }
  }
  const sourceBlocked =
    !!rebookId && (seededSource !== rebookId || !!source.error);
  const availability = useQuery({
    queryKey: [
      "org",
      org.id,
      user.id,
      "availability",
      branch?.id,
      service?.id,
      date,
      addonIds,
    ],
    queryFn: async ({ signal }) =>
      (
        await api.get<BookingAvailability>(
          `/orgs/${org.id}/bookings/availability`,
          {
            params: {
              branch_id: branch!.id,
              service_id: service!.id,
              date,
              addon_ids: addonIds,
            },
            signal,
          },
        )
      ).data,
    enabled: !!branch && !!service && !pending,
    staleTime: 0,
  });
  const addons = useQuery({
    queryKey: ["org", org.id, "new-booking-addons", branch?.id, service?.id],
    enabled: !!branch && !!service && !pending,
    queryFn: async ({ signal }) =>
      (
        await api.get<EffectiveServiceAddon[]>(
          `/orgs/${org.id}/services/${service!.id}/addons`,
          { params: { branch_id: branch!.id }, signal },
        )
      ).data,
  });
  const availableSlots = (availability.data?.slots ?? []).filter(
    (s) => s.worker.id === worker?.id,
  );
  const chosen = availableSlots.find((s) => s.starts_at === slot?.id);
  async function create(body: CreateBookingPayload) {
    if (flight.current) return;
    flight.current = true;
    setBusy(true);
    setError("");
    try {
      if (
        useSession.getState().user?.id !== user.id ||
        useOrganization.getState().organization?.id !== org.id ||
        useOrganization.getState().mode !== "management"
      )
        return;
      await SecureStore.setItemAsync(storageKey, JSON.stringify(body));
      setPending(body);
      if (
        useSession.getState().user?.id !== user.id ||
        useOrganization.getState().organization?.id !== org.id ||
        useOrganization.getState().mode !== "management"
      )
        return;
      const { data } = await api.post<Booking>(
        `/orgs/${org.id}/bookings`,
        body,
      );
      await SecureStore.deleteItemAsync(storageKey);
      setPending(null);
      await cache.invalidateQueries({ queryKey: ["org", org.id] });
      if (
        useSession.getState().user?.id !== user.id ||
        useOrganization.getState().organization?.id !== org.id
      )
        return;
      setNextPayment(
        body.record_payment !== true &&
          body.payment_timing !== "PAY_ON_COMPLETION"
          ? String(body.deposit_cents ?? data.total_cents)
          : null,
      );
      setCreatedId(data.id);
    } catch (e) {
      setError(errorText(e, t("Unable to save. Try again.")));
      if (
        isAxiosError(e) &&
        (e.response?.status === 422 ||
          (e.response?.status === 409 &&
            [
              "CUSTOMER_CONFLICT",
              "SLOT_UNAVAILABLE",
              "CLOSING_OVERRIDE_REQUIRED",
              "DAILY_SERVICE_LIMIT_REACHED",
              "BOOKING_CONTEXT_CHANGED",
            ].includes(e.response.data?.code)))
      ) {
        try {
          await SecureStore.deleteItemAsync(storageKey);
          setPending(null);
        } catch {
          // Keep the saved request and its retry key if storage is unavailable.
          setError(t("Unable to restore booking. Try again."));
        }
      }
    } finally {
      setBusy(false);
      flight.current = false;
    }
  }
  const filtered = (items: ChoiceItem[], search: string) => ({
    items: items.filter((i) =>
      i.label.toLocaleLowerCase().includes(search.toLocaleLowerCase()),
    ),
    has_more: false,
  });
  return (
    <Screen maxWidth={768}>
      <PageHeader title={t(rebookId ? "Book again" : "New booking")} description={t("Choose the customer, worker, and an available time.")}
        actions={<Button variant="ghost" label={t("Bookings")} style={{alignSelf:"flex-start"}} leading={<ArrowLeft size={16} color={colors.text}/>} disabled={busy} onPress={leave}/>}/>
      {rebookId ? (
        <Muted>
          {t(
            "Create a fresh appointment using current availability, pricing, tax, and policies. Previous payments are never copied.",
          )}
        </Muted>
      ) : null}
      {error ? <Label accessibilityRole="alert">{error}</Label> : null}
      {!ready && error ? (
        <Button
          label={t("Retry")}
          onPress={() => {
            setError("");
            setRestoreAttempt((n) => n + 1);
          }}
        />
      ) : null}
      {pending ? (
        <Card>
          <Muted>
            {t(
              "A booking request needs confirmation. Retry it without creating another request.",
            )}
          </Muted>
          <Button
            label={t("Retry same request")}
            loading={busy}
            onPress={() => {
              void create(pending);
            }}
          />
        </Card>
      ) : customerSourceBlocked ? (
        <Card>
          {customerSource.error ? (
            <>
              <Label accessibilityRole="alert">
                {errorText(
                  customerSource.error,
                  t("Unable to load. Try again."),
                )}
              </Label>
              <Button
                label={t("Retry")}
                onPress={() => void customerSource.refetch()}
              />
            </>
          ) : (
            <Muted>{t("Loading…")}</Muted>
          )}
        </Card>
      ) : sourceBlocked ? (
        <Card>
          {source.error ? (
            <Label accessibilityRole="alert">
              {errorText(source.error, t("Unable to load. Try again."))}
            </Label>
          ) : (
            <Muted>
              {t(
                source.data && !rebookingChoices(source.data)
                  ? "This booking cannot be copied. Choose a new appointment or class reservation."
                  : "Loading…",
              )}
            </Muted>
          )}
          {source.error ? (
            <Button label={t("Retry")} onPress={() => void source.refetch()} />
          ) : null}
        </Card>
      ) : (
        <>
          <BookingFormSection title={t("Appointment")} description={t("Choose who, where, and when.")}>
            <Choice
              label={t("Customer")}
              placeholder={t("Search by name, phone, or email…")}
              value={customer}
              disabled={busy || !!rebookId}
              onChange={(v) => {
                setCustomer(v);
                setConfirm(false);
              }}
              queryKey={["org", org.id, user.id, "choose-customer"]}
              load={async (search, page) => {
                const { data } = await api.get<Paginated<CustomerListItem>>(
                  `/orgs/${org.id}/customers`,
                  { params: { search, page, pageSize: 20, status: "active" } },
                );
                return {
                  items: data.items.map((c) => ({
                    id: c.id,
                    label: [c.first_name, c.last_name]
                      .filter(Boolean)
                      .join(" "),
                    detail: c.primary_email ?? undefined,
                  })),
                  has_more: data.has_more,
                };
              }}
            />
            {!rebookId && permits(org, ["CREATE_CUSTOMER"]) ? (
              <Button
                label={t("New customer")}
                variant="ghost" size="sm" style={{alignSelf:"flex-start"}} leading={<Plus size={14} color={colors.brand}/>}
                disabled={busy}
                onPress={() => setNewCustomer(true)}
              />
            ) : null}
            <Choice
              label={t("Branch")}
              value={branch}
              onChange={(v) => {
                setBranch(v);
                setService(null);
                setAddonIds([]);
                setConfirm(false);
                setWorker(null);
                setSlot(null);
              }}
              queryKey={["org", org.id, user.id, "choose-branch"]}
              load={async (search, page) => {
                const { data } = await api.get<Paginated<BranchSummary>>(
                  `/orgs/${org.id}/branches`,
                  { params: { search, page, pageSize: 20, is_active: true } },
                );
                return {
                  items: data.items.map((b) => ({
                    id: b.id,
                    label: b.name,
                    detail: b.timezone,
                  })),
                  has_more: data.has_more,
                };
              }}
            />
            <Choice
              label={t("Service")}
              placeholder={t("Choose service")}
              value={service}
              disabled={!branch}
              onChange={(v) => {
                setService(v);
                setAddonIds([]);
                setConfirm(false);
                setWorker(null);
                setSlot(null);
              }}
              queryKey={["org", org.id, user.id, "choose-service", branch?.id]}
              load={async (search, page) => {
                const { data } = await api.get<Paginated<ServiceListItem>>(
                  `/orgs/${org.id}/services`,
                  {
                    params: {
                      search,
                      page,
                      pageSize: 20,
                      active: "active",
                      branch: branch!.id,
                      booking_type: "APPOINTMENT",
                    },
                  },
                );
                return {
                  items: data.items.map((s) => ({ id: s.id, label: s.name })),
                  has_more: data.has_more,
                };
              }}
            />
            {addons.error ? (
              <>
                <Label accessibilityRole="alert">
                  {errorText(addons.error, t("Unable to load. Try again."))}
                </Label>
                <Button
                  label={t("Retry")}
                  onPress={() => void addons.refetch()}
                />
              </>
            ) : null}
            {addons.data?.map((a) => (
              <CheckField
                key={a.id}
                label={`${a.name} · ${a.duration_minutes} ${t("min")} · ${new Intl.NumberFormat(locale, { style: "currency", currency: a.currency }).format(a.price_cents / 100)}`}
                value={addonIds.includes(a.id)}
                disabled={busy}
                onChange={(checked) => {
                  setAddonIds((v) =>
                    checked ? [...v, a.id] : v.filter((id) => id !== a.id),
                  );
                  setSlot(null);
                  setConfirm(false);
                }}
              />
            ))}
            <DateField
              label={t("Date")}
              value={date}
              onChange={(v) => {
                setDate(v);
                setSlot(null);
              }}
            />
            {availability.data ? (
              <Muted>{availability.data.timezone}</Muted>
            ) : null}
            {availability.isFetching ? (
              <Muted>{t("Loading available times…")}</Muted>
            ) : null}
            {availability.error ? (
              <>
                <Label>
                  {errorText(
                    availability.error,
                    t("Unable to load. Try again."),
                  )}
                </Label>
                <Button
                  secondary
                  label={t("Retry")}
                  onPress={() => {
                    void availability.refetch();
                  }}
                />
              </>
            ) : null}
            <Choice
              label={t("Worker")}
              placeholder={t(!service ? "Choose service first" : "Choose worker")}
              value={worker}
              disabled={
                !availability.data ||
                availability.isFetching ||
                availability.isError
              }
              onChange={(v) => {
                setWorker(v);
                setConfirm(false);
                setSlot(null);
              }}
              queryKey={[
                "org",
                org.id,
                user.id,
                "choose-worker",
                branch?.id,
                service?.id,
                date,
                availability.dataUpdatedAt,
              ]}
              load={async (search) =>
                filtered(
                  (availability.data?.workers ?? [])
                    .filter(
                      (w) => w.status === "AVAILABLE" && w.slots_count > 0,
                    )
                    .map((w) => ({ id: w.id, label: w.name })),
                  search,
                )
              }
            />
            <Choice
              label={t("Available time")}
              placeholder={t(!service ? "Choose service first" : !worker ? "Choose worker first" : "Choose time")}
              value={slot}
              disabled={
                !worker || availability.isFetching || availability.isError
              }
              onChange={(v) => {
                setSlot(v);
                setConfirm(false);
                setOverride(false);
              }}
              queryKey={[
                "org",
                org.id,
                user.id,
                "choose-slot",
                branch?.id,
                service?.id,
                worker?.id,
                date,
                availability.dataUpdatedAt,
              ]}
              load={async (search) =>
                filtered(
                  availableSlots.map((s) => ({
                    id: s.starts_at,
                    label: new Intl.DateTimeFormat(locale, {
                      timeStyle: "short",
                      timeZone: availability.data!.timezone,
                    }).format(new Date(s.starts_at)),
                  })),
                  search,
                )
              }
            />
          </BookingFormSection>
          <BookingFormSection title={t("Payment & notes")} description={t("Record how this appointment will be paid and add private context.")}>
              <OptionPicker
                label={t("Payment")}
                value={paymentAction}
                disabled={busy}
                onChange={(v) => {
                  setPaymentAction(v);
                  setConfirm(false);
                }}
                options={[
                  { value: "PAY_LATER", label: t("Pay after completion") },
                  ...(permits(org, ["RECORD_PAYMENT"])
                    ? [
                        {
                          value: "RECORD_FULL",
                          label: t("Record full payment"),
                        },
                        { value: "RECORD_DEPOSIT", label: t("Record deposit") },
                        {
                          value: "REQUEST_FULL",
                          label: t("Request full payment"),
                        },
                        {
                          value: "REQUEST_DEPOSIT",
                          label: t("Request deposit"),
                        },
                      ]
                    : []),
                ]}
              />
              {isDeposit ? (
                <Field
                  label={t("Deposit amount")}
                  value={deposit}
                  onChangeText={(v) => {
                    setDeposit(v);
                    setConfirm(false);
                  }}
                  keyboardType="decimal-pad"
                  editable={!busy}
                />
              ) : null}
              {recordPayment ? (
                <>
                  <OptionPicker
                    label={t("Payment method")}
                    value={paymentMethod}
                    onChange={(v) => {
                      setPaymentMethod(v);
                      setConfirm(false);
                    }}
                    disabled={busy}
                    options={["CASH", "CARD", "OTHER"].map((v) => ({
                      value: v,
                      label: t(v),
                    }))}
                  />
                  <Muted>
                    {t(
                      "Record money already received. This does not charge a card.",
                    )}
                  </Muted>
                </>
              ) : requestPayment ? (
                <Muted>
                  {t(
                    "Create the booking, then review and share its payment link on the Payments screen.",
                  )}
                </Muted>
              ) : (
                <Muted>
                  {t(
                    "Pay on completion. No payment is recorded when creating this booking.",
                  )}
                </Muted>
              )}
            <Field label={t("Internal notes")} placeholder={t("Anything the team should know...")} value={notes} onChangeText={v=>{setNotes(v);setConfirm(false);}} multiline maxLength={2000} style={{minHeight:88,textAlignVertical:"top"}}/>
          </BookingFormSection>
          {chosen && customer && branch && service ? (
            <Card>
              <Title>{t("Review booking")}</Title>
              <Label>
                {customer.label} · {service.label}
              </Label>
              <Label>
                {worker?.label} · {slot?.label}
              </Label>
              <Muted>
                {branch.label} · {date} · {availability.data?.timezone}
              </Muted>
              <Label>
                {new Intl.NumberFormat(locale, {
                  style: "currency",
                  currency: chosen.currency,
                }).format(chosen.price_cents / 100)}
              </Label>
              <CheckField
                label={t("Allow overlapping this customer's other bookings")}
                value={customerConflict}
                onChange={(v) => {
                  setCustomerConflict(v);
                  setConfirm(false);
                }}
                disabled={busy}
              />
              {chosen.requires_closing_override || customerConflict ? (
                <>
                  {chosen.requires_closing_override ? (
                    <CheckField
                      label={t("Book beyond closing time")}
                      value={override}
                      onChange={(v) => {
                        setOverride(v);
                        setConfirm(false);
                      }}
                    />
                  ) : null}
                  <Field
                    label={t("Override reason")}
                    value={overrideReason}
                    onChangeText={(v) => {
                      setOverrideReason(v);
                      setConfirm(false);
                    }}
                    maxLength={500}
                  />
                </>
              ) : null}
              <CheckField
                label={t(
                  recordPayment
                    ? "I confirm this payment has already been received."
                    : "I confirm the details above.",
                )}
                value={confirm}
                onChange={setConfirm}
                disabled={busy}
              />
              <ScreenFooter><View style={{flexDirection:"row",gap:12}}><Button secondary label={t("Cancel")} disabled={busy} onPress={leave}/>
              <Button
                label={t("Create booking")}
                loading={busy}
                disabled={
                  !ready ||
                  !confirm ||
                  availability.isFetching ||
                  availability.isError ||
                  (isDeposit &&
                    (depositCents === null ||
                      depositCents <= 0 ||
                      depositCents >= chosen.price_cents)) ||
                  (customerConflict && overrideReason.trim().length < 3) ||
                  (chosen.requires_closing_override &&
                    (!override || overrideReason.trim().length < 3))
                }
                onPress={() => {
                  void create({
                    branch_id: branch.id,
                    customer_id: customer.id,
                    service_id: service.id,
                    worker_id: chosen.worker.id,
                    starts_at: chosen.starts_at,
                    addon_ids: addonIds,
                    ...(rebookId ? { rebooked_from_booking_id: rebookId } : {}),
                    payment_timing:
                      paymentAction === "PAY_LATER"
                        ? "PAY_ON_COMPLETION"
                        : isDeposit
                          ? "DEPOSIT"
                          : "PREPAID",
                    payment_method: recordPayment
                      ? (paymentMethod as "CASH" | "CARD" | "OTHER")
                      : null,
                    deposit_cents: isDeposit ? depositCents : null,
                    record_payment: recordPayment,
                    allow_closing_override:
                      !!chosen.requires_closing_override && override,
                    allow_customer_conflict: customerConflict,
                    override_reason:
                      chosen.requires_closing_override || customerConflict
                        ? overrideReason.trim()
                        : null,
                    internal_notes: notes.trim() || null,
                    creation_idempotency_key: randomUUID(),
                  });
                }}
              />
              </View></ScreenFooter>
            </Card>
          ) : <ScreenFooter><View style={{flexDirection:"row",gap:12}}><Button secondary label={t("Cancel")} disabled={busy} onPress={leave}/><Button label={t("Create booking")} disabled onPress={()=>{}}/></View></ScreenFooter>}
        </>
      )}
      <SheetPresence>{newCustomer ? (
        <FormSheet
          title="New customer"
          permissions={["CREATE_CUSTOMER"]}
          onClose={() => setNewCustomer(false)}
          fields={[
            {
              key: "first",
              label: "First name",
              required: true,
              maxLength: 255,
            },
            { key: "last", label: "Last name", maxLength: 255 },
            { key: "email", label: "Email address", maxLength: 255 },
            { key: "phone", label: "Phone number", maxLength: 20 },
          ]}
          write={async (v) => {
            const contact = (value: string) =>
              value.trim() ? [{ value, label: "", primary: true }] : [];
            let body: ReturnType<typeof customerPayload>;
            try {
              body = customerPayload({
                first: String(v.first),
                last: String(v.last),
                notes: "",
                emails: contact(String(v.email)),
                phones: contact(String(v.phone)),
              });
            } catch (error) {
              throw new LocalValidationError(
                error instanceof Error
                  ? error.message
                  : t("Check the name and notes."),
              );
            }
            const { data } = await api.post<{ id: string }>(
              `/orgs/${org.id}/customers`,
              { ...body, send_invite: false },
            );
            if (
              useSession.getState().user?.id === user.id &&
              useOrganization.getState().organization?.id === org.id
            ) {
              setCustomer({
                id: data.id,
                label: [body.first_name, body.last_name]
                  .filter(Boolean)
                  .join(" "),
              });
              setConfirm(false);
            }
            return data;
          }}
        />
      ) : null}</SheetPresence>
    </Screen>
  );
}

function BookingFormSection({title,description,children}:PropsWithChildren<{title:string;description:string}>) {
  const {colors}=useTheme();
  return <Card style={{padding:0,gap:0,overflow:"hidden"}}>
    <View style={{paddingHorizontal:16,paddingVertical:12,gap:4,backgroundColor:colors.page,borderBottomWidth:1,borderColor:colors.border}}><Label style={{fontSize:14,fontWeight:"600"}}>{title}</Label><Muted style={{fontSize:12}}>{description}</Muted></View>
    <View style={{padding:16,gap:16}}>{children}</View>
  </Card>;
}
