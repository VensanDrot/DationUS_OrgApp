import { useState } from "react";
import { useLocalSearchParams } from "expo-router";
import { Screen, Title, Muted, Card, Button, Label } from "../../components/ui";
import { useT } from "../../lib/i18n";
import modules from "../../lib/modules.json";
import { openOrgWebsite } from "../../lib/links";
export default function Module() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const t = useT();
  const [error, setError] = useState("");
  const item = modules.find((m) => m.id === id);
  return (
    <Screen>
      <Title>{item ? t(item.title) : t("Page not found")}</Title>
      <Card>
        <Label>{t("Native screen planned")}</Label>
        <Muted>
          {t(
            "This feature is available on the Org website. Its native screen is part of the mobile parity plan.",
          )}
        </Muted>
        {item ? (
          <Button
            label={t("Open the Org website")}
            onPress={async () => {
              try {
                setError("");
                await openOrgWebsite(item.path);
              } catch {
                setError(
                  t(
                    "The website could not be opened. Check the configured address.",
                  ),
                );
              }
            }}
          />
        ) : null}
        {error ? <Label accessibilityRole="alert">{error}</Label> : null}
      </Card>
    </Screen>
  );
}
