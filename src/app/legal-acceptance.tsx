import { appLinkReturn } from "../lib/appLink";
import { LoadingState } from "../components/LoadingState";
import { usePendingInvite } from "../lib/pendingInvite";
import { useRef, useState } from "react";
import { Redirect, useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { View } from "react-native";
import { CheckField } from "../components/WorkflowControls";
import { useTheme } from "../design/theme";
import { Screen, Title, Label, Muted, Card, Button } from "../components/ui";
import { api, useSession, errorText } from "../lib/session";
import { usePreferences } from "../lib/preferences";
import { useT } from "../lib/i18n";
import type { LegalStatus } from "../types/auth.types";
type Document = {
  version: string;
  title: string;
  summary: string;
  sections: {
    heading: string;
    blocks: ({ p: string } | { list: string[] })[];
  }[];
};
export default function LegalAcceptance() {
  const t = useT();
  const {colors} = useTheme();
  const flight = useRef(false);
  const {returnTo} = useLocalSearchParams<{returnTo?:string}>();
  const pendingInvite = usePendingInvite((s) => s.token);
  const user = useSession((s) => s.user);
  const locale = usePreferences((s) => s.locale);
  const [agreedVersion, setAgreedVersion] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const q = useQuery({
    queryKey: ["legal-documents", locale],
    queryFn: async () =>
      Promise.all([
        api.get<Document>("/legal/terms"),
        api.get<Document>("/legal/privacy"),
      ]).then((rows) => rows.map((r) => r.data)),
    enabled: !!user,
  });
  const versions = q.data?.map(doc => doc.version).join("\u0000") ?? "";
  const agreed = !!versions && agreedVersion === versions;
  const readBlocked = !q.data || q.isError || q.isFetching;
  if (!user) return <Redirect href="/login" />;
  if (!user.legal?.acceptance_required)
    return (
      <Redirect
        href={
          pendingInvite
            ? { pathname: "/invite/[token]", params: { token: pendingInvite } }
            : appLinkReturn(returnTo) ?? "/organizations"
        }
      />
    );
  return (
    <Screen>
      <Title>{t("Review updated terms")}</Title>
      {q.isPending ? <LoadingState /> : null}
      {q.error ? (
        <Card>
          <Label>{errorText(q.error, t("Unable to load. Try again."))}</Label>
          <Button
            label={t("Retry")}
            onPress={() => {
              void q.refetch();
            }}
          />
        </Card>
      ) : null}
      {q.data?.map((doc) => (
        <Card key={doc.title}>
          <Title>{doc.title}</Title>
          <Muted>{doc.summary}</Muted>
          {doc.sections.map((section, i) => (
            <View style={{ gap: 10 }} key={i}>
              <Label style={{ fontWeight: "700" }}>{section.heading}</Label>
              {section.blocks.map((b, j) => (
                <Label key={j}>
                  {"p" in b ? b.p : b.list.map((v) => `• ${v}`).join("\n")}
                </Label>
              ))}
            </View>
          ))}
        </Card>
      ))}
      <CheckField
        label={t("I accept the Terms of Use and Privacy Policy.")}
        value={agreed}
        disabled={readBlocked || busy}
        onChange={(value) => setAgreedVersion(value ? versions : "")}
      />
      {error ? <Label accessibilityRole="alert" style={{color:colors.danger}}>{error}</Label> : null}
      <Button
        label={t("Accept and continue")}
        disabled={!agreed || readBlocked || busy}
        loading={busy}
        onPress={async () => {
          if (flight.current || !agreed || readBlocked || !q.data) return;
          flight.current = true;
          setBusy(true);
          setError("");
          try {
            const { data } = await api.post<LegalStatus>("/auth/legal/accept", {
              accepted_terms_version: q.data[0].version,
              accepted_privacy_version: q.data[1].version,
            });
            if (useSession.getState().user?.id === user.id)
              useSession.setState({ user: { ...user, legal: data } });
          } catch (e) {
            setError(errorText(e, t("Unable to save. Try again.")));
            setAgreedVersion("");
            void q.refetch();
          } finally {
            flight.current = false;
            setBusy(false);
          }
        }}
      />
    </Screen>
  );
}
