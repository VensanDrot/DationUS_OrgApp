import { useState } from "react";
import { useWorkspaceAction } from "../hooks/useWorkspaceAction";
import { ActionFeedback } from "./ActionFeedback";
import { Button } from "./ui";
import { useT } from "../lib/i18n";
export function DashboardConfirm({ id }: { id: string }) {
  const action = useWorkspaceAction(["UPDATE_BOOKING"]),
    t = useT(),
    [done, setDone] = useState(false);
  return action.allowed && !done ? (
    <>
      <Button
        variant="outline"
        label={t("Confirm")}
        loading={action.busy}
        disabled={action.uncertain}
        onPress={() =>
          void action
            .run(() =>
              action.api.patch(`/orgs/${action.org.id}/bookings/${id}/status`, {
                status: "CONFIRMED",
              }),
            )
            .then((r) => {
              if (r) setDone(true);
            })
        }
      />
      <ActionFeedback action={action} />
    </>
  ) : null;
}
