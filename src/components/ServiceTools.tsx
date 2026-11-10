import { isAxiosError } from "axios";
import { ServiceAddonEditor } from "./ServiceAddonEditor";
import { ToggleField } from "./ToggleField";
import { SheetPresence } from "./SheetPresence";
import { LocalValidationError } from "../lib/validationError";
import { useNow } from "../hooks/useNow";
import { useState } from "react";
import { View } from "react-native";
import { Copy, Check, Plus, Pencil, Trash2, Languages, Puzzle, SlidersHorizontal } from "lucide-react-native";
import { fonts, useTheme } from "../design/theme";
import { Tabs, EmptyState, ErrorState } from "./PageElements";
import { TabPanel } from "./TabPanel";
import { TranslationSheet } from "./OrganizationTranslations";
import { addonTerms } from "../lib/addonTerms";
import { useUnsavedChanges } from "../hooks/useUnsavedChanges";
import { useQuery } from "@tanstack/react-query";
import { api, errorText } from "../lib/session";
import { useOrganization, permits } from "../lib/organizations";
import { usePreferences } from "../lib/preferences";
import { useT } from "../lib/i18n";
import { parseUsd } from "../lib/money";
import { Card, Label, Muted, Button } from "./ui";
import { FormSheet, type FormField } from "./FormSheet";
import { Sheet } from "./Sheet";
import { Field } from "./Field";
import { OptionPicker, CheckField } from "./WorkflowControls";
import { DateField } from "./DateField";
import { TimeField } from "./TimeField";
import { ApiChoice, type EntityChoice } from "./ApiChoice";
import { LoadingState } from "./LoadingState";
import { useWorkspaceAction } from "../hooks/useWorkspaceAction";
import { ActionFeedback } from "./ActionFeedback";
import type {
  ServiceDetail,
  ServiceAddon,
  BranchAttachment,
  WorkerAttachment,
  ServicePriceRow,
} from "../types/service.types";
const reason: FormField = {
  key: "reason",
  label: "Reason",
  required: true,
  maxLength: 500,
};
function money(cents: number, currency: string) {
  return new Intl.NumberFormat(usePreferences.getState().locale, {
    style: "currency",
    currency,
  }).format(cents / 100);
}
function requiredReason(value: unknown) {
  const r = String(value ?? "").trim();
  if (r.length < 3)
    throw new LocalValidationError("Enter a reason of at least 3 characters.");
  return r;
}
export function ServiceAddons({ service: s, loadError, retry }: { service: ServiceDetail; loadError?: string; retry?: () => void }) {
  const t = useT(), { colors } = useTheme(),
    [tab, setTab] = useState("catalog"),
    [scope, setScope] = useState(""),
    [scopeKind, setScopeKind] = useState("branch"),
    org = useOrganization((x) => x.organization)!,
    base = `/orgs/${org.id}/services/${s.id}/addons`,
    [mode, setMode] = useState<
      | { kind: "edit" | "remove" | "override" | "reset" | "translations"; addon: ServiceAddon; availability?: "inherit" | "false" }
      | { kind: "create" | "copy" }
      | null
    >(null);
  const q = useQuery({
    queryKey: ["org", org.id, "service-addons", s.id],
    queryFn: async ({ signal }) =>
      (await api.get<ServiceAddon[]>(base, { signal })).data,
  });
  const readError = loadError || (q.error ? errorText(q.error, t("Unable to load. Try again.")) : undefined);
  const accessDenied = isAxiosError(q.error) && [401, 403].includes(q.error.response?.status ?? 0);
  const recover = () => { retry?.(); void q.refetch(); };
  const wide = permits(org, ["UPDATE_SERVICE"], true),
    edit = permits(org, ["UPDATE_SERVICE"]);
  const branches = s.branch_services.filter(b => org.branch_scope === null || org.branch_scope.includes(b.branch_id));
  const workers = s.service_workers.filter(w => org.branch_scope === null || (!!w.branch_id && org.branch_scope.includes(w.branch_id)));
  const options = scopeKind === "branch"
    ? branches.map(b => ({ value: `b:${b.id}`, label: `${b.branch.name}${b.is_active === false ? ` · ${t("Service disabled")}` : ""}` }))
    : workers.map(w => ({ value: `w:${w.id}`, label: `${w.worker.user.first_name} ${w.worker.user.last_name} · ${w.branch?.name ?? t("All branches")}` }));
  const activeScope = options.some(o => o.value === scope) ? scope : options[0]?.value ?? "";
  const branch = branches.find(b => `b:${b.id}` === activeScope);
  const worker = workers.find(w => `w:${w.id}` === activeScope);
  return (
    <View style={{ gap: 20 }}>
      <View style={{ gap: 12 }}>
        <View style={{ gap: 4 }}>
          <Label style={{ fontFamily: fonts.semibold }}>{t("Add-on settings")}</Label>
          <Muted>{t("Create optional extras, then choose where and by whom they can be offered.")}</Muted>
        </View>
        {wide && tab === "catalog" ? <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          <Button variant="outline" leading={<Copy size={16} color={colors.text} />} label={t("Copy from another service")} disabled={!!readError} onPress={() => !readError && setMode({ kind: "copy" })} />
          <Button leading={<Plus size={16} color={"#ffffff"} />} label={t("Add add-on")} disabled={!!readError} onPress={() => !readError && setMode({ kind: "create" })} />
        </View> : null}
      </View>
      {loadError ? <ErrorState message={loadError} onRetry={recover} /> : null}
      <Tabs value={tab} onChange={setTab} items={[
        { value: "catalog", label: t("Add-ons"), icon: <Puzzle size={16} color={colors["text-muted"]} /> },
        { value: "availability", label: t("Availability"), icon: <SlidersHorizontal size={16} color={colors["text-muted"]} /> },
      ]} />
      <TabPanel value={tab}>
        {q.isPending ? <LoadingState /> : q.error ? <ErrorState message={errorText(q.error, t("Unable to load. Try again."))} onRetry={() => void q.refetch()} /> : !q.data?.length ? <EmptyState title={t("No add-ons yet")} description={t("Create an add-on before configuring where it is offered.")} /> : tab === "catalog" ? <View style={{ borderTopWidth: 1, borderColor: colors.border }}>
          {q.data.map(a => <View key={a.id} style={{ paddingVertical: 16, borderBottomWidth: 1, borderColor: colors.border, gap: 12 }}>
            <View style={{ gap: 4 }}>
              <Label style={{ fontFamily: fonts.semibold }}>{a.name}{a.is_active === false ? ` · ${t("Inactive")}` : ""}</Label>
              <Muted>{a.description || t("No customer-facing description")}</Muted>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
                <Muted style={{ fontSize: 12 }}>+{a.duration_minutes} {t("min")}</Muted>
                <Muted style={{ fontSize: 12 }}>+{money(a.price_cents, a.currency)}</Muted>
                <Muted style={{ fontSize: 12 }}>{t(a.stripe_tax_code ? "Different tax category" : "Same as service")}</Muted>
                <Muted style={{ fontSize: 12 }}>{t("{{count}} location or worker settings", { count: (a.branch_overrides?.length ?? 0) + (a.worker_overrides?.length ?? 0) })}</Muted>
              </View>
            </View>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
              {permits(org, ["MANAGE_ORG_SETTINGS"], true) ? <Button size="sm" variant="outline" label={t("Translations")} leading={<Languages size={14} color={colors.text} />} disabled={!!readError} onPress={() => !readError && setMode({ kind: "translations", addon: a })} /> : null}
              {wide ? <>
                <Button size="sm" variant="outline" label={t("Edit")} leading={<Pencil size={14} color={colors.text} />} disabled={!!readError} onPress={() => !readError && setMode({ kind: "edit", addon: a })} />
                <Button size="sm" variant="danger" label={t("Retire")} leading={<Trash2 size={14} color={"#ffffff"} />} disabled={!!readError} onPress={() => !readError && setMode({ kind: "remove", addon: a })} />
              </> : null}
            </View>
          </View>)}
        </View> : <View style={{ gap: 16 }}>
          <Card>
            <Label style={{ fontFamily: fonts.semibold }}>{t("Whose availability are you editing?")}</Label>
            <Muted>{t("Branch settings apply first. A worker can then have a more specific setting.")}</Muted>
            <Tabs value={scopeKind} onChange={v => { setScopeKind(v); setScope(""); }} items={[{ value: "branch", label: t("Branch") }, { value: "worker", label: t("Worker") }]} />
            <OptionPicker label={t(scopeKind === "branch" ? "Branch to configure" : "Worker assignment to configure")} value={activeScope} onChange={setScope} options={options} />
          </Card>
          {branch || worker ? q.data.map(a => {
            const terms = addonTerms(a, branch, worker);
            return <Card key={a.id} style={{ padding: 16, gap: 10 }}>
              <Label style={{ fontFamily: fonts.semibold }}>{a.name}</Label>
              <Muted>{t(terms.customized ? branch ? "Branch setting" : "Worker setting" : terms.inheritedSource)}</Muted>
              <Muted>{t(terms.available ? "Offered" : "Not offered")} · +{terms.duration} {t("min")} · +{money(terms.price, a.currency)}</Muted>
              {!terms.inheritedAvailable ? <Muted>{t("Enable the inherited setting before offering this add-on here.")}</Muted> : null}
              <ToggleField label={t("Offered")} value={terms.available} disabled={!!readError || !edit || !terms.inheritedAvailable} onChange={available=>!readError&&setMode({kind:"override",addon:a,availability:available?"inherit":"false"})}/>
              {edit ? <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                <Button size="sm" variant="outline" label={t("Edit")} disabled={!!readError} onPress={() => !readError && setMode({ kind: "override", addon: a })} />
                {terms.customized ? <Button size="sm" variant="ghost" label={t(branch ? "Use service default" : "Use branch setting")} disabled={!!readError} onPress={() => !readError && setMode({ kind: "reset", addon: a })} /> : null}
              </View> : null}
            </Card>;
          }) : <Muted>{t("Choose a branch or worker assignment to review add-on availability.")}</Muted>}
        </View>}
      </TabPanel>
      <SheetPresence>{accessDenied ? null : mode?.kind === "copy" ? (
        <CopyAddons loadError={readError} retry={recover} service={s} onClose={() => setMode(null)} />
      ) : mode?.kind === "translations" ? (
        <TranslationSheet loadError={readError} retry={recover} orgId={org.id} entityId={mode.addon.id} onClose={() => setMode(null)} />
      ) : mode?.kind === "override" || mode?.kind === "reset" ? (
        <AddonOverride
          loadError={readError}
          retry={recover}
          service={s}
          addon={mode.addon}
          initialScope={activeScope}
          reset={mode.kind === "reset"}
          initialAvailability={mode.availability}
          onClose={() => setMode(null)}
        />
      ) : mode?.kind === "create" || mode?.kind === "edit" ? (
        <ServiceAddonEditor loadError={readError} retry={recover} service={s} addon={mode.kind === "edit" ? mode.addon : undefined} onClose={()=>setMode(null)}/>
      ) : mode?.kind === "remove" ? (
        <FormSheet
          disabled={!!readError}
          summary={readError ? <ErrorState message={readError} onRetry={recover} /> : undefined}
          title="Retire add-on?"
          description={`${t("{{name}} will no longer be available for new bookings.", { name: mode.addon.name })} ${t("Existing bookings keep the add-on name, duration, and price captured when they were created. This action cannot be undone from this page.")}`}
          fields={[{ ...reason, label: "Reason for retirement", minLength: 3, multiline: true, placeholder: "Why is this add-on no longer offered?" }]}
          submitLabel="Retire add-on"
          submitVariant="danger"
          confirmationLabel="I understand this removes the add-on from new bookings while preserving existing booking records."
          permissions={["UPDATE_SERVICE"]} wide onClose={()=>setMode(null)}
          write={v=>{if(readError) throw new LocalValidationError(readError);return api.delete(`${base}/${mode.addon.id}`,{data:{reason:requiredReason(v.reason),confirmation:true}});}}
        />
      ) : null}</SheetPresence>
    </View>
  );
}
function CopyAddons({
  service: s,
  loadError,
  retry,
  onClose,
}: {
  service: ServiceDetail;
  loadError?: string;
  retry?: () => void;
  onClose: () => void;
}) {
  const { colors } = useTheme();
  const t = useT(),
    action = useWorkspaceAction(["UPDATE_SERVICE"], true),
    [source, setSource] = useState<EntityChoice | null>(null),
    [selected, setSelected] = useState<string[]>([]),
    [why, setWhy] = useState(""),
    [confirm, setConfirm] = useState(false),
    [closeRequest, setCloseRequest] = useState<(() => void) | null>(null),
    locked = !!loadError || action.busy || action.uncertain;
  const dirty = !!(source || selected.length || why.trim());
  useUnsavedChanges(dirty ? JSON.stringify({ source: source?.id, selected, why }) : null, action.busy);
  const q = useQuery({
    queryKey: ["org", action.org.id, "copy-addon-source", source?.id],
    enabled: !!source && source.id !== s.id,
    queryFn: async ({ signal }) =>
      (
        await api.get<ServiceAddon[]>(
          `/orgs/${action.org.id}/services/${source!.id}/addons`,
          { signal },
        )
      ).data,
  });
  const requestClose = (dismiss: () => void) => {
    if (action.busy) return;
    if (dirty) setCloseRequest(() => () => dismiss());
    else dismiss();
  };
  return (
    <Sheet
      title={t("Copy add-ons")}
      onClose={onClose}
      beforeClose={requestClose}
      busy={action.busy}
    >
      {dismiss => <>
      {loadError ? <ErrorState message={loadError} onRetry={() => retry?.()} /> : null}
      <Muted>{t("Copies become independent add-ons on this service. Branch and worker settings are not copied. New AI translations are generated for the copies.")}</Muted>
      {closeRequest ? <Card>
        <Label accessibilityRole="alert">{t("Discard changes?")}</Label>
        <Muted>{t("You have unsaved changes. Discard them and leave?")}</Muted>
        <Button label={t("Keep editing")} onPress={() => setCloseRequest(null)} />
        <Button variant="danger" label={t("Discard changes")} onPress={closeRequest} />
      </Card> : null}
      <ApiChoice
        label={t("Source service")}
        url={`/orgs/${action.org.id}/services`}
        params={{ has_addons: true }}
        excludeIds={[s.id]}
        value={source}
        onChange={(v) => {
          setSource(v);
          setSelected([]);
          setConfirm(false);
        }}
        disabled={locked}
      />
      {source && q.isPending ? <LoadingState /> : null}
      {source?.id === s.id ? <Muted>{t("Choose a different source service.")}</Muted> : source && q.data?.length === 0 ? <Muted>{t("This service has no add-ons to copy.")}</Muted> : null}
      {q.error ? (
        <ErrorState
          message={errorText(q.error, t("Unable to load. Try again."))}
          onRetry={() => void q.refetch()}
        />
      ) : null}
      {q.data?.map((a) => (
        <CheckField
          key={a.id}
          label={`${a.name} · +${a.duration_minutes} ${t("min")} · ${money(a.price_cents, a.currency)}`}
          value={selected.includes(a.id)}
          disabled={locked}
          onChange={(checked) => {
            setSelected((v) =>
              checked ? [...v, a.id] : v.filter((id) => id !== a.id),
            );
            setConfirm(false);
          }}
        />
      ))}
      <View style={{ borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 16, gap: 12 }}>
      <Field
        label={t("Reason for copying these add-ons")}
        required
        multiline
        style={{ minHeight: 72, textAlignVertical: "top" }}
        placeholder={t("Record why this change is being made.")}
        value={why}
        editable={!locked}
        onChangeText={(v) => {
          setWhy(v);
          setConfirm(false);
        }}
        maxLength={500}
      />
      <CheckField
        label={t("I confirm the copied terms will become independent service defaults.")}
        value={confirm}
        onChange={setConfirm}
        disabled={locked}
      />
      </View>
      <ActionFeedback action={action} />
      <View style={{ flexDirection: "row", justifyContent: "flex-end", flexWrap: "wrap", gap: 8 }}>
      <Button label={t("Cancel")} variant="secondary" disabled={action.busy} onPress={() => requestClose(dismiss)} />
      <Button
        label={t("Copy selected")}
        loading={action.busy}
        disabled={
          locked ||
          !confirm ||
          why.trim().length < 3 ||
          !source ||
          !selected.length ||
          q.isFetching || q.isError ||
          source?.id === s.id
        }
        onPress={() =>
          !locked && !q.error && !q.isFetching && void action
            .run(() =>
              api.post(`/orgs/${action.org.id}/services/${s.id}/addons/copy`, {
                source_service_id: source!.id,
                addon_ids: selected,
                reason: why.trim(),
                confirmation: true,
              }),
            )
            .then((r) => {
              if (r) onClose();
            })
        }
      />
      </View>
      </>}
    </Sheet>
  );
}
function AddonOverride({
  service: s,
  addon: a,
  initialScope = "",
  reset = false,
  initialAvailability,
  loadError,
  retry,
  onClose,
}: {
  service: ServiceDetail;
  addon: ServiceAddon;
  initialScope?: string;
  reset?: boolean;
  initialAvailability?: "inherit" | "false";
  loadError?: string;
  retry?: () => void;
  onClose: () => void;
}) {
  const { colors } = useTheme();
  const t = useT(),
    org = useOrganization((x) => x.organization)!,
    [scope, setScope] = useState(initialScope);
  const branches = s.branch_services.filter(
      (b) =>
        org.branch_scope === null || org.branch_scope.includes(b.branch_id),
    ),
    workers = s.service_workers.filter(
      (w) =>
        org.branch_scope === null ||
        (!!w.branch_id && org.branch_scope.includes(w.branch_id)),
    );
  const b = branches.find((b) => `b:${b.id}` === scope),
    w = workers.find((w) => `w:${w.id}` === scope),
    terms = addonTerms(a, b, w),
    override = terms.current;
  return (
    <>
      <SheetPresence>{!(b || w) ? (
        <Sheet title={t("Branch and worker overrides")} onClose={onClose}>
          <OptionPicker
            label={t("Apply to")}
            value={scope}
            options={[
              ...branches.map((b) => ({
                value: `b:${b.id}`,
                label: b.branch.name,
              })),
              ...workers.map((w) => ({
                value: `w:${w.id}`,
                label: `${w.worker.user.first_name} ${w.worker.user.last_name} · ${w.branch?.name ?? t("All branches")}`,
              })),
            ]}
            onChange={setScope}
          />
        </Sheet>
      ) : null}</SheetPresence>
      <SheetPresence>{b || w ? (
        <FormSheet
          key={scope}
          disabled={!!loadError}
          title={reset ? "Restore inherited defaults" : t("Edit {{name}}", { name: a.name })}
          description="Override only the values that should differ from the inherited defaults."
          resetAction={reset ? undefined : { label: "Restore inherited defaults", disabled: !terms.customized, values: { available: "inherit", duration: "", price: "" } }}
          cancelLabel="Cancel"
          submitLabel={reset ? "Restore inherited defaults" : "Save setting"}
          confirmationLabel="I confirm this setting applies to new bookings for the selected scope."
          summary={<View style={{ backgroundColor: colors["surface-muted"], borderRadius: 8, padding: 12, gap: 4 }}>
            {loadError ? <ErrorState message={loadError} onRetry={() => retry?.()} /> : null}
            <Muted>{b?.branch.name ?? `${w!.worker.user.first_name} ${w!.worker.user.last_name}`}</Muted>
            <Muted>{t("Inherited from {{source}}", { source: t(terms.inheritedSource) })}</Muted>
            <Label>{t(terms.inheritedAvailable ? "Offered" : "Not offered")} · +{terms.inheritedDuration} {t("min")} · +{money(terms.inheritedPrice, a.currency)}</Label>
          </View>}
          permissions={["UPDATE_SERVICE"]}
          onClose={initialScope ? onClose : () => setScope("")}
          fields={reset ? [reason] : [
            {
              key: "available",
              label: "Availability",
              type: "select",
              initial: initialAvailability ?? (override?.is_available == null ? "inherit" : String(override.is_available)),
              options: [
                { value: "inherit", label: `${t("Inherit")} · ${t(terms.inheritedAvailable ? "Offered" : "Not offered")}` },
                ...(terms.inheritedAvailable ? [{ value: "true", label: "Offered" }] : []),
                { value: "false", label: "Not offered" },
              ],
            },
            {
              key: "duration",
              label: "Additional time",
              placeholder: `${t("Inherited")}: ${terms.inheritedDuration} ${t("min")}`,
              type: "number",
              initial:
                override?.duration_override_minutes == null
                  ? ""
                  : String(override.duration_override_minutes),
            },
            {
              key: "price",
              label: "Additional price",
              placeholder: `${t("Inherited")}: ${(terms.inheritedPrice / 100).toFixed(2)}`,
              type: "number",
              initial:
                override?.price_override_cents == null
                  ? ""
                  : (override.price_override_cents / 100).toFixed(2),
            },
            { ...reason, label: "Reason for this availability or pricing change", multiline: true, placeholder: "Record why this change is being made." },
          ]}
          write={(values) => {
            if (loadError) throw new LocalValidationError(loadError);
            const v = reset ? { ...values, available: "inherit", duration: "", price: "" } : values;
            if (v.available === "true" && !terms.inheritedAvailable) throw new LocalValidationError(t("Enable the inherited setting before offering this add-on here."));
            const duration = String(v.duration).trim()
                ? Number(v.duration)
                : null,
              price = String(v.price).trim() ? parseUsd(String(v.price)) : null;
            if (
              (duration !== null &&
                (!Number.isInteger(duration) ||
                  duration < 0 ||
                  duration > 1440)) ||
              (String(v.price).trim() && price === null)
            )
              throw new LocalValidationError(
                t("Check the price and duration."),
              );
            return api.patch(
              `/orgs/${org.id}/services/${s.id}/addons/${a.id}/${b ? `branches/${b.branch_id}` : `workers/${w!.worker_id}`}`,
              {
                is_available:
                  v.available === "inherit" ? null : v.available === "true",
                duration_override_minutes: duration,
                price_override_cents: price,
                reason: requiredReason(v.reason),
                confirmation: true,
              },
              { params: w?.branch_id ? { branch_id: w.branch_id } : undefined },
            );
          }}
        />
      ) : null}</SheetPresence>
    </>
  );
}
export function AssignmentEditor({
  serviceId,
  branch,
  worker,
  inline = false,
  lifecycleOnly = false,
  controls = "both",
  compact = false,
  loadError,
  retry,
}: {
  serviceId: string;
  loadError?: string;
  retry?: () => void;
  lifecycleOnly?: boolean;
  controls?: "both" | "availability" | "remove";
  compact?: boolean;
  inline?: boolean;
  branch?: BranchAttachment;
  worker?: WorkerAttachment;
}) {
  const { colors } = useTheme();
  const t = useT(),
    org = useOrganization((s) => s.organization)!,
    [mode, setMode] = useState<"edit" | "remove" | null>(null),
    record = branch ?? worker;
  if (
    !record ||
    !permits(org, ["UPDATE_SERVICE"]) ||
    (org.branch_scope !== null &&
      (!record.branch_id || !org.branch_scope.includes(record.branch_id)))
  )
    return null;
  const fields: FormField[] = [
    {
      key: "active",
      label: "Active",
      type: "check",
      initial: record.is_active,
    },
    ...(branch
      ? [
          {
            key: "activation_mode",
            label: "When reactivating",
            type: "service-activation" as const,
            activationBranch: true,
            initial: "RESTORE",
            options: [
              { value: "RESTORE", label: "Restore previous setup" },
              { value: "START_FRESH", label: "Start fresh" },
            ],
          },
        ]
      : [
          {
            key: "skill_level",
            label: "Skill level",
            type: "select" as const,
            initial: worker?.skill_level ?? "",
            options: [
              { value: "", label: "Not specified" },
              { value: "JUNIOR", label: "Junior" },
              { value: "SENIOR", label: "Senior" },
              { value: "MASTER", label: "Master" },
            ],
          },
        ]),
    ...(
      [
        ["duration_override_minutes", "Duration override (minutes)"],
        ["buffer_before_override_minutes", "Buffer before (minutes)"],
        ["buffer_after_override_minutes", "Buffer after (minutes)"],
        ["daily_limit_override", "Daily limit"],
        ["no_show_fee_override", "No-show fee"],
      ] as const
    ).map(([key, label]) => ({
      key,
      label,
      type: "number" as const,
      initial: record[key] == null ? "" : String(record[key]),
    })),
    reason,
  ];
  return (
    <>
      {controls !== "remove" ? <Button
        variant={compact ? "ghost" : "outline"}
        size={compact ? "sm" : "md"}
        textColor={compact && record.is_active ? colors.success : undefined}
        leading={compact ? (record.is_active ? <Check size={14} color={colors.success} /> : <Plus size={14} color={colors["text-muted"]} />) : undefined}
        style={compact ? { borderRadius: 8, minWidth: 112, backgroundColor: record.is_active ? colors["success-subtle"] : "transparent", borderWidth: record.is_active ? 0 : 1, borderStyle: "dashed", borderColor: colors.border } : undefined}
        label={t(
          compact ? (record.is_active ? "Active" : "Inactive") : lifecycleOnly
            ? "Change availability"
            : inline
              ? "Settings"
              : "Edit assignment",
        )}
        disabled={!!loadError} onPress={() => !loadError && setMode("edit")}
      /> : null}
      {controls !== "availability" ? <Button
        variant="outline"
        label={compact ? "" : t("Remove assignment")}
        accessibilityLabel={t(worker ? "Remove worker from this service" : "Remove assignment")}
        leading={compact ? <Trash2 size={16} color={colors["text-muted"]} /> : undefined}
        disabled={!!loadError} onPress={() => !loadError && setMode("remove")}
      /> : null}
      <SheetPresence>{mode ? (
        <FormSheet
          disabled={!!loadError}
          inline={inline && mode === "edit"}
          title={mode === "edit" ? "Edit assignment" : worker ? "Remove worker from service?" : "Remove assignment"}
          description={mode === "remove" && worker
            ? worker.branch_id
              ? "This branch assignment and its worker-specific service settings will be removed. Audit history is kept."
              : "This all-branches assignment and its worker-specific service settings will be removed. Audit history is kept."
            : "Existing bookings are not cancelled or refunded. Blank overrides inherit their parent values."}
          summary={loadError ? <ErrorState message={loadError} onRetry={() => retry?.()} /> : mode === "remove" && worker ? <Label>{worker.worker.user.first_name} {worker.worker.user.last_name}</Label> : undefined}
          submitLabel={mode === "remove" && worker ? "Remove worker" : undefined}
          submitVariant={mode === "remove" ? "danger" : "primary"}
          cancelLabel="Cancel"
          permissions={["UPDATE_SERVICE"]}
          fields={
            mode === "edit"
              ? lifecycleOnly
                ? fields.filter((f) =>
                    ["active", "activation_mode", "reason"].includes(f.key),
                  )
                : fields
              : [{ ...reason, multiline: true, placeholder: worker ? "Why is this worker being removed from the service?" : undefined }]
          }
          onClose={() => setMode(null)}
          write={(v) => {
            if (loadError) throw new LocalValidationError(loadError);
            const url = `/orgs/${org.id}/services/${serviceId}/${branch ? `branches/${branch.branch_id}` : `workers/${worker!.worker_id}`}`,
              params = worker?.branch_id
                ? { branch_id: worker.branch_id }
                : undefined,
              why = requiredReason(v.reason);
            if (mode === "remove")
              return api.delete(url, { params, data: { reason: why } });
            const numeric = Object.fromEntries(
              [
                "duration_override_minutes",
                "buffer_before_override_minutes",
                "buffer_after_override_minutes",
                "daily_limit_override",
                "no_show_fee_override",
              ].map((k) => [k, String(v[k]).trim() ? Number(v[k]) : null]),
            );
            if (
              !lifecycleOnly &&
              Object.values(numeric).some(
                (n) => n !== null && (!Number.isFinite(n) || n < 0),
              )
            )
              throw new LocalValidationError(t("Enter valid override values."));
            return api.patch(
              url,
              {
                ...(lifecycleOnly ? {} : numeric),
                is_active: !!v.active,
                reason: why,
                ...(branch
                  ? { activation_mode: v.activation_mode }
                  : lifecycleOnly
                    ? {}
                    : { skill_level: v.skill_level || null }),
              },
              { params },
            );
          }}
        />
      ) : null}</SheetPresence>
    </>
  );
}
export function ServicePriceOverrides({
  service: s,
}: {
  service: ServiceDetail;
}) {
  const t = useT(),
    org = useOrganization((x) => x.organization)!,
    [open, setOpen] = useState(false);
  const q = useQuery({
    queryKey: ["org", org.id, "price-history", s.id],
    queryFn: async ({ signal }) =>
      (
        await api.get<ServicePriceRow[]>(
          `/orgs/${org.id}/services/${s.id}/prices`,
          { signal },
        )
      ).data,
  });
  const name = (r: ServicePriceRow) =>
    [
      r.branch_id
        ? (s.branch_services.find((b) => b.branch_id === r.branch_id)?.branch
            .name ?? t("Branch"))
        : t("All branches"),
      r.worker_id
        ? (() => {
            const w = s.service_workers.find((w) => w.worker_id === r.worker_id)
              ?.worker.user;
            return w ? `${w.first_name} ${w.last_name}` : t("Worker");
          })()
        : t("All workers"),
    ].join(" · ");
  return (
    <Card>
      <Label>{t("Price history and overrides")}</Label>
      {q.isPending ? <LoadingState /> : null}
      {q.error ? (
        <ErrorState
          message={errorText(q.error, t("Unable to load. Try again."))}
          onRetry={() => void q.refetch()}
        />
      ) : null}
      {q.data?.map((r) => (
        <Card key={r.id}>
          <Label>
            {money(r.price_cents, r.currency)} · {name(r)}
          </Label>
          <Muted>
            {new Date(r.active_from).toLocaleString()} –{" "}
            {r.active_to
              ? new Date(r.active_to).toLocaleString()
              : t("Current")}
          </Muted>
          {r.reason ? <Muted>{r.reason}</Muted> : null}
        </Card>
      ))}
      {permits(org, ["UPDATE_SERVICE"]) ? (
        <Button
          variant="outline"
          label={t("Set price override")}
          onPress={() => setOpen(true)}
        />
      ) : null}
      <SheetPresence>{open ? (
        <PriceOverrideEditor service={s} onClose={() => setOpen(false)} />
      ) : null}</SheetPresence>
    </Card>
  );
}
function PriceOverrideEditor({
  service: s,
  onClose,
}: {
  service: ServiceDetail;
  onClose: () => void;
}) {
  const now = useNow();
  const t = useT(),
    action = useWorkspaceAction(["UPDATE_SERVICE"]),
    [branch, setBranch] = useState(action.org.branch_scope?.[0] ?? ""),
    [worker, setWorker] = useState(""),
    [price, setPrice] = useState(""),
    [why, setWhy] = useState(""),
    [scheduled, setScheduled] = useState(false),
    [date, setDate] = useState(""),
    [time, setTime] = useState("09:00"),
    [confirm, setConfirm] = useState(false),
    locked = action.busy || action.uncertain;
  const branches = s.branch_services.filter(
      (b) =>
        action.org.branch_scope === null ||
        action.org.branch_scope.includes(b.branch_id),
    ),
    workers = [
      ...new Map(
        s.service_workers
          .filter((w) => !w.branch_id || w.branch_id === branch)
          .map((w) => [w.worker_id, w]),
      ).values(),
    ],
    cents = parseUsd(price);
  return (
    <Sheet title={t("Set price override")} busy={action.busy} onClose={onClose}>
      <OptionPicker
        label={t("Branch")}
        value={branch}
        options={[
          ...(action.org.branch_scope === null
            ? [{ value: "", label: t("All branches") }]
            : []),
          ...branches.map((b) => ({
            value: b.branch_id,
            label: b.branch.name,
          })),
        ]}
        onChange={(v) => {
          setBranch(v);
          setWorker("");
          setConfirm(false);
        }}
        disabled={locked}
      />
      <OptionPicker
        label={t("Worker")}
        value={worker}
        options={[
          { value: "", label: t("All workers") },
          ...workers.map((w) => ({
            value: w.worker_id,
            label: `${w.worker.user.first_name} ${w.worker.user.last_name}`,
          })),
        ]}
        onChange={(v) => {
          setWorker(v);
          setConfirm(false);
        }}
        disabled={locked}
      />
      <Field
        label={`${t("Price")} (${s.base_currency})`}
        value={price}
        keyboardType="decimal-pad"
        editable={!locked}
        onChangeText={(v) => {
          setPrice(v);
          setConfirm(false);
        }}
      />
      <Field
        label={t("Reason")}
        value={why}
        onChangeText={(v) => {
          setWhy(v);
          setConfirm(false);
        }}
        editable={!locked}
        maxLength={255}
      />
      <CheckField
        label={t("Schedule a future price change")}
        value={scheduled}
        onChange={(v) => {
          setScheduled(v);
          setConfirm(false);
        }}
        disabled={locked}
      />
      {scheduled ? (
        <>
          <Muted>{Intl.DateTimeFormat().resolvedOptions().timeZone}</Muted>
          <DateField
            label={t("Date")}
            value={date}
            onChange={(v) => {
              setDate(v);
              setConfirm(false);
            }}
            disabled={locked}
          />
          <TimeField
            label={t("Time")}
            value={time}
            onChange={(v) => {
              setTime(v);
              setConfirm(false);
            }}
            disabled={locked}
          />
        </>
      ) : null}
      <Muted>{t("Existing bookings keep their original price.")}</Muted>
      <CheckField
        label={t("I confirm the details above.")}
        value={confirm}
        onChange={setConfirm}
        disabled={locked}
      />
      <ActionFeedback action={action} />
      <Button
        label={t("Save changes")}
        loading={action.busy}
        disabled={
          locked ||
          !confirm ||
          cents === null ||
          cents > 2147483647 ||
          why.trim().length < 3 ||
          (action.org.branch_scope !== null && !branch) ||
          (scheduled && (!date || new Date(`${date}T${time}`).getTime() <= now))
        }
        onPress={() =>
          void action
            .run(() =>
              api.post(`/orgs/${action.org.id}/services/${s.id}/prices`, {
                branch_id: branch || null,
                worker_id: worker || null,
                price_cents: cents,
                currency: s.base_currency,
                reason: why.trim(),
                active_from: scheduled
                  ? new Date(`${date}T${time}`).toISOString()
                  : undefined,
              }),
            )
            .then((r) => {
              if (r) onClose();
            })
        }
      />
    </Sheet>
  );
}
