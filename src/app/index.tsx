import { useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { SvgXml } from "react-native-svg";
import { CalendarDays, Smartphone, ShieldCheck } from "lucide-react-native";
import {
  Screen,
  Title,
  Label,
  Muted,
  Card,
  Button,
  styles,
} from "../components/ui";
import { useTheme, fonts } from "../design/theme";
import { logoXml } from "../design/logo";
import { useT } from "../lib/i18n";
import { openOrgWebsite } from "../lib/links";
export default function Welcome() {
  const { colors } = useTheme();
  const t = useT();
  const [error, setError] = useState("");
  return (
    <Screen>
      <View style={{ gap: 20, paddingTop: 20 }}>
        <SvgXml xml={logoXml} width={64} height={64} />
        <Label
          style={{
            fontFamily: fonts.semibold,
            color: colors.brand,
            letterSpacing: 2,
            fontSize: 12,
          }}
        >
          DATION FOR BUSINESS
        </Label>
        <Title>{t("Your business.\nAlways with you.")}</Title>
        <Muted>
          {t("The familiar Dation workspace, made for your phone.")}
        </Muted>
      </View>
      <Card>
        <View style={styles.row}>
          <CalendarDays color={colors.brand} />
          <Label style={{ fontFamily: fonts.semibold }}>
            {t("One connected workspace")}
          </Label>
        </View>
        <Muted>
          {t(
            "Bookings, classes, customers, services and reports — with the same organization and branch permissions.",
          )}
        </Muted>
      </Card>
      <Card>
        <View style={styles.row}>
          <Smartphone color={colors.brand} />
          <Label style={{ fontFamily: fonts.semibold }}>
            {t("Native app preview")}
          </Label>
        </View>
        <Muted>
          {t(
            "Explore the mobile design and navigation. Account sign-in and business actions are not connected yet.",
          )}
        </Muted>
        <Button
          label={t("Explore the app")}
          onPress={() => router.push("/workspace")}
        />
        <Button
          secondary
          label={t("Appearance and language")}
          onPress={() => router.push("/appearance")}
        />
      </Card>
      <View style={styles.section}>
        <Button
          secondary
          label={t("Open the Org website")}
          onPress={async () => {
            try {
              setError("");
              await openOrgWebsite("/login");
            } catch {
              setError(
                t(
                  "The website could not be opened. Check the configured address.",
                ),
              );
            }
          }}
        />
        {error ? (
          <Label accessibilityRole="alert" style={{ color: colors.danger }}>
            {error}
          </Label>
        ) : null}
        <View style={styles.row}>
          <ShieldCheck size={18} color={colors["text-muted"]} />
          <Muted>
            {t(
              "Use the website for your live business while the native app is being built.",
            )}
          </Muted>
        </View>
      </View>
    </Screen>
  );
}
