import { useSettingsMutation, useSettingsRead } from "./SettingsReadContext";
import { SheetPresence } from "./SheetPresence";
import { router } from "expo-router";
import { permits, useOrganization } from "../lib/organizations";
import { LoadingState } from "./LoadingState";
import { useState } from "react";
import { View } from "react-native";
import { useTheme } from "../design/theme";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import * as Linking from "expo-linking";
import { Card, Title, Muted, Button, Label } from "./ui";
import { Field } from "./Field";
import { CheckField, OptionPicker } from "./WorkflowControls";
import { ErrorState } from "./PageElements";
import { Sheet } from "./Sheet";
import { api, errorText } from "../lib/session";
import { useT } from "../lib/i18n";
import { usePreferences } from "../lib/preferences";
import { parseUsd } from "../lib/money";
import { useUnsavedChanges } from "../hooks/useUnsavedChanges";
import { useSettingsSave, SaveFeedback } from "./SettingsForms";
import type { OrgSettings } from "../types/org.types";
import type { StripeStatus } from "../types/stripe.types";
export function OrganizationPayments({ org }: { org: OrgSettings }) {
  const settingsRead = useSettingsRead();
  const access = useOrganization((s) => s.organization);
  const t = useT(),
    client = useQueryClient(),
    [accepted, setAccepted] = useState(false),
    [message, setMessage] = useState("");
  const query = useQuery({
    queryKey: ["org", org.id, "stripe-status"],
    queryFn: async () =>
      (await api.get<StripeStatus>(`/orgs/${org.id}/stripe/status`)).data,
    refetchInterval: (q) => (q.state.data?.status === "PENDING" ? 4000 : false),
  });
  const refresh = () =>
    client.invalidateQueries({ queryKey: ["org", org.id, "stripe-status"] });
  const connect = useSettingsMutation({
    mutationFn: async () => {
      const { data } = await api.post<{ onboarding_url: string }>(
        `/orgs/${org.id}/stripe/connect`,
        { fees_acknowledged: true },
      );
      const url = new URL(data.onboarding_url);
      if (
        url.protocol !== "https:" ||
        !(url.hostname === "stripe.com" || url.hostname.endsWith(".stripe.com"))
      )
        throw new Error("Invalid Stripe onboarding URL");
      settingsRead?.assertCurrent();
      await Linking.openURL(data.onboarding_url);
    },
    onSuccess: () => {
      setMessage(
        t(
          "Return here after completing Stripe setup, then refresh the status.",
        ),
      );
      void refresh();
    },
  });
  const acknowledge = useSettingsMutation({
    mutationFn: () =>
      api.post(`/orgs/${org.id}/stripe/fees/acknowledge`, {
        fees_acknowledged: true,
      }),
    onSuccess: () => {
      setAccepted(false);
      void refresh();
    },
  });
  const data = query.data;
  return (
    <>
      {access && permits(access, ["VIEW_SERVICES"]) ? (
        <Button
          variant="outline"
          label={t("Services")}
          onPress={() => router.push("/services")}
        />
      ) : null}
      {query.isPending ? (
        <LoadingState />
      ) : query.isError ? (
        <ErrorState
          message={errorText(query.error, t("Unable to load. Try again."))}
          onRetry={() => void query.refetch()}
        />
      ) : (
        data && (
          <Card>
            <Title>
              {t(
                data.status === "CONNECTED"
                  ? "Connected to Stripe"
                  : data.status === "PENDING"
                    ? "Complete Stripe setup"
                    : "Connect Stripe",
              )}
            </Title>
            <Button
              variant="outline"
              label={t("Refresh status")}
              loading={query.isFetching}
              onPress={() => void query.refetch()}
            />
            <Title>{t("Payment fees")}</Title>
            <Muted>{t(data.fee_disclosure.stripe_notice)}</Muted>
            <Button
              variant="ghost"
              label={t("Review Stripe pricing")}
              onPress={() => void Linking.openURL("https://stripe.com/pricing")}
            />
            <Muted>
              {data.fee_disclosure.dationus_fee.type === "FIXED"
                ? t(
                    "Customer-initiated online checkout adds {{fee}} as a separate booking fee.",
                    {
                      fee: `$${((data.fee_disclosure.dationus_fee.fixed_cents ?? 0) / 100).toFixed(2)}`,
                    },
                  )
                : data.fee_disclosure.dationus_fee.type === "PERCENT"
                  ? t(
                      "Customer-initiated online checkout adds {{fee}} as a separate booking fee.",
                      {
                        fee: `${(data.fee_disclosure.dationus_fee.percent_bps ?? 0) / 100}%`,
                      },
                    )
                  : t(
                      "Customer-initiated online checkout currently adds no Dation booking fee",
                    )}
            </Muted>
            <Muted>
              {t(
                "Your organization is the merchant of record and is responsible for its Stripe account, refunds, disputes, taxes, and customer-facing payment obligations.",
              )}
            </Muted>
            {!data.fee_acknowledgement_current && (
              <CheckField
                label={t(
                  "I understand that Stripe fees reduce my Stripe payout, while any Dation booking fee is shown and charged separately during customer-initiated checkout. Automatic and staff-triggered saved-card charges do not add it.",
                )}
                value={accepted}
                disabled={connect.isLocked || acknowledge.isLocked}
                onChange={setAccepted}
              />
            )}
            {data.status !== "CONNECTED" ? (
              <Button
                label={t(
                  data.status === "PENDING"
                    ? "Continue Stripe setup"
                    : "Connect with Stripe",
                )}
                disabled={connect.isLocked || acknowledge.isLocked || !accepted && !data.fee_acknowledgement_current}
                loading={connect.isPending}
                onPress={() => connect.mutate()}
              />
            ) : !data.fee_acknowledgement_current ? (
              <Button
                label={t("Acknowledge payment fees")}
                disabled={connect.isLocked || acknowledge.isLocked || !accepted}
                loading={acknowledge.isPending}
                onPress={() => acknowledge.mutate()}
              />
            ) : null}
            {(connect.error || acknowledge.error) && (
              <Label accessibilityRole="alert">
                {errorText(
                  connect.error || acknowledge.error,
                  t("Unable to load. Try again."),
                )}
              </Label>
            )}
            {!!message && <Muted>{message}</Muted>}
          </Card>
        )
      )}
      {data &&
        (data.status === "CONNECTED" ||
          (data.status === "PENDING" &&
            data.tax.settings_status !== "unavailable")) && (
          <TaxSettings orgId={org.id} tax={data.tax} />
        )}
      {data && data.missing_service_tax_codes > 0 ? (
        <Card>
          <Label>
            {t("Services missing a tax category")}:{" "}
            {data.missing_service_tax_codes}
          </Label>
          <Muted>
            {t(
              "Choose the correct Stripe Tax category before sending payment links for these services.",
            )}
          </Muted>
          <Button
            variant="outline"
            label={t("Review services")}
            onPress={() => router.push("/services")}
          />
        </Card>
      ) : null}
      <ManualFees org={org} />
    </>
  );
}
function ManualFees({ org }: { org: OrgSettings }) {
  const t = useT(),
    save = useSettingsSave(org),
    [mode, setMode] = useState(org.manual_payment_fee_mode),
    [exact, setExact] = useState(
      org.manual_payment_fee_cents == null
        ? ""
        : String(org.manual_payment_fee_cents / 100),
    ),
    [rate, setRate] = useState(
      org.manual_payment_fee_rate_bps == null
        ? ""
        : String(org.manual_payment_fee_rate_bps / 100),
    ),
    [fixed, setFixed] = useState(
      org.manual_payment_fee_fixed_cents == null
        ? ""
        : String(org.manual_payment_fee_fixed_cents / 100),
    );
  const body = {
    manual_payment_fee_mode: mode,
    manual_payment_fee_cents: mode === "EXACT" ? parseUsd(exact) : null,
    manual_payment_fee_rate_bps: mode === "RATE" ? parseUsd(rate || "0") : null,
    manual_payment_fee_fixed_cents:
      mode === "RATE" ? parseUsd(fixed || "0") : null,
  };
  const dirty =
    JSON.stringify(body) !==
    JSON.stringify({
      manual_payment_fee_mode: org.manual_payment_fee_mode,
      manual_payment_fee_cents: org.manual_payment_fee_cents,
      manual_payment_fee_rate_bps: org.manual_payment_fee_rate_bps,
      manual_payment_fee_fixed_cents: org.manual_payment_fee_fixed_cents,
    });
  useUnsavedChanges(
    dirty ? JSON.stringify({ mode, exact, rate, fixed }) : null,
    save.isPending,
  );
  const valid =
    mode === "EXACT"
      ? body.manual_payment_fee_cents !== null
      : mode === "RATE"
        ? body.manual_payment_fee_rate_bps !== null &&
          body.manual_payment_fee_rate_bps <= 10000 &&
          body.manual_payment_fee_fixed_cents !== null
        : true;
  return (
    <Card>
      <Title>{t("Default fee for manual payments")}</Title>
      <Muted>
        {t(
          "Prefill the external processor fee when staff record a card or other payment. This is only a starting value; staff can change it for each payment. Existing transactions never change.",
        )}
      </Muted>
      <OptionPicker
        label={t("External processing fee")}
        disabled={save.isLocked}
        value={mode}
        onChange={(v) => setMode(v as typeof mode)}
        options={[
          ["UNKNOWN", "Fee unknown"],
          ["NONE", "No fee"],
          ["EXACT", "Exact amount"],
          ["RATE", "Percentage + fixed amount"],
        ].map(([value, label]) => ({ value, label: t(label) }))}
      />
      {mode === "EXACT" && (
        <Field
          label={t("Fee ($)")}
          value={exact}
          onChangeText={setExact}
          keyboardType="decimal-pad"
          editable={!save.isLocked}
        />
      )}
      {mode === "RATE" && (
        <>
          <Field
            label={t("Percentage (%)")}
            value={rate}
            onChangeText={setRate}
            keyboardType="decimal-pad"
            editable={!save.isLocked}
          />
          <Field
            label={t("Fixed fee ($)")}
            value={fixed}
            onChangeText={setFixed}
            keyboardType="decimal-pad"
            editable={!save.isLocked}
          />
        </>
      )}
      <SaveFeedback error={save.error} success={save.isSuccess} />
      <Button
        label={t("Save changes")}
        loading={save.isPending}
        disabled={save.isLocked || !dirty || !valid}
        onPress={() => save.mutate(body)}
      />
    </Card>
  );
}
const states =
  "AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY".split(
    " ",
  );
