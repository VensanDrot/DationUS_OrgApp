import { ScreenFooter } from "./ScreenFooter";
import { organizationBusinessErrors } from "../lib/organizationValidation";
import { isAxiosError } from "axios";
import { AddressSearch, BranchTools } from "./BranchTools";
import { BranchExceptions } from "./Schedules";
import { RecordActivity } from "./RecordActivity";
import { OrganizationTranslations } from "./OrganizationTranslations";
import { PaymentPolicyFields } from "./PaymentPolicyFields";
import { LocationMap } from "./LocationMap";
import { PhotoGallery } from "./PhotoGallery";
import { TabPanel } from "./TabPanel";
import { OptionPicker } from "./WorkflowControls";
import { ArrowLeft, Save, MapPin } from "lucide-react-native";
import { fonts, useTheme } from "../design/theme";
import { requestLeave } from "../lib/unsavedChanges";
import { canManagePhotos } from "../lib/photos";
import { showSuccess } from "../lib/toast";
import { LoadingState } from "./LoadingState";
import { OpeningHoursEditor } from "./OpeningHoursEditor";
import { BackButton } from "./ListControls";
import { useEffect, useRef, useState } from "react";
import { Linking, Pressable, View, useWindowDimensions, type TextInput } from "react-native";
import { router } from "expo-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Screen, Card, Label, Muted, Button } from "./ui";
import { Field } from "./Field";
import { PageHeader, ErrorState, Tabs } from "./PageElements";

