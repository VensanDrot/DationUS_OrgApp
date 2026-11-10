import { PageBackLink } from "../../components/PageBackLink";
import { LoadingState } from "../../components/LoadingState";
import { router, useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { ScrollText } from "lucide-react-native";
import { useTheme } from "../../design/theme";
import { View } from "react-native";
import { Screen, Title, Label, Muted, Card, Button } from "../../components/ui";
import { api, errorText } from "../../lib/session";
import { usePreferences } from "../../lib/preferences";
import { useT } from "../../lib/i18n";
type Document = {
  title: string;
  summary: string;
  version: string;
  effective_date: string;
  sections: {
    heading: string;
    blocks: ({ p: string } | { list: string[] })[];
  }[];
};
export default function LegalDocument() {
  const { document } = useLocalSearchParams<{ document: string }>();
  const locale = usePreferences((s) => s.locale);
  const t = useT(),
    { colors } = useTheme();
  const valid = document === "terms" || document === "privacy";
  const q = useQuery({
    queryKey: ["document", document, locale],
    queryFn: async () => (await api.get<Document>(`/legal/${document}`)).data,
    enabled: valid,
  });
  return (
    <Screen maxWidth={768}>
      <PageBackLink href="/" label="Back" />
      {q.error ? (
        <>
          <Label accessibilityRole="alert">
            {errorText(q.error, t("Unable to load. Try again."))}
          </Label>
          <Button
            label={t("Retry")}
            loading={q.isFetching}
            disabled={q.isFetching}
            onPress={() => {
              void q.refetch();
            }}
          />
        </>
      ) : null}
      {!valid ? (
        <Title>{t("Not found")}</Title>
      ) : q.data ? (
        <Card style={{ gap: 24 }}>
          <View style={{ gap: 8 }}>
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
            >
              <ScrollText size={16} color={colors.brand} />
              <Label
                style={{
                  color: colors.brand,
                  textTransform: "uppercase",
                  letterSpacing: 1,
                  fontSize: 12,
                  fontWeight: "700",
                }}
              >
                {t("Legal")}
              </Label>
            </View>
            <Label
              accessibilityRole="header"
              style={{ fontSize: 30, lineHeight: 36, fontWeight: "700" }}
            >
              {q.data.title}
            </Label>
            <Muted style={{ fontSize: 12 }}>
              {t("Effective {{date}} · Version {{version}}", {
                date: new Date(
                  `${q.data.effective_date}T12:00:00Z`,
                ).toLocaleDateString(locale, {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                }),
                version: q.data.version,
              })}
            </Muted>
          </View>
          <View
            style={{
              backgroundColor: colors["surface-soft"],
              padding: 16,
              borderRadius: 8,
            }}
          >
            <Muted style={{ lineHeight: 24 }}>{q.data.summary}</Muted>
          </View>
          {q.data.sections.map((s, i) => (
            <View key={i} style={{ gap: 12 }}>
              <Label
                style={{ fontWeight: "600", fontSize: 18, lineHeight: 26 }}
              >
                {s.heading}
              </Label>
              {s.blocks.map((b, j) =>
                "p" in b ? (
                  <Muted key={j} style={{ lineHeight: 28 }}>
                    {b.p}
                  </Muted>
                ) : (
                  <View key={j} style={{ gap: 6 }}>
                    {b.list.map((item, k) => (
                      <View
                        key={k}
                        style={{
                          flexDirection: "row",
                          gap: 10,
                          paddingLeft: 8,
                        }}
                      >
                        <Muted style={{ lineHeight: 28 }}>•</Muted>
                        <Muted style={{ flex: 1, lineHeight: 28 }}>
                          {item}
                        </Muted>
                      </View>
                    ))}
                  </View>
                ),
              )}
            </View>
          ))}
        </Card>
      ) : q.isPending ? (
        <LoadingState />
      ) : null}
      {valid ? (
        <Button
          variant="ghost"
          label={t(document === "terms" ? "Privacy Policy" : "Terms of Use")}
          onPress={() =>
            router.replace({
              pathname: "/legal/[document]",
              params: { document: document === "terms" ? "privacy" : "terms" },
            })
          }
        />
      ) : null}
    </Screen>
  );
}
