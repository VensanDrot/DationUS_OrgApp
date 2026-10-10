import { LoadingState } from "../components/LoadingState";
import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { OrganizationGate } from "../components/OrganizationGate";
import { Screen } from "../components/ui";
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
import { useOrganization } from "../lib/organizations";
import { api, errorText } from "../lib/session";
import { useT } from "../lib/i18n";
import { requestLeave } from "../lib/unsavedChanges";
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
  const query = useQuery({
    queryKey: ["org", orgId, "settings"],
    queryFn: async () =>
      (await api.get<OrgSettings>(`/orgs/${orgId}/settings`)).data,
    refetchOnWindowFocus: false,
  });
  const org = query.data;
  return (
    <Screen maxWidth={["payments","booking","translations"].includes(tab)?1024:672}>
      <PageHeader
        title={t("Organization settings")}
        description={
          org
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
      {query.isPending ? (
        <LoadingState />
      ) : query.isError && !org ? (
        <ErrorState
          message={errorText(query.error, t("Unable to load. Try again."))}
          onRetry={() => void query.refetch()}
        />
      ) : (
        org && (
          <TabPanel value={tab}>
            <View key={tab + org.updated_at} style={{ gap: 20 }}>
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
        )
      )}
    </Screen>
  );
}
