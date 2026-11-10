import { useSettingsRead, useSettingsMutation } from "./SettingsReadContext";
import { LoadingState } from "./LoadingState";
import { policyFingerprint } from "../lib/settingsPolicy";
import { Phone, Mail, Globe, CalendarCheck, CreditCard, AtSign, Plus, Trash2 } from "lucide-react-native";
import { useTheme } from "../design/theme";
import { EntityImage } from "./EntityImage";
import { showSuccess } from "../lib/toast";
import { ToggleField } from "./ToggleField";
import { useState } from "react";
import { View, Pressable, useWindowDimensions } from "react-native";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Label, Button } from "./ui";
import {
  SettingsCard as Card,
  SettingsCardTitle as Title,
  SettingsHint as Muted,
} from "./SettingsCard";
import { Field } from "./Field";
import { OptionPicker } from "./WorkflowControls";
import { ErrorState } from "./PageElements";
import { api, errorText, useSession } from "../lib/session";
import { useT } from "../lib/i18n";
import { useUnsavedChanges } from "../hooks/useUnsavedChanges";
import { parseUsd } from "../lib/money";
import {
  useOrganization,
  type Organization,
  type WorkerOrganization,
} from "../lib/organizations";
import type { OrgSettings } from "../types/org.types";
import type { StripeStatus } from "../types/stripe.types";
import type { CustomerPaymentPolicy } from "../types/customer-payment-policy.types";
export function useSettingsSave(org: OrgSettings) {
  const client = useQueryClient();
  const settingsRead = useSettingsRead();
  return useSettingsMutation({
    mutationFn: async (body: Partial<OrgSettings>) => {
      // PATCH deliberately returns only id/slug/updated_at, unlike GET.
      const { data } = await api.patch<
        Pick<OrgSettings, "id" | "slug" | "updated_at">
      >(`/orgs/${org.id}/settings`, body);
      return { ...org, ...body, ...data };
    },
    onSuccess: async (data) => {
      settingsRead?.acceptBaseline(data);
      showSuccess("Changes saved", org.id);
      client.setQueryData(["org", org.id, "settings"], data);
      await client.invalidateQueries({ queryKey: ["org", org.id, "settings"] });
      await client.invalidateQueries({
        queryKey: ["org", org.id, "translations"],
      });
      // Preserve current workspace while refreshing changed names and permissions.
      try {
        const access = await api.get<{
          orgs: Organization[];
          worker_orgs: WorkerOrganization[];
        }>("/orgs/me");
        if (
          useOrganization.getState().organizations.some((o) => o.id === org.id)
        )
          useOrganization
            .getState()
            .setAccess(access.data.orgs, access.data.worker_orgs);
      } catch {
        /* Settings are saved; an independent access refresh may retry later. */
      }
    },
  });
}
export function SaveFeedback({
  error,
  success,
}: {
  error: unknown;
  success: boolean;
}) {
  const t = useT();
  return error ? (
    <Label accessibilityRole="alert">
      {errorText(error, t("Unable to save. Try again."))}
    </Label>
  ) : success ? (
    <Label accessibilityRole="alert">{t("Changes saved.")}</Label>
  ) : null;
}
export const languages = [
  { value: "en", label: "English" },
  { value: "ru", label: "Russian" },
  { value: "es", label: "Spanish" },
];
export function IdentityForm({ org }: { org: OrgSettings }) {
  const settingsRead = useSettingsRead();
  const cache = useQueryClient();
  const [imageBusy, setImageBusy] = useState(false);
  const t = useT(),
    save = useSettingsSave(org),
    [form, setForm] = useState({
      company_name: org.company_name,
      slug: org.slug,
      business_field: org.business_field ?? "",
      language: org.language,
    });
  const dirty =
    JSON.stringify(form) !==
    JSON.stringify({
      company_name: org.company_name,
      slug: org.slug,
      business_field: org.business_field ?? "",
      language: org.language,
    });
  useUnsavedChanges(dirty ? JSON.stringify(form) : null, save.isPending);
  const slug = useQuery({
    queryKey: ["slug-availability", form.slug],
    queryFn: async () =>
      (
        await api.get<{ available: boolean }>("/orgs/slug-check", {
          params: { slug: form.slug },
        })
      ).data,
    enabled:
      form.slug !== org.slug && /^[a-z0-9][a-z0-9-]{2,49}$/.test(form.slug),
    staleTime: 10000,
  });
  const canSave = !save.isLocked && !imageBusy && dirty && Boolean(form.company_name.trim()) &&
    /^[a-z0-9][a-z0-9-]{2,49}$/.test(form.slug) &&
    (form.slug === org.slug || (!slug.isFetching && !slug.error && slug.data?.available === true));
  return (
    <>
      <Card>
        <View style={{gap:4}}><Title>{t("Logo")}</Title><Muted>{t("Shown in navigation, invitations, and your public booking experience.")}</Muted></View>
      <EntityImage organizationStyle
        validateRead={settingsRead?.assertCurrent}
        disabled={save.isLocked}
        onBusyChange={setImageBusy}
        target={{ entity_type: "ORG", entity_id: org.id, purpose: "logo" }}
        imageUrl={org.logo_url}
        refresh={async () => {
          const actor = useSession.getState().user?.id;
          const [{ data }, { data: access }] = await Promise.all([
            api.get<OrgSettings>(`/orgs/${org.id}/settings`),
            api.get<{
              orgs: Organization[];
              worker_orgs: WorkerOrganization[];
            }>("/orgs/me"),
          ]);
          if (actor && useSession.getState().user?.id === actor) {
            useOrganization
              .getState()
              .setAccess(access.orgs, access.worker_orgs);
            // Preserve unrelated unsaved identity fields while refreshing only the image.
            cache.setQueryData<OrgSettings>(
              ["org", org.id, "settings"],
              (old) => (old ? { ...old, logo_url: data.logo_url } : data),
            );
          }
        }}
      />
      </Card>
      <Card>
        <Title>{t("Identity")}</Title>
        <Field
          label={t("Business name")}
          maxLength={255}
          value={form.company_name}
          editable={!save.isLocked && !imageBusy}
          onChangeText={(v) => setForm({ ...form, company_name: v })}
        />
        <OptionPicker
          disabled={save.isLocked || imageBusy}
          label={t("Business type (optional)")}
          value={form.business_field}
          onChange={(v) => setForm({ ...form, business_field: v })}
          options={[
            "",
            "Beauty & Wellness",
            "Barbershop",
            "Medical & Dental",
            "Fitness & Gym",
            "Auto & Mechanic",
            "Spa & Massage",
            "Tattoo & Piercing",
            "Pet Care",
            "Other",
          ].map((value) => ({ value, label: t(value || "Not set") }))}
        />
        <OptionPicker
          disabled={save.isLocked || imageBusy}
          label={t("Primary content language")}
          value={form.language}
          onChange={(v) =>
            setForm({ ...form, language: v as OrgSettings["language"] })
          }
          options={languages.map((o) => ({ ...o, label: t(o.label) }))}
        />
        <Muted>
          {t(
            "Write business content in this language. Changing it queues fresh translations for all supported languages.",
          )}
        </Muted>
      </Card>
      <Card>
        <Title>{t("Public URL")}</Title>
        <Muted>
          {t("Your public booking site will live at this address.")}
        </Muted>
        <Field
          label={t("Subdomain")}
          value={form.slug}
          autoCapitalize="none"
          maxLength={50}
          editable={!save.isLocked && !imageBusy}
          onChangeText={(v) =>
            setForm({
              ...form,
              slug: v.toLowerCase().replace(/[^a-z0-9-]/g, ""),
            })
          }
        />
        <Muted>{form.slug}.dation.us</Muted>
        {form.slug !== org.slug && slug.error ? <ErrorState message={errorText(slug.error, t("Unable to load. Try again."))} onRetry={() => void slug.refetch()} /> : null}
        {form.slug !== org.slug && slug.data?.available === false && (
          <Label accessibilityRole="alert">{t("Already taken")}</Label>
        )}
      </Card>
      <SaveFeedback error={save.error} success={save.isSuccess} />
      <Button
        label={t("Save changes")}
        style={{ alignSelf: "flex-start" }}
        loading={save.isPending}
        disabled={!canSave}
        onPress={() =>
          canSave &&
          save.mutate({
            ...form,
            company_name: form.company_name.trim(),
            business_field: form.business_field || null,
          })
        }
      />
    </>
  );
}
export function ContactForm({
  org,
  social = false,
}: {
  org: OrgSettings;
  social?: boolean;
}) {
  const { colors } = useTheme();
  const t = useT(),
    save = useSettingsSave(org),
    original: Record<string, string> = social
      ? {
          instagram: org.instagram ?? "",
          facebook: org.facebook ?? "",
          twitter: org.twitter ?? "",
        }
      : {
          phone: org.phone ?? "",
          email: org.email ?? "",
          website: org.website ?? "",
        },
    [form, setForm] = useState<Record<string, string>>(original);
  const dirty = JSON.stringify(form) !== JSON.stringify(original);
  useUnsavedChanges(dirty ? JSON.stringify(form) : null, save.isPending);
  const fields = social
    ? [
        ["instagram", "Instagram", "instagram.com/"],
        ["facebook", "Facebook", "facebook.com/"],
        ["twitter", "X / Twitter", "x.com/"],
      ]
    : [
        ["phone", "Phone", "+1 (555) 000-0000"],
        ["email", "Business email", "hello@mybusiness.com"],
        ["website", "Website", "https://mybusiness.com"],
      ];
  return (
    <>
      <Card>
        <Title>{t(social ? "Social media" : "Contact")}</Title>
        {fields.map(([key, label, placeholder]) => (
          <Field
            key={key}
            label={t(label)}
            placeholder={placeholder}
            leading={(() => { const Icon = ({phone:Phone,email:Mail,website:Globe,instagram:AtSign,facebook:Globe,twitter:AtSign} as Record<string,typeof Phone>)[key]; return <Icon size={16} color={colors["text-subtle"]}/>; })()}
            value={form[key]}
            editable={!save.isLocked}
            autoCapitalize="none"
            keyboardType={
              key === "phone"
                ? "phone-pad"
                : key === "email"
                  ? "email-address"
                  : key === "website"
                    ? "url"
                    : "default"
            }
            onChangeText={(v) => setForm({ ...form, [key]: v })}
          />
        ))}
      </Card>
      <SaveFeedback error={save.error} success={save.isSuccess} />
      <Button
        label={t("Save changes")}
        style={{ alignSelf: "flex-start" }}
        loading={save.isPending}
        disabled={save.isLocked || !dirty}
        onPress={() =>
          save.mutate(
            Object.fromEntries(
              Object.entries(form).map(([k, v]) => [k, v.trim() || null]),
            ),
          )
        }
      />
    </>
  );
}
export function PoliciesForm({ org }: { org: OrgSettings }) {
  const { colors } = useTheme();
  const { width, fontScale } = useWindowDimensions();
  const compact = width >= 360 && fontScale <= 1.2;
  const t = useT(),
    save = useSettingsSave(org),
    [tiers, setTiers] = useState(
      (org.cancellation_tiers ?? []).map((r, i) => ({
        id: i,
        label: r.label,
        hours: String(r.hours_before),
        refund: String(r.refund_pct),
      })),
    ),
    [fee, setFee] = useState(org.no_show_fee ?? "");
  const body = {
    cancellation_tiers: tiers.length
      ? tiers.map((r) => ({
          label: r.label,
          hours_before: Number(r.hours),
          refund_pct: Number(r.refund),
        }))
      : null,
    no_show_fee: fee.trim() ? String((parseUsd(fee) ?? 0) / 100) : null,
  };
  const dirty = policyFingerprint(body.cancellation_tiers, fee) !== policyFingerprint(org.cancellation_tiers, org.no_show_fee);
  useUnsavedChanges(
    dirty ? JSON.stringify({ tiers, fee }) : null,
    save.isPending,
  );
  const valid =
    (fee.trim() === "" || parseUsd(fee) !== null) &&
    tiers.every(
      (r) =>
        r.label.trim() &&
        /^\d+$/.test(r.hours) &&
        Number(r.hours) <= 720 &&
        /^\d+$/.test(r.refund) &&
        Number(r.refund) <= 100,
    ) &&
    new Set(tiers.map((r) => Number(r.hours))).size === tiers.length;
  const patch = (id: number, field: string, value: string) =>
    setTiers(tiers.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
  const branches = (
    save.error as {
      response?: { data?: { branches?: { id: string; name: string }[] } };
    } | null
  )?.response?.data?.branches;
  return (
    <>
      <Card>
        <Title>{t("Cancellation policy")}</Title>
        <Muted>
          {t(
            "How much is refunded based on notice given. Branches can set their own tiers to override this.",
          )}
        </Muted>
        {!tiers.length && (
          <Muted>
            {t("No tiers yet — add one to define your refund policy.")}
          </Muted>
        )}
        {tiers.map((r) => (
          <View key={r.id} style={{ flexDirection: compact ? "row" : "column", gap: 8, alignItems: compact ? "flex-end" : "stretch" }}>
            <View style={compact ? {flex:1.4,minWidth:0}:undefined}><Field label={t("Label")} value={r.label} editable={!save.isLocked} onChangeText={v=>patch(r.id,"label",v)} style={{paddingHorizontal:10}}/></View>
            <View style={{flexDirection:"row",gap:8,alignItems:"flex-end",...(compact?{flex:2.6,minWidth:0}:{})}}>
              <View style={{flex:1,minWidth:0}}><Field label={t("Cancel ≥")+" (h)"} accessibilityLabel={t("Cancel ≥")+" (h)"} keyboardType="number-pad" value={r.hours} editable={!save.isLocked} onChangeText={v=>patch(r.id,"hours",v)} style={{paddingHorizontal:8}}/></View>
              <View style={{flex:1,minWidth:0}}><Field label={t("Refund")+" (%)"} keyboardType="number-pad" value={r.refund} editable={!save.isLocked} onChangeText={v=>patch(r.id,"refund",v)} style={{paddingHorizontal:8}}/></View>
              <Pressable accessibilityRole="button" accessibilityLabel={t("Remove")+" — "+r.label} disabled={save.isLocked} onPress={()=>setTiers(tiers.filter(tier=>tier.id!==r.id))} style={{width:44,height:44,alignItems:"center",justifyContent:"center",alignSelf:"flex-end"}}><Trash2 size={16} color={colors["text-subtle"]}/></Pressable>
            </View>
          </View>
        ))}
        <Button variant="ghost" style={{alignSelf:"flex-start"}} leading={<Plus size={16} color={colors.brand}/>} label={t("Add tier")} disabled={save.isLocked || tiers.length >= 20}
          onPress={()=>setTiers([...tiers,{id:Math.max(-1,...tiers.map(r=>r.id))+1,label:t("New tier"),hours:"",refund:"0"}])}/>
        <Muted>
          {t(
            "The lowest tier (fewest hours) applies as the floor for last-minute cancellations.",
          )}
        </Muted>
      </Card>
      <Card>
        <Title>{t("Fees & reminders")}</Title>
        <Field
          label={t("Organization default no-show fee ($)")}
          keyboardType="decimal-pad"
          value={fee}
          editable={!save.isLocked}
          onChangeText={setFee}
        />
        <Muted>
          {t(
            "Fallback used when no branch, service, or master override applies.",
          )}
        </Muted>
        <View style={{gap:6}}><Label style={{fontSize:14,color:colors["text-muted"]}}>{t("Booking reminders")}</Label>
        <View style={{borderWidth:1,borderColor:colors.border,borderRadius:8,padding:10}}><Label style={{fontSize:14}}>{t("24 hours and 1 hour before")}</Label></View></View>
        <Muted>
          {t("Sent automatically when an appointment is far enough away.")}
        </Muted>
      </Card>
      <SaveFeedback error={save.error} success={save.isSuccess} />
      {branches?.length ? (
        <Card>
          <Title>{t("Affected branches")}</Title>
          {branches.map((b) => (
            <Label key={b.id}>{b.name}</Label>
          ))}
        </Card>
      ) : null}
      <Button
        label={t("Save changes")}
        style={{ alignSelf: "flex-start" }}
        disabled={save.isLocked || !dirty || !valid}
        loading={save.isPending}
        onPress={() => save.mutate(body)}
      />
    </>
  );
}
const modeLabels = {
  BOOK_ONLY: "Book without online payment",
  CUSTOMER_CHOICE: "Customer chooses - pay now or later",
  PAY_LATER: "Book now, payment due later",
  DEPOSIT_REQUIRED: "Require a deposit",
  FULL_PREPAYMENT: "Require full payment",
};
export function BookingDefaults({ org }: { org: OrgSettings }) {
  const { colors } = useTheme();
  const t = useT(),
    save = useSettingsSave(org),
    [enabled, setEnabled] = useState(org.public_booking_enabled),
    [online, setOnline] = useState(org.customer_online_payments_enabled),
    [policy, setPolicy] = useState(org.customer_payment_policy),
    [amount, setAmount] = useState(
      String((org.customer_payment_policy.deposit?.value ?? 2500) / 100),
    ),
    [hold, setHold] = useState(String(policy.hold_minutes));
  const stripe = useQuery({
    queryKey: ["org", org.id, "stripe-status"],
    queryFn: async () =>
      (await api.get<StripeStatus>(`/orgs/${org.id}/stripe/status`)).data,
  });
  const depositAmount = parseUsd(amount),
    body = {
      public_booking_enabled: enabled,
      customer_online_payments_enabled: online,
      customer_payment_policy: {
        ...policy,
        hold_minutes: Number(hold),
        deposit: policy.deposit
          ? { ...policy.deposit, value: depositAmount ?? 0 }
          : null,
      },
    };
  const dirty =
    JSON.stringify(body) !==
    JSON.stringify({
      public_booking_enabled: org.public_booking_enabled,
      customer_online_payments_enabled: org.customer_online_payments_enabled,
      customer_payment_policy: org.customer_payment_policy,
    });
  useUnsavedChanges(
    dirty ? JSON.stringify({ body, amount, hold }) : null,
    save.isPending,
  );
  const valid =
    /^\d+$/.test(hold) &&
    Number(hold) >= 35 &&
    Number(hold) <= 60 &&
    (!policy.deposit ||
      (depositAmount !== null &&
        depositAmount > 0 &&
        (policy.deposit.type !== "PERCENT" ||
          (depositAmount >= 100 && depositAmount <= 10000))));
  const options = (pairs: [string, string][]) =>
    pairs.map(([value, label]) => ({ value, label: t(label) }));
  if (stripe.isPending) return <LoadingState />;
  if (stripe.isError)
    return (
      <ErrorState
        message={errorText(stripe.error, t("Unable to load. Try again."))}
        onRetry={() => void stripe.refetch()}
      />
    );
  return (
    <>
      <Card>
        <Title>{t("Online booking defaults")}</Title>
        <Muted>
          {t(
            "Set the normal customer booking experience. Branch and service overrides are managed on their own pages.",
          )}
        </Muted>
        <View style={{borderBottomWidth:1,borderColor:colors.border,paddingBottom:16}}><ToggleField
          leading={<CalendarCheck size={20} color={colors.brand}/>}
          description={t("This is the organization default. A branch may be opened or closed separately.")}
          label={t("Accept bookings on your public website")}
          value={enabled}
          disabled={save.isLocked}
          onChange={setEnabled}
        />
        </View>
        <View style={{borderBottomWidth:1,borderColor:colors.border,paddingBottom:16}}><ToggleField
          leading={<CreditCard size={20} color={colors["text-muted"]}/>}
          description={t("Turn this off to let customers book without paying. Your selected payment rule stays saved.")}
          label={t("Offer online payment during booking")}
          value={online}
          disabled={save.isLocked || stripe.data?.status !== "CONNECTED"}
          onChange={setOnline}
        /></View>
        {stripe.data?.status !== "CONNECTED" && (
          <Muted>{t("Connect Stripe before enabling online payment.")}</Muted>
        )}
        {online ? (
          <>
            <OptionPicker
              disabled={save.isLocked}
              label={t("How customers pay when booking online")}
              value={policy.mode}
              options={options(Object.entries(modeLabels))}
              onChange={(v) => {
                const mode = v as CustomerPaymentPolicy["mode"];
                setPolicy({
                  ...policy,
                  mode,
                  pay_later_due:
                    mode === "PAY_LATER"
                      ? (policy.pay_later_due ?? "AFTER_BOOKING")
                      : null,
                  deposit:
                    mode === "DEPOSIT_REQUIRED"
                      ? (policy.deposit ?? {
                          type: "PERCENT",
                          value: 2500,
                          refund_policy: "FOLLOW_CANCELLATION_POLICY",
                        })
                      : null,
                });
              }}
            />
            <Muted>{t(({
              BOOK_ONLY: "The booking is confirmed without collecting money online.",
              CUSTOMER_CHOICE: "The customer may pay the full price now or confirm and pay later. Payment is optional at booking.",
              PAY_LATER: "The booking is confirmed first, then payment becomes due at the selected time.",
              DEPOSIT_REQUIRED: "The booking is confirmed only after the required deposit is paid.",
              FULL_PREPAYMENT: "The booking is confirmed only after the full service price is paid.",
            })[policy.mode])}</Muted>
            {policy.mode === "PAY_LATER" && (
              <OptionPicker
                disabled={save.isLocked}
                label={t("Payment becomes due")}
                value={policy.pay_later_due ?? "AFTER_BOOKING"}
                onChange={(v) =>
                  setPolicy({
                    ...policy,
                    pay_later_due: v as CustomerPaymentPolicy["pay_later_due"],
                  })
                }
                options={options([
                  ["AFTER_BOOKING", "Immediately after booking"],
                  ["BEFORE_APPOINTMENT", "Before the appointment"],
                  ["AFTER_COMPLETION", "After service completion"],
                ])}
              />
            )}
            {policy.deposit && (
              <>
                <OptionPicker
                  disabled={save.isLocked}
                  label={t("Deposit type")}
                  value={policy.deposit.type}
                  onChange={(v) => {
                    setPolicy({
                      ...policy,
                      deposit: {
                        ...policy.deposit!,
                        type: v as "FIXED" | "PERCENT",
                        value: 2500,
                      },
                    });
                    setAmount("25");
                  }}
                  options={options([
                    ["FIXED", "Fixed amount"],
                    ["PERCENT", "Percentage"],
                  ])}
                />
                <Field
                  label={t(
                    policy.deposit.type === "FIXED"
                      ? "Amount ($)"
                      : "Percentage (%)",
                  )}
                  value={amount}
                  onChangeText={setAmount}
                  keyboardType="decimal-pad"
                  editable={!save.isLocked}
                />
                <OptionPicker
                  disabled={save.isLocked}
                  label={t("If the booking is cancelled")}
                  value={policy.deposit.refund_policy}
                  onChange={(v) =>
                    setPolicy({
                      ...policy,
                      deposit: {
                        ...policy.deposit!,
                        refund_policy: v as NonNullable<
                          CustomerPaymentPolicy["deposit"]
                        >["refund_policy"],
                      },
                    })
                  }
                  options={options([
                    [
                      "FOLLOW_CANCELLATION_POLICY",
                      "Follow cancellation policy",
                    ],
                    ["REFUNDABLE", "Refundable deposit"],
                    ["NON_REFUNDABLE", "Non-refundable deposit"],
                  ])}
                />
                <Muted>
                  {t(
                    "A retained deposit is credited toward any cancellation or no-show fee, so the same amount is not collected twice.",
                  )}
                </Muted>
              </>
            )}
            {[
              "CUSTOMER_CHOICE",
              "DEPOSIT_REQUIRED",
              "FULL_PREPAYMENT",
            ].includes(policy.mode) && (
              <>
                <Field
                  label={t("Checkout hold") + " (" + t("minutes") + ")"}
                  value={hold}
                  onChangeText={setHold}
                  keyboardType="number-pad"
                  editable={!save.isLocked}
                />
                <Muted>
                  {t(
                    "While hosted checkout is open, the appointment time is blocked for 35 to 60 minutes. Reopening checkout does not extend an active hold.",
                  )}
                </Muted>
              </>
            )}
            <OptionPicker
              disabled={save.isLocked}
              label={t("Booking guarantee")}
              value={policy.booking_guarantee ?? "NONE"}
              onChange={(v) =>
                setPolicy({
                  ...policy,
                  booking_guarantee:
                    v as CustomerPaymentPolicy["booking_guarantee"],
                })
              }
              options={options([
                ["NONE", "No card guarantee"],
                ["CARD_ON_FILE_REQUIRED", "Require a card guarantee"],
              ])}
            />
            <Muted>
              {t(
                policy.booking_guarantee === "CARD_ON_FILE_REQUIRED"
                  ? "When a no-show fee applies, the customer must separately authorize a card on file before confirmation. The exact maximum fee and terms are disclosed at booking."
                  : "A no-show fee can still be recorded or requested later, but this booking is not guaranteed by a saved card.",
              )}
            </Muted>
            <ToggleField
              label={t("Offer an optional tip")}
              value={policy.allow_tips}
              disabled={save.isLocked}
              onChange={(v) => setPolicy({ ...policy, allow_tips: v })}
            />
            <Muted>{t("The customer chooses the amount. Service and worker tip settings still apply.")}</Muted>
          </>
        ) : (
          <>
            <Label>
              {t("Current customer experience: book without paying")}
            </Label>
            <Muted>{t("Saved payment rule: {{rule}}. It will apply again when online payment is enabled.", {rule:t(modeLabels[policy.mode])})}</Muted>
          </>
        )}
        {!enabled && (
          <Muted>
            {t(
              "Public booking is currently closed at the organization level. Staff booking and existing bookings are unaffected.",
            )}
          </Muted>
        )}
        <SaveFeedback error={save.error} success={save.isSuccess} />
        <Button
          label={t("Save booking defaults")}
          loading={save.isPending}
          disabled={save.isLocked || !dirty || !valid || stripe.isPending}
          onPress={() => save.mutate(body)}
        />
      </Card>
    </>
  );
}
