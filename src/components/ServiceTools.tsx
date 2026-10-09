import { ServiceAddonEditor } from "./ServiceAddonEditor";
import { ToggleField } from "./ToggleField";
import { SheetPresence } from "./SheetPresence";
import { LocalValidationError } from "../lib/validationError";
import { useNow } from "../hooks/useNow";
import { useState } from "react";
import { View } from "react-native";
import { Copy, Plus, Pencil, Trash2, Languages, Puzzle, SlidersHorizontal } from "lucide-react-native";
import { fonts, useTheme } from "../design/theme";
import { Tabs, EmptyState, ErrorState } from "./PageElements";
import { TabPanel } from "./TabPanel";
import { TranslationSheet } from "./OrganizationTranslations";
import { addonTerms } from "../lib/addonTerms";
import { useUnsavedChanges } from "../hooks/useUnsavedChanges";
import { useQuery } from "@tanstack/react-query";
import { api, errorText } from "../lib/session";
import { useOrganization, permits } from "../lib/organizations";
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
  return new Intl.NumberFormat(undefined, {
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
export function ServiceAddons({ service: s }: { service: ServiceDetail }) {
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
  const wide = permits(org, ["UPDATE_SERVICE"], true),
    edit = permits(org, ["UPDATE_SERVICE"]);
  const branches = s.branch_services.filter(b => org.branch_scope === null || org.branch_scope.includes(b.branch_id));
  const workers = s.service_workers.filter(w => org.branch_scope === null || (!!w.branch_id && org.branch_scope.includes(w.branch_id)));
  const options = scopeKind === "branch"
    ? branches.map(b => ({ value: `b:${b.id}`, label: b.branch.name }))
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
          <Button variant="outline" leading={<Copy size={16} color={colors.text} />} label={t("Copy from another service")} onPress={() => setMode({ kind: "copy" })} />
          <Button leading={<Plus size={16} color={"#ffffff"} />} label={t("Add add-on")} onPress={() => setMode({ kind: "create" })} />
        </View> : null}
      </View>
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
              {permits(org, ["MANAGE_ORG_SETTINGS"], true) ? <Button size="sm" variant="outline" label={t("Translations")} leading={<Languages size={14} color={colors.text} />} onPress={() => setMode({ kind: "translations", addon: a })} /> : null}
              {wide ? <>
                <Button size="sm" variant="outline" label={t("Edit")} leading={<Pencil size={14} color={colors.text} />} onPress={() => setMode({ kind: "edit", addon: a })} />
                <Button size="sm" variant="danger" label={t("Retire")} leading={<Trash2 size={14} color={"#ffffff"} />} onPress={() => setMode({ kind: "remove", addon: a })} />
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
              <ToggleField label={t("Offered")} value={terms.available} disabled={!edit || !terms.inheritedAvailable} onChange={available=>setMode({kind:"override",addon:a,availability:available?"inherit":"false"})}/>
              {edit ? <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                <Button size="sm" variant="outline" label={t("Edit")} onPress={() => setMode({ kind: "override", addon: a })} />
                {terms.customized ? <Button size="sm" variant="ghost" label={t(branch ? "Use service default" : "Use branch setting")} onPress={() => setMode({ kind: "reset", addon: a })} /> : null}
              </View> : null}
            </Card>;
          }) : <Muted>{t("Choose a branch or worker assignment to review add-on availability.")}</Muted>}
        </View>}
      </TabPanel>
      <SheetPresence>{mode?.kind === "copy" ? (
        <CopyAddons service={s} onClose={() => setMode(null)} />
      ) : mode?.kind === "translations" ? (
        <TranslationSheet orgId={org.id} entityId={mode.addon.id} onClose={() => setMode(null)} />
      ) : mode?.kind === "override" || mode?.kind === "reset" ? (
        <AddonOverride
          service={s}
          addon={mode.addon}
          initialScope={activeScope}
          reset={mode.kind === "reset"}
          initialAvailability={mode.availability}
          onClose={() => setMode(null)}
        />
      ) : mode?.kind === "create" || mode?.kind === "edit" ? (
        <ServiceAddonEditor service={s} addon={mode.kind === "edit" ? mode.addon : undefined} onClose={()=>setMode(null)}/>
      ) : mode?.kind === "remove" ? (
        <FormSheet title="Retire add-on" description="Existing bookings keep the add-on name, duration, and price captured when they were created. This action cannot be undone from this page." fields={[reason]} permissions={["UPDATE_SERVICE"]} wide onClose={()=>setMode(null)} write={v=>api.delete(`${base}/${mode.addon.id}`,{data:{reason:requiredReason(v.reason),confirmation:true}})}/>
      ) : null}</SheetPresence>
    </View>
  );
}
function CopyAddons({
  service: s,
  onClose,
}: {
  service: ServiceDetail;
  onClose: () => void;
}) {
  const t = useT(),
    action = useWorkspaceAction(["UPDATE_SERVICE"], true),
    [source, setSource] = useState<EntityChoice | null>(null),
    [selected, setSelected] = useState<string[]>([]),
    [why, setWhy] = useState(""),
    [confirm, setConfirm] = useState(false),
    [closeRequest, setCloseRequest] = useState<(() => void) | null>(null),
    locked = action.busy || action.uncertain;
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
  return (
    <Sheet
      title={t("Copy from another service")}
      onClose={onClose}
      beforeClose={dismiss => { if (dirty) setCloseRequest(() => () => dismiss()); else dismiss(); }}
      busy={action.busy}
    >
      {closeRequest ? <Card>
        <Label accessibilityRole="alert">{t("Discard changes?")}</Label>
        <Muted>{t("You have unsaved changes. Discard them and leave?")}</Muted>
        <Button label={t("Keep editing")} onPress={() => setCloseRequest(null)} />
        <Button variant="danger" label={t("Discard changes")} onPress={closeRequest} />
      </Card> : null}
      <ApiChoice
        label={t("Source service")}
        url={`/orgs/${action.org.id}/services`}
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
          label={`${a.name} · ${money(a.price_cents, a.currency)}`}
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
      <Field
        label={t("Reason")}
        value={why}
        editable={!locked}
        onChangeText={(v) => {
          setWhy(v);
          setConfirm(false);
        }}
        maxLength={500}
      />
      <CheckField
        label={t("I confirm the details above.")}
        value={confirm}
        onChange={setConfirm}
        disabled={locked}
      />
      <ActionFeedback action={action} />
      <Button
        label={t("Copy add-ons")}
        loading={action.busy}
        disabled={
          locked ||
          !confirm ||
          why.trim().length < 3 ||
          !selected.length ||
          q.isFetching || q.isError ||
          source?.id === s.id
        }
        onPress={() =>
          void action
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
    </Sheet>
  );
}
function AddonOverride({
  service: s,
  addon: a,
  initialScope = "",
  reset = false,
  initialAvailability,
  onClose,
}: {
  service: ServiceDetail;
  addon: ServiceAddon;
  initialScope?: string;
  reset?: boolean;
  initialAvailability?: "inherit" | "false";
  onClose: () => void;
}) {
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
      {" "}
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
          title={reset ? "Restore inherited defaults" : "Edit add-on override"}
          description="Leave a field blank to inherit its parent value."
          permissions={["UPDATE_SERVICE"]}
          onClose={initialScope ? onClose : () => setScope("")}
          fields={reset ? [reason] : [
            {
              key: "available",
              label: "Availability",
              type: "select",
              initial: initialAvailability ?? (override?.is_available == null ? "inherit" : String(override.is_available)),
              options: [
                { value: "inherit", label: "Inherit" },
                ...(terms.inheritedAvailable ? [{ value: "true", label: "Available" }] : []),
                { value: "false", label: "Unavailable" },
              ],
            },
            {
              key: "duration",
              label: "Extra minutes",
              type: "number",
              initial:
                override?.duration_override_minutes == null
                  ? ""
                  : String(override.duration_override_minutes),
            },
            {
              key: "price",
              label: "Price",
              type: "number",
              initial:
                override?.price_override_cents == null
                  ? ""
                  : (override.price_override_cents / 100).toFixed(2),
            },
            reason,
          ]}
          write={(values) => {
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
}: {
  serviceId: string;
  lifecycleOnly?: boolean;
  inline?: boolean;
  branch?: BranchAttachment;
  worker?: WorkerAttachment;
}) {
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
            type: "select" as const,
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
      <Button
        variant="outline"
        label={t(
          lifecycleOnly
            ? "Change availability"
            : inline
              ? "Settings"
              : "Edit assignment",
        )}
        onPress={() => setMode("edit")}
      />
      <Button
        variant="outline"
        label={t("Remove assignment")}
        onPress={() => setMode("remove")}
      />
      <SheetPresence>{mode ? (
        <FormSheet
          inline={inline && mode === "edit"}
          title={mode === "edit" ? "Edit assignment" : "Remove assignment"}
          description="Existing bookings are not cancelled or refunded. Blank overrides inherit their parent values."
          permissions={["UPDATE_SERVICE"]}
          fields={
            mode === "edit"
              ? lifecycleOnly
                ? fields.filter((f) =>
                    ["active", "activation_mode", "reason"].includes(f.key),
                  )
                : fields
              : [reason]
          }
          onClose={() => setMode(null)}
          write={(v) => {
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
