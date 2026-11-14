import { View } from "react-native";
import { useTheme, fonts } from "../../design/theme";
import { useState } from "react";
import { Redirect, router } from "expo-router";
import { AuthLayout } from "../../components/AuthLayout";
import { EntityImage } from "../../components/EntityImage";
import { Title, Muted, Button } from "../../components/ui";
import { api, useSession } from "../../lib/session";
import { requestLeave } from "../../lib/unsavedChanges";
import { useT } from "../../lib/i18n";
import { usePendingInvite } from "../../lib/pendingInvite";
import type { UserProfile } from "../../types/auth.types";
export default function ProfileSetup() {
  const user = useSession((s) => s.user),
    t = useT(),
    { colors } = useTheme();
  const invite = usePendingInvite((s) => s.token);
  const [busy, setBusy] = useState(false);
  if (!user) return <Redirect href="/login" />;
  if (user.legal?.acceptance_required)
    return <Redirect href="/legal-acceptance" />;
  const proceed = () =>
    requestLeave(() =>
      router.replace(
        invite
          ? { pathname: "/invite/[token]", params: { token: invite } }
          : "/create-organization",
      ),
    );
  return (
    <AuthLayout variant="setup">
      <View style={{ gap: 8, alignItems: "center" }}>
        <Muted
          style={{
            color: colors.brand,
            fontSize: 12,
            fontFamily: fonts.semibold,
            textTransform: "uppercase",
            letterSpacing: 1.2,
          }}
        >
          {t("Account created")}
        </Muted>
        <Title>{t("Add a photo (optional)")}</Title>
        <Muted style={{ textAlign: "center" }}>
          {t(
            "Add a profile photo so your team can recognize you. You can change it later in Account settings.",
          )}
        </Muted>
      </View>
      <EntityImage
        setupStyle
        accountStyle
        title="Avatar"
        target={{ entity_type: "USER", entity_id: user.id, purpose: "avatar" }}
        imageUrl={user.avatar_url}
        onBusyChange={setBusy}
        refresh={async () => {
          const { data } = await api.get<UserProfile>("/auth/me");
          if (useSession.getState().user?.id === user.id)
            useSession.setState({ user: data });
        }}
      />
      <Muted style={{textAlign:"center"}}>{t(invite ? "Next, review your team invitation." : "Next, create your organization. You can add a photo later.")}</Muted>
      <Button label={t(invite ? "Continue to invitation" : "Continue to organization setup")} disabled={busy} onPress={proceed} />
    </AuthLayout>
  );
}
