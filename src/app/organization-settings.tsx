import { useRouteTab } from "../hooks/useRouteTab";
import { LoadingState } from "../components/LoadingState";
import { useLocalSearchParams } from "expo-router";
import { useLayoutEffect, useRef, useState } from "react";
import { isAxiosError } from "axios";
import { SettingsReadContext } from "../components/SettingsReadContext";
import { View } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { OrganizationGate } from "../components/OrganizationGate";
import { Screen, Button, Label } from "../components/ui";
import { PageHeader, Tabs, ErrorState } from "../components/PageElements";
import { TabPanel } from "../components/TabPanel";
import {
  IdentityForm,
  ContactForm,
  PoliciesForm,
  BookingDefaults,
} from "../components/SettingsForms";
import { OrganizationPayments } from "../components/OrganizationPayments";
import { OrganizationTranslations } from "../components/OrganizationTranslations";
import { permits, useOrganization } from "../lib/organizations";
import { api, errorText, useSession } from "../lib/session";
import { useT } from "../lib/i18n";
import { requestLeave, useUnsavedStore } from "../lib/unsavedChanges";
import type { OrgSettings } from "../types/org.types";
const tabs = [
  ["general", "General"],
  ["contact", "Contact"],
  ["social", "Social"],
  ["policies", "Policies"],
  ["booking", "Booking"],
  ["payments", "Payments"],
  ["translations", "Translations"],
] as const;
export default function OrganizationSettings() {
  const org = useOrganization((s) => s.organization);
  return (
    <OrganizationGate permissions={["MANAGE_ORG_SETTINGS"]} organizationWide>
      {org && <Content key={org.id} orgId={org.id} />}
    </OrganizationGate>
  );
}
function Content({ orgId }: { orgId: string }) {
  const params = useLocalSearchParams<{ tab?: string }>();
  const t = useT(),
    [tab, setTab] = useState<string>(
      tabs.some(([id]) => id === params.tab) ? params.tab! : "general",
    );
  useRouteTab(params.tab, tabs.map(([id]) => id), tab, setTab);
  const query = useQuery({
    queryKey: ["org", orgId, "settings"],
    queryFn: async () =>
      (await api.get<OrgSettings>(`/orgs/${orgId}/settings`)).data,
    refetchOnWindowFocus: false,
  });
  const actor = useSession((s) => s.user)?.id;
  const entries = useUnsavedStore((s) => s.entries);
  const dirty = Object.values(entries).some((e) => e.dirty && !e.approved);
  const busy = Object.values(entries).some((e) => e.busy);
  const [baseline, setBaseline] = useState<OrgSettings | null>(() => query.data ?? null);
  const [revision, setRevision] = useState(0);
  const org = baseline ?? query.data;
  const fingerprint = (value: OrgSettings) => JSON.stringify({...value, logo_url: undefined, updated_at: undefined});
  const changed = Boolean(org && query.data && fingerprint(org) !== fingerprint(query.data));
  if (baseline && query.data && !changed && baseline.logo_url !== query.data.logo_url) setBaseline({...baseline, logo_url: query.data.logo_url});
  if (query.data && (!baseline || (changed && !dirty && !busy))) {
    setBaseline(query.data);
    if (baseline) setRevision((n) => n + 1);
  }
  const reviewRequired = changed && (dirty || busy);
  const denied = isAxiosError(query.error) && [401,403].includes(query.error.response?.status ?? 0);
  const blocked = Boolean(query.error) || reviewRequired;
  const live = useRef({blocked, mounted: false});
  useLayoutEffect(() => { live.current = {blocked, mounted: true}; }, [blocked]);
  useLayoutEffect(() => () => { live.current.mounted = false; }, []);
  const assertCurrent = () => {
    const state = useOrganization.getState();
    if (!live.current.mounted || live.current.blocked || !actor ||
      useSession.getState().user?.id !== actor || useSession.getState().user?.legal?.acceptance_required ||
      state.mode !== "management" || state.organization?.id !== orgId ||
      !permits(state.organization, ["MANAGE_ORG_SETTINGS"], true)) throw new Error(t("Access denied"));
  };
  const acceptBaseline = (value: OrgSettings) => { setBaseline(value); };

  return (
    <Screen maxWidth={["payments","booking","translations"].includes(tab)?1024:672}>
      <PageHeader
        title={t("Organization settings")}
        description={
          org && !denied
            ? t("Manage {{name}}’s profile, policies, and payments.", {
                name: org.company_name,
              })
            : undefined
        }
      />
      <>
        <Tabs
          value={tab}
          onChange={(v) => requestLeave(() => setTab(v))}
          items={tabs.map(([value, label]) => ({ value, label: t(label) }))}
        />
      </>
      {denied ? <ErrorState message={errorText(query.error, t("Access denied"))} onRetry={() => void query.refetch()} /> : query.isPending ? (
        <LoadingState />
      ) : query.isError && !org ? (
        <ErrorState
          message={errorText(query.error, t("Unable to load. Try again."))}
          onRetry={() => void query.refetch()}
        />
      ) : (
        org && (
          <SettingsReadContext.Provider value={{blocked, assertCurrent, acceptBaseline}}>
          {query.error ? <ErrorState message={errorText(query.error, t("Unable to load. Try again."))} onRetry={() => void query.refetch()} /> : null}
          {reviewRequired ? <View style={{gap:12}}><Label accessibilityRole="alert">{t("These settings changed on the server. Discard your draft to review the latest settings before saving.")}</Label><Button variant="danger" label={t("Discard changes")} disabled={busy || Boolean(query.error)} onPress={() => { if (!busy && !query.error && query.data) { acceptBaseline(query.data); setRevision((n) => n + 1); } }} /></View> : null}
          <TabPanel value={tab}>
            <View key={tab + revision} style={{ gap: 20 }}>
              {tab === "general" && <IdentityForm org={org} />}
              {tab === "contact" && <ContactForm org={org} />}
              {tab === "social" && <ContactForm social org={org} />}
              {tab === "policies" && <PoliciesForm org={org} />}
              {tab === "booking" && <BookingDefaults org={org} />}
              {tab === "payments" && <OrganizationPayments org={org} />}
              {tab === "translations" && (
                <OrganizationTranslations orgId={orgId} />
              )}
            </View>
          </TabPanel>
          </SettingsReadContext.Provider>
        )
      )}
    </Screen>
  );
}
