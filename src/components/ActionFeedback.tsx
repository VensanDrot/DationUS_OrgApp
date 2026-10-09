import { Button, Label, Muted } from "./ui";
import { useT } from "../lib/i18n";
export function ActionFeedback({
  action,
}: {
  action: {
    error: string;
    uncertain: boolean;
    busy: boolean;
    refresh: () => Promise<unknown>;
  };
}) {
  const t = useT();
  return (
    <>
      {action.error ? (
        <Label accessibilityRole="alert">{action.error}</Label>
      ) : null}
      {action.uncertain ? (
        <>
          <Muted>
            {t(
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
