import { View } from "react-native";
import { Screen, Title, Card, Label, Button, styles } from "../components/ui";
import { usePreferences, type Locale } from "../lib/preferences";
import { useT } from "../lib/i18n";
export default function Appearance() {
  const { mode, setMode, locale, setLocale } = usePreferences();
  const t = useT();
  return (
    <Screen>
      <Title>{t("Appearance")}</Title>
      <Card>
        <Label>{t("Theme")}</Label>
        {(["system", "light", "dark"] as const).map((value) => (
          <Button
            key={value}
            secondary={mode !== value}
            label={t(value)}
            onPress={() => setMode(value)}
          />
        ))}
      </Card>
      <View style={styles.section}>
        <Label>{t("Language")}</Label>
        {(
          [
            ["en", "English"],
            ["es", "Español"],
            ["ru", "Русский"],
          ] as [Locale, string][]
        ).map(([value, label]) => (
          <Button
            key={value}
            secondary={locale !== value}
            label={label}
            onPress={() => setLocale(value)}
          />
        ))}
      </View>
    </Screen>
  );
}
