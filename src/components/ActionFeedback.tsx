import { Button, Card, Label, Muted } from "./ui";
import { useTheme } from "../design/theme";
import { useT } from "../lib/i18n";
export function ActionFeedback({
  action,
  recoveryMessage,
}: {
  recoveryMessage?: string;
  action: {
    error: string;
    uncertain: boolean;
    busy: boolean;
    refresh: () => Promise<unknown>;
  };
}) {
  const t = useT();
  const { colors } = useTheme();
  return (
    <>
      {action.error ? (
        <Card style={{ padding: 12, borderRadius: 8, borderColor: colors.danger, backgroundColor: colors["danger-subtle"] }}>
          <Label accessibilityRole="alert" style={{ color: colors.danger }}>{action.error}</Label>
        </Card>
      ) : null}
      {action.uncertain ? (
        <>
          <Muted>
            {recoveryMessage ?? t(
              "We could not confirm whether the save completed. Refresh to check the record, then close this form. Do not repeat a change that is already recorded.",
            )}
          </Muted>
          <Button
            variant="outline"
            label={t("Refresh")}
            loading={action.busy}
            onPress={() => void action.refresh()}
          />
        </>
      ) : null}
    </>
  );
}
