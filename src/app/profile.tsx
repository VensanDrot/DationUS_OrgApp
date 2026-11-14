import { useRouteTab } from "../hooks/useRouteTab";
import {
  AccountPhones,
  AccountSecurity,
  AccountSectionTitle,
  EmailChange,
} from "../components/AccountSettingsForms";
import { PageHeader, Tabs } from "../components/PageElements";
import { TabPanel } from "../components/TabPanel";
import { requestLeave } from "../lib/unsavedChanges";
import { View, useWindowDimensions } from "react-native";
import { EntityImage } from "../components/EntityImage";
import { useUnsavedChanges } from "../hooks/useUnsavedChanges";
import { useRef, useState } from "react";
import { Redirect, useLocalSearchParams, router } from "expo-router";
import { Screen, Card, Label, Button } from "../components/ui";
import { Field } from "../components/Field";
import { api, useSession, errorText } from "../lib/session";
import { useT } from "../lib/i18n";
import type { UserProfile } from "../types/auth.types";
export default function Profile() {
  const user = useSession((s) => s.user);
  if (!user) return <Redirect href="/login" />;
  if (user.legal?.acceptance_required)
    return <Redirect href="/legal-acceptance" />;
  return <AccountPage key={user.id} user={user} />;
}
type AccountTab = "profile" | "phones" | "security";
function AccountPage({ user }: { user: UserProfile }) {
  const t = useT(),
    params = useLocalSearchParams<{
      tab?: string;
    }>();
  const [tab, setTab] = useState<AccountTab>(
    params.tab === "phones" || params.tab === "security"
      ? params.tab
      : "profile",
  );
  useRouteTab<AccountTab>(params.tab, ["profile", "phones", "security"], tab, setTab);
  return (
    <Screen maxWidth={672}>
      <Button variant="ghost" label={t("Back")} onPress={()=>requestLeave(()=>{if(router.canGoBack())router.back();else router.replace("/organizations");})} />
      <PageHeader
        title={t("Account settings")}
        description={t(
          "Manage your personal profile, phone numbers, and security.",
        )}
      />
      <Tabs
        value={tab}
        items={[
          { value: "profile", label: t("Profile") },
          { value: "phones", label: t("Phone numbers") },
          { value: "security", label: t("Security") },
        ]}
        onChange={(next: AccountTab) => {
          if (next !== tab)
            requestLeave(() => {
              setTab(next);
              router.setParams({ tab: next });
            });
        }}
      />
      <TabPanel value={tab}>
        {tab === "profile" ? (
          <ProfileForm user={user} />
        ) : tab === "phones" ? (
          <AccountPhones userId={user.id} />
        ) : (
          <AccountSecurity userId={user.id} />
        )}
      </TabPanel>
    </Screen>
  );
}
function ProfileForm({ user }: { user: UserProfile }) {
  const t = useT();
  const { width } = useWindowDimensions();
  const [first, setFirst] = useState(user.first_name);
  const [last, setLast] = useState(user.last_name);
  const [busy, setBusy] = useState(false);
  const [imageBusy, setImageBusy] = useState(false);
  const [message, setMessage] = useState("");
  const inFlight = useRef(false);
  const dirty =
    first.trim() !== user.first_name || last.trim() !== user.last_name;
  useUnsavedChanges(dirty ? JSON.stringify([first, last]) : null, busy);
  return (
    <View style={{ gap: 20 }}>
      <EntityImage
        title="Avatar"
        accountStyle
        disabled={busy}
        onBusyChange={setImageBusy}
        target={{ entity_type: "USER", entity_id: user.id, purpose: "avatar" }}
        imageUrl={user.avatar_url}
        refresh={async () => {
          const { data } = await api.get<UserProfile>("/auth/me");
          if (useSession.getState().user?.id === user.id)
            useSession.setState({ user: data });
        }}
      />
      <Card>
        <AccountSectionTitle>{t("Personal info")}</AccountSectionTitle>
        <View
          style={{ flexDirection: width >= 600 ? "row" : "column", gap: 12 }}
        >
          <View style={{ flex: 1 }}>
            <Field
              label={t("First name")}
              value={first}
              onChangeText={setFirst}
              editable={!busy && !imageBusy}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Field
              label={t("Last name")}
              value={last}
              onChangeText={setLast}
              editable={!busy && !imageBusy}
            />
          </View>
        </View>
        <EmailChange
          userId={user.id}
          email={user.email}
          stacked={width < 600}
          disabled={busy || imageBusy}
        />
      </Card>
      {message ? <Label accessibilityRole="alert">{message}</Label> : null}
      <Button
        label={t("Save changes")}
        style={{alignSelf:"flex-start"}}
        loading={busy}
        disabled={imageBusy || !dirty || !first.trim() || !last.trim()}
        onPress={async () => {
          if (inFlight.current || imageBusy) return;
          inFlight.current = true;
          setBusy(true);
          setMessage("");
          try {
            const { data } = await api.patch<UserProfile>("/auth/me", {
              first_name: first.trim(),
              last_name: last.trim(),
            });
            if (useSession.getState().user?.id === user.id)
              useSession.setState({
                user: { ...useSession.getState().user!, ...data },
              });
            setMessage(t("Changes saved."));
          } catch (e) {
            setMessage(errorText(e, t("Unable to save. Try again.")));
          } finally {
            inFlight.current = false;
            setBusy(false);
          }
        }}
      />
    </View>
  );
}