import { api, errorText, useSession } from "../lib/session";
import { useOrganization, permits } from "../lib/organizations";
import { useT } from "../lib/i18n";
import { useUnsavedChanges } from "../hooks/useUnsavedChanges";
import {
  branchDraft,
  branchPayload,
  branchTierErrors,
  type BranchDraft,
} from "../lib/branchForm";
import { customerWriteUncertain } from "../lib/customerForm";
import type { Branch } from "../types/branch.types";
import type { OrgSettings } from "../types/org.types";
export function BranchEditor({ id }: { id?: string }) {
  const org = useOrganization((s) => s.organization)!,
    user = useSession((s) => s.user)!,
    t = useT();
  const canReadBranch = !id || org.branch_scope === null || org.branch_scope.includes(id);
  const q = useQuery({
    queryKey: ["org", org.id, user.id, "branches", id],
    enabled: !!id && canReadBranch,
    queryFn: async ({ signal }) =>
      (
        await api.get<Branch>(
          `/orgs/${org.id}/branches/${encodeURIComponent(id!)}`,
          { signal },
        )
      ).data,
  });
  const canReadSettings = permits(org, ["MANAGE_ORG_SETTINGS"], true);
  const settings = useQuery({
    queryKey: ["org", org.id, user.id, "branch-policy-defaults"],
    enabled: canReadSettings,
    queryFn: async ({ signal }) =>
      (await api.get<OrgSettings>(`/orgs/${org.id}/settings`, { signal })).data,
  });
  if (!canReadBranch)
    return (
      <Screen>
        <BackButton label={t("Branches")} onPress={() => router.replace("/branches")} />
        <PageHeader title={t("Access denied")} />
      </Screen>
    );
  const accessDenied = isAxiosError(q.error) && [401, 403].includes(q.error.response?.status ?? 0);
  if (accessDenied || (id && !q.data) || (!id && canReadSettings && !settings.data))
    return (
      <Screen>
        <BackButton
          label={t("Branches")}
          onPress={() => router.replace("/branches")}
        />
        <PageHeader title={t(id ? "Edit branch" : "New branch")} />
        {q.error || settings.error ? (
          <ErrorState
            message={errorText(
              q.error ?? settings.error,
              t("Unable to load. Try again."),
            )}
            onRetry={() => {
              if (id) void q.refetch();
              else void settings.refetch();
            }}
          />
        ) : (
          <LoadingState />
        )}
      </Screen>
    );
  const defaults =
    q.data?.org_policy_defaults ??
    (settings.data
      ? {
          cancellation_tiers: !!settings.data.cancellation_tiers?.length,
          no_show_fee: settings.data.no_show_fee != null,
        }
      : undefined);
  return (
    <Form
      key={`${org.id}:${user.id}:${id ?? "new"}`}
      branch={q.data}
      loadError={q.error || settings.error ? errorText(q.error ?? settings.error, t("Unable to load. Try again.")) : undefined}
      retry={() => { if (q.error) void q.refetch(); if (settings.error) void settings.refetch(); }}
      defaults={defaults}
      inheritedSettings={settings.data}
      reload={async () => {
        await q.refetch({ throwOnError: true });
      }}
    />
  );
}
function Form({
  branch,
  defaults,
  inheritedSettings,
  loadError,
  retry,
  reload,
}: {
  branch?: Branch;
  loadError?: string;
  retry?: () => void;
  reload: () => Promise<void>;
  defaults?: { cancellation_tiers: boolean; no_show_fee: boolean };
  inheritedSettings?: OrgSettings;
}) {
  const org = useOrganization((s) => s.organization)!,
    t = useT(),
    cache = useQueryClient();
  const { colors, dark } = useTheme();
  const { width, fontScale } = useWindowDimensions();
  const columns = width >= 1280 && fontScale <= 1.3;
  const row = width >= 640 && fontScale <= 1.3;
  const canEdit =
    permits(org, [branch ? "UPDATE_BRANCH" : "CREATE_BRANCH"], !branch) &&
    (!branch ||
      org.branch_scope === null ||
      org.branch_scope.includes(branch.id));
  const flight = useRef(false);
  const actor = useSession((s) => s.user)!;
  const canViewWorkers = !!branch && permits(org, ["VIEW_WORKERS"]) && (org.branch_scope === null || org.branch_scope.includes(branch.id));
  const [requestedTab, setTab] = useState("details");
  const tab = requestedTab === "workers" && !canViewWorkers ? "details" : requestedTab;
  const [dateRequest, setDateRequest] = useState<{
    date: string;
    key: number;
  }>();
  const [initial, setInitial] = useState(() => branchDraft(branch)),
    [form, setForm] = useState(initial),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [uncertain, setUncertain] = useState(false),
    [saved, setSaved] = useState<string | null>(null);
  const [fieldErrors,setFieldErrors]=useState<Record<string,string>>({});
  const inputs=useRef<Record<string,TextInput|null>>({});
  const [focusField,setFocusField]=useState<{key:string}|null>(null);
  useEffect(()=>{if(focusField)inputs.current[focusField.key]?.focus();},[focusField]);
  const disabled = !!loadError || busy || uncertain || !canEdit,
    dirty = JSON.stringify(form) !== JSON.stringify(initial);
  useUnsavedChanges(
    !saved && !uncertain && dirty ? JSON.stringify(form) : null,
    busy,
  );
  const change = <K extends keyof BranchDraft>(
    key: K,
    value: BranchDraft[K],
    tierField?:string,
  ) => {
    setForm((f) => ({ ...f, [key]: value }));
    setError("");setFieldErrors(old=>{const next={...old,[key]:""};if(key==="tiers")for(const field of Object.keys(next))if(field.startsWith("tier-")&&(!tierField||field===tierField))delete next[field];return next;});
  };
  async function save() {
    if (disabled || saved || flight.current) return;
    const contacts=organizationBusinessErrors({company_name:form.name,email:form.email,phone:form.phone,website:"",slug:"branch"});
    const invalid:Record<string,string>={};
    if(contacts.company_name)invalid.name="Enter a branch name.";
    if(contacts.email)invalid.email=contacts.email;
    if(contacts.phone)invalid.phone=contacts.phone;
    if(defaults?.no_show_fee===false && !form.no_show_fee.trim())invalid.no_show_fee="Set a no-show fee; the organization has no default.";
    if(defaults?.cancellation_tiers===false && !form.tiers.length)invalid.tiers="Add a cancellation tier; the organization has no default.";
    Object.assign(invalid,branchTierErrors(form.tiers));
    if(Object.keys(invalid).length){setFieldErrors(invalid);setTab(Object.keys(invalid).some(key=>["name","email","phone"].includes(key))?"details":"policies");setFocusField({key:Object.keys(invalid)[0]});setError(t("Check the highlighted fields."));return;}
    setFieldErrors({});
    let body;
    try {
      body = branchPayload(form, defaults);
    } catch (e) {
      const message = (e as Error).message;
      setTab(
        message.startsWith("Opening hours")
          ? "hours"
          : /fee|tier|amount/.test(message)
            ? "policies"
            : "details",
      );
      const key=/no-show fee|amount/.test(message)?"no_show_fee":message.includes("email")?"email":message.includes("name")?"name":message.includes("tier")?"tiers":null;
      if(key){setFieldErrors({[key]:message});setFocusField({key});}
      setError(t(key ? "Check the highlighted fields." : message));
      return;
    }
    flight.current = true;
    setBusy(true);
    setError("");
    let writing = false;
    try {
      if (branch) {
        const current = (
          await api.get<Branch>(`/orgs/${org.id}/branches/${branch.id}`)
        ).data;
        if (JSON.stringify(branchDraft(current)) !== JSON.stringify(initial)) {
          setError(t("This branch changed. Reopen it before saving."));
          return;
        }
      }
      const state = useOrganization.getState();
      if (
        useSession.getState().user?.id !== actor.id ||
        state.organization?.id !== org.id ||
        state.mode !== "management" ||
        !permits(
          state.organization,
          [branch ? "UPDATE_BRANCH" : "CREATE_BRANCH"],
          !branch,
        ) ||
        (branch &&
          state.organization.branch_scope !== null &&
          !state.organization.branch_scope.includes(branch.id))
      )
        return;
      writing = true;
      const original = branch ? branchPayload(initial) : null;
      const patch = original
        ? Object.fromEntries(
            Object.entries(body).filter(
              ([key, value]) =>
                JSON.stringify(value) !==
                JSON.stringify(original[key as keyof typeof original]),
            ),
          )
        : body;
      const { data } = branch
        ? await api.patch<Branch>(
            `/orgs/${org.id}/branches/${branch.id}`,
            patch,
          )
        : await api.post<Branch>(`/orgs/${org.id}/branches`, body);
      if (
        useSession.getState().user?.id !== actor.id ||
        useOrganization.getState().organization?.id !== org.id
      )
        return;
      if (branch) {
        const persisted = branchDraft(data);
        setInitial(persisted);
        setForm(persisted);
      } else setSaved(data.id);
      showSuccess(branch ? "Changes saved" : "Branch created", org.id);
      void cache.invalidateQueries({ queryKey: ["org", org.id] });
    } catch (e) {
      if (
        writing &&
        customerWriteUncertain(
          (e as { response?: { status: number } }).response?.status,
        )
      ) {
        setUncertain(true);
        void cache.invalidateQueries({ queryKey: ["org", org.id] });
      }
      setError(errorText(e, t("Unable to save. Try again.")));
    } finally {
      flight.current = false;
      setBusy(false);
    }
  }
  if (saved)
    return (
      <Screen maxWidth={768}>
        <PageHeader
          title={t(branch ? "Branch updated" : "Branch created")}
          description={form.name}
        />
        {!form.customHours ||
        !Object.values(form.hours).some((r) => r.length) ? (
          <Muted>
            {t(
              "Set opening hours to make regular appointment times available. Dated opening exceptions may still apply.",
            )}
          </Muted>
        ) : null}
        {canManagePhotos(org, "branches", saved) ? (
          <Button
            variant="outline"
            label={t("Add photos")}
            onPress={() =>
              router.push({
                pathname: "/photos/[kind]/[id]",
                params: { kind: "branches", id: saved },
              })
            }
          />
        ) : null}
        <Button
          label={t("View details")}
          onPress={() =>
            router.replace({
              pathname: "/record/[kind]/[id]",
              params: { kind: "branches", id: saved },
            })
          }
        />
        <Button
          variant="outline"
          label={t("Branches")}
          onPress={() => router.replace("/branches")}
        />
      </Screen>
    );
  const fields = (items: [keyof BranchDraft, string, number][]) =>
    items.map(([key, label, max]) => (
      <Field
        key={key}
        label={t(label)}
        inputRef={input=>{inputs.current[key]=input;}}
        error={fieldErrors[key]?t(fieldErrors[key]):undefined}
        value={String(form[key])}
        maxLength={max}
        keyboardType={
          key === "email"
            ? "email-address"
            : key === "phone"
              ? "phone-pad"
              : "default"
        }
        autoCapitalize={
          key === "email" || key === "address_url"
            ? "none"
            : key === "state"
              ? "characters"
              : "sentences"
        }
        editable={!disabled}
        onChangeText={(v) => change(key, v)}
      />
    ));
  const back = () =>
    requestLeave(() =>
      router.canGoBack() ? router.back() : router.replace("/branches"),
    );
  const mapAddress = [form.address, form.city, form.state, form.zip_code]
    .filter(Boolean)
    .join(", ");
  const authorizePhotos = async () => {
    if (loadError) throw new Error(loadError);
    const state = useOrganization.getState();
    if (
      !branch ||
      useSession.getState().user?.id !== actor.id ||
      state.mode !== "management" ||
      state.organization?.id !== org.id ||
      !canManagePhotos(state.organization, "branches", branch.id)
    )
      throw new Error(t("Access denied"));
  };
  const actions = canEdit ? (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
      <Button
        variant="secondary"
        label={t(branch ? "Discard changes" : "Cancel")}
        disabled={busy || uncertain || (!!branch && !dirty)}
        onPress={() => {
          if (branch) {
            setForm(initial);
            setError("");
          } else back();
        }}
      />
      <Button
        label={t(branch ? "Save changes" : "Create branch")}
        leading={<Save size={16} color="#fff" />}
        loading={busy}
        disabled={disabled || (!!branch && !dirty)}
        onPress={() => void save()}
      />
    </View>
  ) : null;
  return (
    <Screen keyboardShouldPersistTaps="always">
      <View
        style={{
          gap: 16,
          flexDirection: row ? "row" : "column",
          justifyContent: "space-between",
          alignItems: row ? "flex-start" : "stretch",
        }}
      >
        <View
          style={{ flexDirection: "row", gap: 12, flex: row ? 1 : undefined }}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("Branches")}
            disabled={busy}
            onPress={back}
            style={{
              width: 32,
              height: 40,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <ArrowLeft size={20} color={colors["text-muted"]} />
          </Pressable>
          <View style={{ flex: 1 }}>
            <PageHeader
              title={
                branch
                  ? `${t(canEdit ? "Edit" : "Branch")} · ${branch.name}`
                  : t("New branch")
              }
              description={t(
                branch
                  ? (canEdit ? "Update this location's details and policies." : "View this location's details and policies.")
                  : "Add a new business location.",
              )}
            />
          </View>
        </View>
        {tab === "details" || tab === "policies" || tab === "hours" ? <ScreenFooter>{actions}</ScreenFooter> : null}
      </View>
      {!branch && canEdit ? <Muted>{t(defaults?.no_show_fee===false && defaults?.cancellation_tiers===false ? "Enter a branch name, set a no-show fee (0 is allowed), and add a cancellation tier before creating this branch." : "Enter a branch name and complete any required policies below. Set the no-show fee to 0 if you do not charge one.")}</Muted> : null}
      {loadError ? <ErrorState message={loadError} onRetry={() => retry?.()} /> : null}
      {uncertain ? (
        <Card>
          <Label accessibilityRole="alert">
            {t(
              "The save could not be confirmed. Check your branches before trying again.",
            )}
          </Label>
          <Button
            label={t("Branches")}
            onPress={() => router.replace("/branches")}
          />
        </Card>
      ) : null}
      <Tabs
        value={tab}
        onChange={(next) => {
          // These sections share one draft; moving between them must not discard it.
          const editing = (value: string) => value === "details" || value === "policies";
          if (editing(tab) && editing(next)) setTab(next);
          else requestLeave(() => setTab(next));
        }}
        items={[
          { value: "details", label: t("Details") },
          { value: "policies", label: t("Policies & booking") },
          ...(branch
            ? [
                { value: "hours", label: t("Hours") },
                ...(canViewWorkers ? [{ value: "workers", label: t("Workers") }] : []),
                { value: "services", label: t("Services") },
                { value: "reviews", label: t("Reviews") },
                ...(permits(org, ["MANAGE_ORG_SETTINGS"], true)
                  ? [{ value: "translations", label: t("Translations") }]
                  : []),
              ]
            : []),
        ]}
      />
      {error && !uncertain ? (
        <Label accessibilityRole="alert" style={{color:colors.danger}}>{error}</Label>
      ) : null}
      <TabPanel value={tab} style={{ gap: 24 }}>
        {tab === "details" ? (
          <View
            style={{
              flexDirection: columns ? "row" : "column",
              gap: 24,
              alignItems: "stretch",
            }}
          >
            <View
              style={{ flex: columns ? 3 : undefined, gap: 20, minWidth: 0 }}
            >
              <Card title={t("Basic info")}>
                <Field
                  label={t("Branch name")}
                  inputRef={input=>{inputs.current.name=input;}}
                  error={fieldErrors.name?t(fieldErrors.name):undefined}
                  required
                  value={form.name}
                  maxLength={255}
                  editable={!disabled}
                  onChangeText={(v) => change("name", v)}
                />
                <View
                  style={{ flexDirection: row ? "row" : "column", gap: 16 }}
                >
                  <View style={{ flex: row ? 1 : undefined }}>
                    <OptionPicker
                      label={t("Timezone")}
                      value={form.timezone}
                      disabled={disabled}
                      onChange={(v) => change("timezone", v)}
                      options={[
                        ["America/New_York", "Eastern Time (ET)"],
                        ["America/Chicago", "Central Time (CT)"],
                        ["America/Denver", "Mountain Time (MT)"],
                        ["America/Phoenix", "Mountain Time – AZ (MST)"],
                        ["America/Los_Angeles", "Pacific Time (PT)"],
                        ["America/Anchorage", "Alaska Time (AKT)"],
                        ["Pacific/Honolulu", "Hawaii Time (HST)"],
                        ...(![
                          "America/New_York",
                          "America/Chicago",
                          "America/Denver",
                          "America/Phoenix",
                          "America/Los_Angeles",
                          "America/Anchorage",
                          "Pacific/Honolulu",
                        ].includes(form.timezone)
                          ? [[form.timezone, form.timezone]]
                          : []),
                      ].map(([value, label]) => ({ value, label: t(label) }))}
                    />
                  </View>
                  <View style={{ flex: row ? 1 : undefined, gap: 6 }}>
                    <Muted>{t("Status")}</Muted>
                    <Pressable
                      accessibilityRole="switch"
                      accessibilityLabel={t("Active")}
                      accessibilityState={{ checked: form.is_active, disabled }}
                      disabled={disabled}
                      onPress={() => change("is_active", !form.is_active)}
                      style={{
                        minHeight: 44,
                        borderRadius: 12,
                        borderWidth: 1,
                        borderColor: form.is_active
                          ? dark
                            ? "#065f46"
                            : "#a7f3d0"
                          : colors.border,
                        backgroundColor: form.is_active
                          ? dark
                            ? "#052e162f"
                            : "#ecfdf5"
                          : colors["surface-soft"],
                        paddingHorizontal: 16,
                        paddingVertical: 10,
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <Label
                        style={{
                          color: form.is_active
                            ? dark
                              ? "#34d399"
                              : "#047857"
                            : colors["text-muted"],
                          fontFamily: fonts.medium,
                        }}
                      >
                        {t(form.is_active ? "Active" : "Inactive")}
                      </Label>
                      <View
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: 4,
                          backgroundColor: form.is_active
                            ? "#10b981"
                            : colors["text-subtle"],
                        }}
                      />
                    </Pressable>
                  </View>
                </View>
                <Field
                  label={t("Description")}
                  value={form.description}
                  maxLength={1500}
                  multiline
                  style={{ minHeight: 96, textAlignVertical: "top" }}
                  editable={!disabled}
                  onChangeText={(v) => change("description", v)}
                />
              </Card>
              <Card title={t("Contact")}>
                <View
                  style={{ flexDirection: row ? "row" : "column", gap: 16 }}
                >
                  {fields([
                    ["phone", "Phone", 20],
                    ["email", "Email", 255],
                  ]).map((field, index) => (
                    <View key={index} style={{ flex: row ? 1 : undefined }}>
                      {field}
                    </View>
                  ))}
                </View>
              </Card>
              <Card title={t("Address")}>
                <AddressSearch
                  disabled={disabled}
                  onSelect={(p) =>
                    setForm((f) => ({
                      ...f,
                      address: p.address || f.address,
                      city: p.city || f.city,
                      state: p.state || f.state,
                      zip_code: p.zip || f.zip_code,
                      address_url: `https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}`,
                    }))
                  }
                />
                {fields([["address", "Street", 500]])}
                <View
                  style={{ flexDirection: row ? "row" : "column", gap: 16 }}
                >
                  <View style={{ flex: row ? 1 : undefined }}>
                    <OptionPicker
                      label={t("State")}
                      value={form.state}
                      disabled={disabled}
                      options={[
                        { value: "", label: t("Select state") },
                        ..."AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY DC"
                          .split(" ")
                          .map((value) => ({ value, label: value })),
                      ]}
                      onChange={(value) => change("state", value)}
                    />
                  </View>
                  <View style={{ flex: row ? 2 : undefined }}>
                    {fields([["city", "City", 100]])}
                  </View>
                </View>
                {fields([["zip_code", "ZIP code", 10]])}
              </Card>
            </View>
            <View
              style={{ flex: columns ? 2 : undefined, gap: 20, minWidth: 0 }}
            >
              {branch ? (
                <PhotoGallery
                  entity="BRANCH"
                  readOnly={!!loadError || !canManagePhotos(org, "branches", branch.id)}
                  id={branch.id}
                  authorize={authorizePhotos}
                  refreshEntity={reload}
                />
              ) : null}
              <Card
                title={t("Location preview")}
                description={
                  mapAddress ||
                  t("Add the branch address to preview its location.")
                }
              >
                {form.address && form.city && form.state ? (
                  <LocationMap address={mapAddress} />
                ) : (
                  <View
                    style={{
                      minHeight: 176,
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 12,
                      backgroundColor: colors["surface-soft"],
                      borderRadius: 12,
                    }}
                  >
                    <MapPin size={32} color={colors["text-subtle"]} />
                    <Muted>
                      {mapAddress ||
                        t("Map appears after the address is complete")}
                    </Muted>
                  </View>
                )}
                {form.address && form.city && form.state ? (
                  <Button
                    variant="outline"
                    label={t("Open map")}
                    onPress={() =>
                      void Linking.openURL(
                        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapAddress)}`,
                      ).catch((e) =>
                        setError(errorText(e, t("Unable to open link."))),
                      )
                    }
                  />
                ) : null}
              </Card>
            </View>
          </View>
        ) : null}
        {tab === "hours" ? (
          <>
            <Card
              title={t("Opening hours")}
              description={t(
                "Recurring weekly hours the branch is open. Split hours supported — add more than one range for a day.",
              )}
            >
              <Muted style={{ fontSize: 12, lineHeight: 16 }}>
                {t(
                  "Add one or more time ranges per day. Empty means the day is off.",
                )}
              </Muted>
              <OpeningHoursEditor
                value={form.hours}
                initial={initial.hours}
                timezone={form.timezone}
                branchId={branch?.id}
                onDatePress={
                  branch
                    ? (date) => setDateRequest({ date, key: Date.now() })
                    : undefined
                }
                disabled={disabled}
                onChange={(hours) =>
                  setForm((previous) => ({
                    ...previous,
                    customHours: true,
                    hours,
                  }))
                }
              />
            </Card>
            {branch ? (
              <BranchExceptions
                branchId={branch.id}
                dateRequest={dateRequest}
              />
            ) : null}
          </>
        ) : null}
        {tab === "policies" ? (
          <>
            <Card title={t("Fees")}>
              <Field
                label={t("No-show fee ($)")}
                required={defaults?.no_show_fee===false}
                placeholder={inheritedSettings?.no_show_fee ?? undefined}
                inputRef={input=>{inputs.current.no_show_fee=input;}}
                error={fieldErrors.no_show_fee?t(fieldErrors.no_show_fee):undefined}
                value={form.no_show_fee}
                keyboardType="decimal-pad"
                editable={!disabled}
                onChangeText={(v) => change("no_show_fee", v)}
              />
              {!form.no_show_fee && inheritedSettings?.no_show_fee != null ? <Muted style={{fontSize:12}}>{t("Org default: ${{amount}}",{amount:inheritedSettings.no_show_fee})}</Muted> : null}
              {!fieldErrors.no_show_fee && inheritedSettings?.no_show_fee == null ? <Muted style={{fontSize:12}}>
                {t(
                  defaults?.no_show_fee === false
                    ? "Set a no-show fee; the organization has no default."
                    : "Leave the fee blank to use the organization policy. Enter 0 to charge no fee.",
                )}
              </Muted> : null}
            </Card>
            <Card title={t("Online booking overrides (advanced)")} description={t("Leave these inherited unless this branch needs a different customer experience.")}>
              <OptionPicker
                label={t("Public booking at this branch")}
                value={
                  form.public_booking_enabled_override == null
                    ? "inherit"
                    : String(form.public_booking_enabled_override)
                }
                disabled={disabled}
                options={[
                  { value: "inherit", label: t("Use organization default") },
                  { value: "true", label: t("Enabled") },
                  { value: "false", label: t("Disabled") },
                ]}
                onChange={(v) =>
                  change(
                    "public_booking_enabled_override",
                    v === "inherit" ? null : v === "true",
                  )
                }
              />
              <View style={{borderTopWidth:1,borderColor:colors.border,paddingTop:16}}><PaymentPolicyFields
                label="Payment requirement override"
                inheritDescription="When off, services at this branch continue through the inheritance chain."
                value={form.customer_payment_policy_override}
                disabled={disabled}
                onChange={(v) => change("customer_payment_policy_override", v)}
              /></View>
            </Card>
            <Card title={t("Cancellation policy")+(defaults?.cancellation_tiers===false?" *":"")}>
              <Label accessibilityRole={fieldErrors.tiers?"alert":undefined} style={{fontSize:14,color:fieldErrors.tiers?colors.danger:colors["text-muted"]}}>
                {t(fieldErrors.tiers || (defaults?.cancellation_tiers===false
                    ? !form.tiers.length ? "Add a cancellation tier; the organization has no default." : "Set the notice period and refund percentage for each tier."
                    : "Leave tiers empty to use the organization policy, if one is configured."))}
              </Label>
              {!form.tiers.length && inheritedSettings?.cancellation_tiers?.length ? <View style={{borderWidth:1,borderStyle:"dashed",borderColor:colors.border,borderRadius:12,overflow:"hidden"}}>
                {[...inheritedSettings.cancellation_tiers].sort((a,b)=>b.hours_before-a.hours_before).map((tier,i)=><View key={i} style={{padding:12,gap:8,flexDirection:"row",justifyContent:"space-between",borderTopWidth:i?1:0,borderColor:colors.border}}><Muted style={{fontSize:12,flex:1}}>{tier.label}</Muted><Muted style={{fontSize:12}}>{t("{{hours}}h+ · {{refund}}% refund",{hours:tier.hours_before,refund:tier.refund_pct})}</Muted></View>)}
              </View> : null}
              {form.tiers.map((tier, i) => (
                <View key={i} style={{ gap: 8 }}>
                  {(
                    [
                      ["label", "Label"],
                      ["hours", "Notice (hours)"],
                      ["refund", "Refund (%)"],
                    ] as const
                  ).map(([key, label]) => (
                    <Field
                      key={key}
                      label={t(label)}
                      required
                      inputRef={input=>{inputs.current[`tier-${i}-${key}`]=input;}}
                      error={fieldErrors[`tier-${i}-${key}`]?t(fieldErrors[`tier-${i}-${key}`]):undefined}
                      placeholder={key==="label"?t("For example, 24 hours before"):undefined}
                      value={tier[key]}
                      maxLength={key === "label" ? 100 : 10}
                      editable={!disabled}
                      keyboardType={key === "label" ? "default" : "decimal-pad"}
                      onChangeText={(v) =>
                        change(
                          "tiers",
                          form.tiers.map((r, n) =>
                            n === i ? { ...r, [key]: v } : r,
                          ),
                          `tier-${i}-${key}`,
                        )
                      }
                    />
                  ))}
                  <Button
                    variant="ghost"
                    label={t("Remove tier")}
                    disabled={disabled}
                    onPress={() =>
                      change(
                        "tiers",
                        form.tiers.filter((_, n) => n !== i),
                      )
                    }
                  />
                </View>
              ))}
              <Button
                variant="outline"
                label={t("Add tier")}
                disabled={disabled}
                onPress={() =>
                  change("tiers", [
                    ...form.tiers,
                    { label: "", hours: "24", refund: "100" },
                  ])
                }
              />
            </Card>

          </>
        ) : null}
        {branch && tab === "workers" ? (
          <BranchTools key="workers" branch={branch} section="workers" loadError={loadError} retry={retry} />
        ) : null}
        {branch && tab === "services" ? (
          <BranchTools key="services" branch={branch} section="services" loadError={loadError} retry={retry} />
        ) : null}
        {branch && tab === "reviews" ? (
          <RecordActivity kind="branches" id={branch.id} reviews />
        ) : null}
        {branch &&
        tab === "translations" &&
        permits(org, ["MANAGE_ORG_SETTINGS"], true) ? (
          <OrganizationTranslations readOnly={!!loadError}
            orgId={org.id}
            entityType="BRANCH"
            entityId={branch.id}
          />
        ) : null}
      </TabPanel>
    </Screen>
  );
}