function TaxSettings({
  orgId,
  tax,
}: {
  orgId: string;
  tax: StripeStatus["tax"];
}) {
  const locale = usePreferences((s) => s.locale);
  const { colors } = useTheme();
  const t = useT(),
    client = useQueryClient(),
    original = {
      line1: tax.head_office?.line1 ?? "",
      line2: tax.head_office?.line2 ?? "",
      city: tax.head_office?.city ?? "",
      state: tax.head_office?.state ?? "",
      postal_code: tax.head_office?.postal_code ?? "",
      country: "US" as const,
    },
    [address, setAddress] = useState(original),
    [state, setState] = useState(""),
    [confirmed, setConfirmed] = useState(false),
    [ending, setEnding] = useState<string | null>(null),
    [reason, setReason] = useState(""),
    [endConfirmed, setEndConfirmed] = useState(false);
  const refresh = () =>
    client.invalidateQueries({ queryKey: ["org", orgId, "stripe-status"] });
  const save = useSettingsMutation({
    mutationFn: () => api.put(`/orgs/${orgId}/stripe/tax/settings`, address),
    onSuccess: refresh,
  });
  const add = useSettingsMutation({
    mutationFn: () =>
      api.post(`/orgs/${orgId}/stripe/tax/registrations`, {
        state,
        confirmed_registered: true,
      }),
    onSuccess: () => {
      setState("");
      setConfirmed(false);
      void refresh();
    },
  });
  const end = useSettingsMutation({
    mutationFn: () =>
      api.post(`/orgs/${orgId}/stripe/tax/registrations/${ending}/end`, {
        confirmed: true,
        reason: reason.trim(),
      }),
    onSuccess: () => {
      setEnding(null);
      setReason("");
      setEndConfirmed(false);
      void refresh();
    },
  });
  const dirty = JSON.stringify(address) !== JSON.stringify(original),
    busy = save.isPending || add.isPending || end.isPending;
  const locked = save.isLocked || add.isLocked || end.isLocked;
  useUnsavedChanges(
    dirty || state || confirmed || reason || endConfirmed
      ? JSON.stringify({ address, state, confirmed, reason, endConfirmed })
      : null,
    busy,
  );
  return (
    <Card>
      <Button
        variant="ghost"
        label={t("Stripe Tax documentation")}
        onPress={() =>
          router.push({ pathname: "/docs", params: { section: "stripe-tax" } })
        }
      />
      <Title>{tax.ready ? t("Stripe Tax ready") : `${t("Stripe Tax setup")}${tax.livemode === false ? ` · ${t("Sandbox")}` : ""}`}</Title>
      <Muted>
        {t(
          "The tax head office may be different from every service branch. Branch addresses still determine where in-person appointments are taxed.",
        )}
      </Muted>
      {(["line1", "line2", "city", "postal_code"] as const).map((key, i) => (
        <Field
          key={key}
          label={t(["Street address", "Unit or suite", "City", "ZIP"][i])}
          required={key !== "line2"}
          value={address[key]}
          editable={!locked}
          onChangeText={(v) => setAddress({ ...address, [key]: v })}
        />
      ))}
      <OptionPicker
        label={t("State")}
        disabled={locked}
        value={address.state}
        onChange={(v) => setAddress({ ...address, state: v })}
        options={states.map((value) => ({ value, label: value }))}
      />
      <Button
        label={t("Save tax head office")}
        disabled={
          busy ||
          !dirty ||
          !address.line1.trim() ||
          !address.city.trim() ||
          !states.includes(address.state) ||
          !/^\d{5}(-\d{4})?$/.test(address.postal_code)
        }
        loading={save.isPending}
        onPress={() => save.mutate()}
      />
      <Title>{t("Tax registrations")}</Title>
      <Muted>
        {t(
          "A registration tells Stripe where this business is authorized to collect tax. It does not register the business with a tax authority.",
        )}
      </Muted>
      {tax.active_registrations.map((r) => (
        <Card key={r.id}>
          <Label>{r.state ? t("{{state}} sales tax", { state: r.state }) : r.country}</Label>
          <Muted>{t("Active since {{date}}", { date: new Date(r.active_from * 1000).toLocaleDateString(locale) })}</Muted>
          <Button
            variant="ghost"
            label={t("End registration")}
            disabled={locked}
            onPress={() => {
              end.reset();
              setEnding(r.id);
              setReason("");
              setEndConfirmed(false);
            }}
          />
        </Card>
      ))}
      {!tax.active_registrations.length ? <Muted>{t("No active registrations. Stripe Tax will not collect tax until an applicable registration is added.")}</Muted> : null}
      <OptionPicker
        label={t("State to register")}
        disabled={locked}
        value={state}
        onChange={(v) => {
          setState(v);
          setConfirmed(false);
        }}
        options={states
          .filter((s) => !tax.active_registrations.some((r) => r.state === s))
          .map((value) => ({ value, label: value }))}
      />
      <CheckField
        label={t(
          tax.livemode === false
            ? "I understand this is a sandbox-only registration and does not register the business with a tax authority."
            : "I confirm this business is legally registered to collect sales tax in this jurisdiction.",
        )}
        value={confirmed}
        disabled={locked}
        onChange={setConfirmed}
      />
      {tax.settings_status !== "active" && <Muted>{t("Save the tax head office before adding a registration.")}</Muted>}
      <Button
        label={t(tax.livemode === false ? "Add sandbox registration" : "Add registration")}
        disabled={!state || !confirmed || locked || tax.settings_status !== "active"}
        loading={add.isPending}
        onPress={() => add.mutate()}
      />
      {(save.error || add.error) && (
        <Label accessibilityRole="alert">
          {errorText(save.error || add.error, t("Unable to load. Try again."))}
        </Label>
      )}
      <SheetPresence>{!!ending && (
        <Sheet
          title={t("End {{state}} registration?", { state: tax.active_registrations.find((registration) => registration.id === ending)?.state ?? tax.active_registrations.find((registration) => registration.id === ending)?.country ?? t("Tax") })}
          busy={end.isPending}
          onClose={() => {
            setEnding(null);
            setReason("");
            setEndConfirmed(false);
          }}
        >
          <Muted>{t("Stripe keeps the registration record but stops using it for tax calculations after it expires.")}</Muted>
          <View style={{ padding: 12, borderRadius: 8, borderWidth: 1, borderColor: colors.warning, backgroundColor: colors["warning-subtle"] }}>
          <Label style={{ fontSize: 12, lineHeight: 20, color: colors.warning }}>
            {t(
              "This affects future calculations only. Existing payments, tax transactions, refunds, reports, and audit history are not changed. Ending it in Dation does not deregister the business with a government authority.",
            )}
          </Label>
          </View>
          <Field
            label={t("Reason for ending registration")}
            required
            placeholder={t("For example: registration closed with the state")}
            style={{ minHeight: 80, textAlignVertical: "top" }}
            value={reason}
            maxLength={500}
            multiline
            editable={!end.isLocked}
            onChangeText={setReason}
          />
          <CheckField
            label={t(tax.livemode === false ? "I understand this changes Stripe sandbox calculations only." : "I confirm the business has separately handled any required deregistration or tax-authority obligations.")}
            value={endConfirmed}
            disabled={end.isLocked}
            onChange={setEndConfirmed}
          />
          {end.error && (
            <Label accessibilityRole="alert">
              {errorText(end.error, t("Unable to load. Try again."))}
            </Label>
          )}
          <Button
            variant="ghost"
            label={t("Cancel")}
            disabled={end.isLocked}
            onPress={() => { setEnding(null); setReason(""); setEndConfirmed(false); }}
          />
          <Button
            variant="danger"
            label={t("End registration")}
            loading={end.isPending}
            disabled={end.isLocked || reason.trim().length < 3 || !endConfirmed}
            onPress={() => end.mutate()}
          />
        </Sheet>
      )}</SheetPresence>
    </Card>
  );
}
