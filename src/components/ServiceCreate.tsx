import { CollapsibleContent } from "./CollapsibleContent";
import { Save } from "lucide-react-native";
import { fonts } from "../design/theme";
import { PaymentPolicyFields } from "./PaymentPolicyFields";
import { ScreenFooter } from "./ScreenFooter";
import { parseUsd } from "../lib/money";
import { canManagePhotos } from "../lib/photos";
import { showSuccess } from "../lib/toast";
import { BackButton } from "./ListControls";
import { useRef, useState, type ReactNode } from "react";
import { View, useWindowDimensions } from "react-native";
import { ResponsiveGrid } from "./ResponsiveGrid";
import { router } from "expo-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Screen, Card, Label, Muted, Button } from "./ui";
import { PageHeader, ErrorState, Tabs } from "./PageElements";
import { Field } from "./Field";
import { OptionPicker } from "./WorkflowControls";
import { Choice, type ChoiceItem } from "./Choice";
import { ToggleField } from "./ToggleField";
import { api, errorText, useSession } from "../lib/session";
import { useOrganization, permits } from "../lib/organizations";
import { useT } from "../lib/i18n";
import { useUnsavedChanges } from "../hooks/useUnsavedChanges";
import {
  emptyService,
  servicePayload,
  serviceDraft,
  servicePatch,
  type ServiceDraft,
} from "../lib/serviceForm";
import { customerWriteUncertain } from "../lib/customerForm";
import type { ServiceDetail, ServiceCategory } from "../types/service.types";
export function ServiceCreate({
  program: initialProgram = false,
  service,
  embedded = false,
  readOnly = false,
  gallery,
}: {
  program?: boolean;
  service?: ServiceDetail;
  embedded?: boolean;
  readOnly?: boolean;
  gallery?: ReactNode;
}) {
  const { width } = useWindowDimensions();
  const t = useT(),
    org = useOrganization((s) => s.organization)!,
    user = useSession((s) => s.user)!,
    cache = useQueryClient();
  const [tab, setTab] = useState("details");
  const [initial, setInitial] = useState(() =>
    service
      ? serviceDraft(service)
      : {
          ...emptyService,
          bookingType: initialProgram
            ? ("CLASS" as const)
            : ("APPOINTMENT" as const),
        },
  );
  const [form, setForm] = useState(initial),
    [tax, setTax] = useState<ChoiceItem | null>(
      service?.stripe_tax_code
        ? { id: service.stripe_tax_code, label: service.stripe_tax_code }
        : null,
    ),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [uncertain, setUncertain] = useState(false),
    [created, setCreated] = useState<string | null>(null);
  const program = form.bookingType === "CLASS";
  const categories = useQuery({
    queryKey: ["org", org.id, user.id, "service-categories"],
    queryFn: async ({ signal }) =>
      (
        await api.get<ServiceCategory[]>(`/orgs/${org.id}/service-categories`, {
          signal,
        })
      ).data,
  });
  const taxCodes = useQuery({
    queryKey: ["org", org.id, user.id, "stripe-tax-codes"],
    queryFn: async ({ signal }) =>
      (
        await api.get<{
          items: { id: string; name: string; description: string }[];
        }>(`/orgs/${org.id}/stripe/tax-codes`, { signal })
      ).data.items,
  });
  const flight = useRef(false);
  const [needsReload, setNeedsReload] = useState(false);
  const dirty = JSON.stringify(form) !== JSON.stringify(initial);
  useUnsavedChanges(
    !created && !uncertain && dirty ? JSON.stringify(form) : null,
    busy,
  );
  const disabled = busy || uncertain || needsReload || readOnly;
  const [observedService, setObservedService] = useState(service);
  if (service !== observedService) {
    setObservedService(service);
    if (service && !dirty && !busy && !needsReload) {
      const next = serviceDraft(service);
      setInitial(next);
      setForm(next);
      setTax(next.tax ? { id: next.tax, label: next.tax } : null);
    }
  }
  const stillAllowed = () => {
    const state = useOrganization.getState();
    return (
      useSession.getState().user?.id === user.id &&
      state.mode === "management" &&
      state.organization?.id === org.id &&
      permits(
        state.organization,
        [service ? "UPDATE_SERVICE" : "CREATE_SERVICE"],
        !!service,
      )
    );
  };
  const change = <K extends keyof ServiceDraft>(
    key: K,
    value: ServiceDraft[K],
  ) => {
    setForm((f) => ({ ...f, [key]: value }));
    setError("");
  };
  const number = (key: keyof ServiceDraft, label: string, hint?: string) => (
    <View style={{ gap: 4 }}>
      <Field
        label={t(label)}
        value={String(form[key])}
        keyboardType="number-pad"
        maxLength={7}
        editable={!disabled}
        onChangeText={(value) => change(key, value)}
      />
      {hint ? <Muted>{t(hint)}</Muted> : null}
    </View>
  );
  async function save() {
    if (disabled || created || flight.current || !stillAllowed()) return;
    let body;
    try {
      body = service
        ? servicePatch(form, initial, program)
        : servicePayload(form, program);
    } catch (e) {
      const message = (e as Error).message;
      setError(t(message));
      setTab((e as Error & { section?: string }).section ?? "details");
      return;
    }
    flight.current = true;
    setBusy(true);
    setError("");
    let writing = false;
    let detailsSaved = false;
    try {
      if (service) {
        const current = (
          await api.get<ServiceDetail>(`/orgs/${org.id}/services/${service.id}`)
        ).data;
        if (JSON.stringify(serviceDraft(current)) !== JSON.stringify(initial)) {
          setError(t("This service changed. Reopen it before saving."));
          return;
        }
      }
      if (!stillAllowed()) return;
      writing = true;
      const { data } = service
        ? await api.patch<{ id: string }>(
            `/orgs/${org.id}/services/${service.id}`,
            body,
          )
        : await api.post<{ id: string }>(`/orgs/${org.id}/services`, body);
      detailsSaved = true;
      writing = false;
      if (!stillAllowed()) return;
      if (service && parseUsd(form.price) !== parseUsd(initial.price)) {
        writing = true;
        await api.post(`/orgs/${org.id}/services/${service.id}/prices`, {
          price_cents: parseUsd(form.price),
          currency: service.base_currency,
          reason: "Base price updated from service overview",
        });
        writing = false;
        if (!stillAllowed()) return;
      }
      // A confirmed write is never retried just because the follow-up read failed.
      writing = false;
      if (service && embedded) {
        try {
          const saved = (
            await api.get<ServiceDetail>(
              `/orgs/${org.id}/services/${service.id}`,
            )
          ).data;
          if (!stillAllowed()) return;
          const next = serviceDraft(saved);
          setInitial(next);
          setForm(next);
          setTax(next.tax ? { id: next.tax, label: next.tax } : null);
          cache.setQueryData(
            ["org", org.id, user.id, "services", service.id],
            saved,
          );
        } catch {
          setNeedsReload(true);
          setError(t("Changes saved. Refresh to load the latest details."));
        }
      } else setCreated(data.id);
      showSuccess(
        service
          ? "Changes saved"
          : program
            ? "Class program created"
            : "Service created",
        org.id,
      );
      void cache.invalidateQueries({ queryKey: ["org", org.id] });
    } catch (e) {
      const status = (e as { response?: { status: number } }).response?.status;
      if (writing && customerWriteUncertain(status)) {
        setUncertain(true);
        void cache.invalidateQueries({ queryKey: ["org", org.id] });
      }
      if (service && detailsSaved) {
        setNeedsReload(true);
        setError(
          t("Some changes were saved. Refresh before making further changes."),
        );
      } else setError(errorText(e, t("Unable to save. Try again.")));
    } finally {
      flight.current = false;
      setBusy(false);
    }
  }
  if (created)
    return (
      <Screen maxWidth={768}>
        <PageHeader
          title={t(
            service
              ? "Changes saved"
              : program
                ? "Class program created"
                : "Service created",
          )}
          description={form.name}
        />
        {!service ? (
          <Muted>
            {t(
              "Assign branches and workers before accepting bookings for this service.",
            )}
          </Muted>
        ) : null}
        {canManagePhotos(org, "services", created) ? (
          <Button
            variant="outline"
            label={t("Add photos")}
            onPress={() =>
              router.push({
                pathname: "/photos/[kind]/[id]",
                params: { kind: "services", id: created },
              })
            }
          />
        ) : null}
        <Button
          label={t("View details")}
          onPress={() =>
            router.replace({
              pathname: "/record/[kind]/[id]",
              params: { kind: "services", id: created },
            })
          }
        />
        <Button
          variant="outline"
          label={t(program ? "Classes" : "Services")}
          onPress={() =>
            router.replace(
              program
                ? { pathname: "/classes", params: { view: "programs" } }
                : "/services",
            )
          }
        />
      </Screen>
    );
  const actions = !readOnly ? (
    <View style={{ flexDirection: embedded ? "row-reverse" : "row", flexWrap: "wrap", gap: 8 }}>
      <Button
        style={embedded && width < 640 ? {flex: 1} : undefined}
        leading={embedded ? <Save size={16} color="#fff" /> : undefined}
        label={t(
          service
            ? "Save"
            : program
              ? "Create program"
              : "Create service",
        )}
        loading={busy}
        disabled={
          disabled ||
          !form.name.trim() ||
          !form.tax ||
          !form.price.trim() ||
          (service != null && !dirty)
        }
        onPress={() => void save()}
      />
      <Button
        variant={embedded ? "secondary" : "outline"}
        style={embedded && width < 640 ? {flex: 1} : undefined}
        label={t("Cancel")}
        disabled={disabled || (embedded && !dirty)}
        onPress={() =>
          embedded
            ? (setForm(initial),
              setTax(
                initial.tax ? { id: initial.tax, label: initial.tax } : null,
              ),
              setError(""))
            : router.replace(
                program
                  ? { pathname: "/classes", params: { view: "programs" } }
                  : "/services",
              )
        }
      />
    </View>
  ) : null;
  const Container = embedded ? View : Screen;
  return (
    <Container style={embedded ? { gap: 24 } : undefined}>
      {embedded ? (
        <View style={{ gap: 4 }}>
          <Label style={{fontFamily: fonts.semibold}}>{t("Service setup")}</Label>
          <Muted>
            {t(
              "Core details live here. Branch availability is managed in the Branches tab.",
            )}
          </Muted>
          <ScreenFooter>{actions}</ScreenFooter>
        </View>
      ) : null}
      {!embedded ? (
        <>
          <BackButton
            label={t(program ? "Classes" : "Services")}
            disabled={busy}
            onPress={() =>
              router.replace(
                program
                  ? { pathname: "/classes", params: { view: "programs" } }
                  : "/services",
              )
            }
          />
          <PageHeader
            title={t(
              service
                ? program
                  ? "Edit class program"
                  : "Edit service"
                : program
                  ? "New class program"
                  : "New service",
            )}
            description={t("Set the details, pricing, and booking rules.")}
          />
        </>
      ) : null}
      {uncertain ? (
        <Card>
          <Label accessibilityRole="alert">
            {t(
              "The save could not be confirmed. Check your services before creating another.",
            )}
          </Label>
          <Button
            label={t(program ? "Classes" : "Services")}
            onPress={() =>
              router.replace(
                program
                  ? { pathname: "/classes", params: { view: "programs" } }
                  : "/services",
              )
            }
          />
        </Card>
      ) : null}
      {!embedded ? (
        <Tabs
          value={tab}
          onChange={setTab}
          items={[
            { value: "details", label: t("Details") },
            { value: "pricing", label: t("Pricing") },
            ...(program
              ? [{ value: "billing", label: t("Class billing") }]
              : []),
            { value: "rules", label: t("Booking rules") },
          ]}
        />
      ) : null}
      {needsReload ? (
        <Button
          label={t("Refresh")}
          onPress={async () => {
            if (!service || flight.current || !stillAllowed()) return;
            flight.current = true;
            setBusy(true);
            try {
              const latest = (
                await api.get<ServiceDetail>(
                  `/orgs/${org.id}/services/${service.id}`,
                )
              ).data;
              if (!stillAllowed()) return;
              const next = serviceDraft(latest);
              setInitial(next);
              setForm(next);
              setTax(next.tax ? { id: next.tax, label: next.tax } : null);
              setNeedsReload(false);
              setUncertain(false);
              setError("");
              cache.setQueryData(
                ["org", org.id, user.id, "services", service.id],
                latest,
              );
            } catch (e) {
              setError(errorText(e, t("Unable to load. Try again.")));
            } finally {
              flight.current = false;
              setBusy(false);
            }
          }}
          loading={busy}
        />
      ) : null}
      {error && !uncertain ? (
        <Label accessibilityRole="alert">{error}</Label>
      ) : null}
      {gallery}
      <ResponsiveGrid minWidth={550} max={embedded ? 2 : 1}>
        {embedded || tab === "details" ? (
          <Card
            title={t("Identity")}
            description={t("Name, category, and client-facing description.")}
          >
            <Field
              required
              label={t(
                embedded ? "Name" : program ? "Program name" : "Service name",
              )}
              value={form.name}
              maxLength={255}
              editable={!disabled}
              onChangeText={(v) => change("name", v)}
            />
            <OptionPicker
              label={t("Category")}
              value={form.category}
              disabled={disabled || categories.isPending || !!categories.error}
              options={[
                { value: "", label: t("No category") },
                ...(categories.data ?? []).map((c) => ({
                  value: c.id,
                  label: c.name,
                })),
              ]}
              onChange={(v) => change("category", v)}
            />
            <Field
              label={t("Description")}
              value={form.description}
              multiline
              style={{ minHeight: 96, textAlignVertical: "top" }}
              maxLength={5000}
              editable={!disabled}
              onChangeText={(v) => change("description", v)}
            />
            {categories.error ? (
              <ErrorState
                message={errorText(
                  categories.error,
                  t("Unable to load. Try again."),
                )}
                onRetry={() => void categories.refetch()}
              />
            ) : null}
            {!embedded
              ? number(
                  "duration",
                  "Duration (minutes)",
                  "From 1 to 1440 minutes.",
                )
              : null}
          </Card>
        ) : null}
        {embedded ? (
          <Card
            title={t("Time")}
            description={t("Default appointment length and schedule buffers.")}
          >
            <OptionPicker
              label={t("Booking format")}
              value={form.bookingType}
              disabled={disabled}
              options={[
                { value: "APPOINTMENT", label: t("Private appointment") },
                { value: "CLASS", label: t("Group class") },
              ]}
              onChange={(value) =>
                change("bookingType", value as ServiceDraft["bookingType"])
              }
            />
            {number("duration", "Duration (minutes)")}
            {number("before", "Buffer before (minutes)")}
            {number("after", "Buffer after (minutes)")}
          </Card>
        ) : null}
        {program && (embedded || tab === "billing") ? (
          <Card title={t("Class billing")}>
            {number("capacity", "Capacity", "From 2 to 10000 attendees.")}
            <OptionPicker
              label={t("Billing mode")}
              value={form.billing}
              disabled={disabled}
              options={[
                { value: "PER_SESSION", label: t("Pay per class") },
                { value: "COURSE", label: t("Course") },
                { value: "VISIT_PACK", label: t("Visit pack") },
                { value: "MEMBERSHIP", label: t("Membership") },
              ]}
              onChange={(v) => change("billing", v as ServiceDraft["billing"])}
            />
            {form.billing !== "PER_SESSION"
              ? number(
                  "sessions",
                  "Included sessions",
                  form.billing === "MEMBERSHIP"
                    ? "Leave blank for unlimited sessions."
                    : form.billing === "COURSE"
                      ? "From 1 to 52 sessions."
                      : "From 1 to 1000 sessions.",
                )
              : null}
            {form.billing === "MEMBERSHIP" ? (
              <>
                <OptionPicker
                  label={t("Billing interval")}
                  value={form.interval}
                  disabled={disabled}
                  options={[
                    { value: "WEEK", label: t("Weekly") },
                    { value: "MONTH", label: t("Monthly") },
                  ]}
                  onChange={(v) => change("interval", v as "WEEK" | "MONTH")}
                />
                {number(
                  "commitment",
                  "Minimum commitment (cycles)",
                  "From 0 to 120 cycles.",
                )}
                {number("trial", "Trial days", "From 0 to 365 days.")}
              </>
            ) : null}
            {number(
              "notice",
              "Cancellation notice (hours)",
              "From 0 to 8760 hours.",
            )}
            <ToggleField
              label={t("Late cancellations use a credit")}
              value={form.lateCredit}
              disabled={disabled}
              onChange={(v) => change("lateCredit", v)}
            />
            <ToggleField
              label={t("No-shows use a credit")}
              value={form.noShowCredit}
              disabled={disabled}
              onChange={(v) => change("noShowCredit", v)}
            />
          </Card>
        ) : null}
        {embedded || tab === "pricing" ? (
          <Card
            title={t("Pricing")}
            description={t(
              "Default price shown before branch or worker overrides.",
            )}
          >
            <Muted>{t("Prices are in USD, before tax.")}</Muted>
            <Field
              required
              label={t(
                program && form.billing !== "PER_SESSION"
                  ? "Plan price (USD)"
                  : "Base price (USD)",
              )}
              value={form.price}
              keyboardType="decimal-pad"
              editable={!disabled}
              onChangeText={(v) => change("price", v)}
            />
            <Field
              label={t("Currency")}
              value={service?.base_currency ?? "USD"}
              editable={false}
            />
            <OptionPicker
              label={t("Price display")}
              value={form.display}
              disabled={disabled}
              options={[
                { value: "EXACT", label: t("Exact price") },
                { value: "FROM", label: t("From") },
                { value: "RANGE", label: t("Price range") },
              ]}
              onChange={(v) => change("display", v as ServiceDraft["display"])}
            />
            {form.display === "RANGE" ? (
              <Field
                label={t("Upper price (USD)")}
                value={form.upper}
                keyboardType="decimal-pad"
                editable={!disabled}
                onChangeText={(v) => change("upper", v)}
              />
            ) : null}
            <Choice
              required
              label={t("Tax category")}
              value={
                tax
                  ? {
                      ...tax,
                      label:
                        taxCodes.data?.find((c) => c.id === tax.id)?.name ??
                        t("Tax category"),
                    }
                  : null
              }
              disabled={disabled || taxCodes.isPending || !taxCodes.data}
              queryKey={[
                "org",
                org.id,
                user.id,
                "tax-code-choices",
                taxCodes.dataUpdatedAt,
              ]}
              onChange={(v) => {
                setTax(v);
                change("tax", v.id);
              }}
              load={async (search, page) => {
                const rows = (taxCodes.data ?? []).filter((c) =>
                  (c.name + " " + c.description)
                    .toLowerCase()
                    .includes(search.toLowerCase()),
                ).sort((a,b)=>Number(b.name.toLowerCase().includes(search.toLowerCase()))-Number(a.name.toLowerCase().includes(search.toLowerCase())));
                return {
                  items: rows.slice((page - 1) * 25, page * 25).map((c) => ({
                    id: c.id,
                    label: c.name,
                    detail: c.description.length > 180 ? `${c.description.slice(0,180)}…` : c.description,
                  })),
                  has_more: page * 25 < rows.length,
                };
              }}
            />
            <CollapsibleContent open={!!tax}>
              {tax ? <View style={{gap:8}}>
                <Label>{t("Selected tax category details")}</Label>
                <Muted>{taxCodes.data?.find(code=>code.id===tax.id)?.description}</Muted>
              </View> : null}
            </CollapsibleContent>
            {taxCodes.error ? (
              <ErrorState
                message={errorText(
                  taxCodes.error,
                  t("Unable to load. Try again."),
                )}
                onRetry={() => void taxCodes.refetch()}
              />
            ) : null}
          </Card>
        ) : null}
        {embedded || tab === "rules" ? (
          <>
            <Card
              title={t("Booking & publishing")}
              description={t(
                "Advance booking limits and whether clients can see this service.",
              )}
            >
              {!embedded
                ? number(
                    "before",
                    "Buffer before (minutes)",
                    "From 0 to 1440 minutes.",
                  )
                : null}
              {!embedded
                ? number(
                    "after",
                    "Buffer after (minutes)",
                    "From 0 to 1440 minutes.",
                  )
                : null}
              {number("advance", "Minimum advance notice (minutes)")}
              {number(
                "days",
                "Maximum advance booking (days)",
                "Leave blank for no limit. Maximum 3650 days.",
              )}
              {number(
                "limit",
                "Daily limit per worker",
                "Leave blank for no limit. Maximum 1000 visits.",
              )}
              <Field
                label={t("No-show fee (USD)")}
                value={form.noShow}
                keyboardType="decimal-pad"
                editable={!disabled}
                onChangeText={(v) => change("noShow", v)}
              />
              <Muted>
                {t(
                  "Leave the fee blank to use the branch or organization policy.",
                )}
              </Muted>
              <ToggleField
                label={t("Accept tips")}
                value={form.tips}
                disabled={disabled}
                onChange={(v) => change("tips", v)}
              />
              <Label>{t("Visibility")}</Label>
              {!service ? (
                <ToggleField
                  label={t("Active")}
                  value={form.active}
                  disabled={disabled}
                  onChange={(v) => change("active", v)}
                />
              ) : null}
              <ToggleField
                label={t("Visible in online booking")}
                value={form.public}
                disabled={disabled}
                onChange={(v) => change("public", v)}
              />
              <PaymentPolicyFields
                label="Override customer payment policy for this service"
                value={form.paymentPolicy}
                disabled={disabled}
                onChange={(v) => change("paymentPolicy", v)}
              />
            </Card>
          </>
        ) : null}
      </ResponsiveGrid>
      {!embedded ? <ScreenFooter>
        {!form.name.trim() ? <Muted>{t("Enter a name in Details.")}</Muted> : null}
        {!form.tax ? <Muted>{t("Choose a tax category in Pricing.")}</Muted> : null}
        {!form.price.trim() ? <Muted>{t("Enter a price in Pricing (0 for a free service).")}</Muted> : null}
        {actions}
      </ScreenFooter> : null}
    </Container>
  );
}
