import { useState } from "react";
import { useOrganization } from "../lib/organizations";
import { useT } from "../lib/i18n";
import { useWorkspaceAction } from "../hooks/useWorkspaceAction";
import { Sheet } from "./Sheet";
import { Field } from "./Field";
import { CheckField } from "./WorkflowControls";
import { Button, Label, Muted } from "./ui";
import type { ClassEnrollment } from "../types/class-enrollment.types";
export function EnrollmentReview({
  enrollment: e,
  sessionId,
  onClose,
}: {
  enrollment: ClassEnrollment;
  sessionId: string;
  onClose: () => void;
}) {
  const org = useOrganization((s) => s.organization)!,
    t = useT(),
    action = useWorkspaceAction(["MANAGE_BILLING"]),
    [reason, setReason] = useState(""),
    [eligible, setEligible] = useState(true),
    [revoked, setRevoked] = useState(false),
    [amount, setAmount] = useState(() => {
      const cents = e.session_refund_allocations?.find(
        (a) => a.session_id === sessionId,
      )?.amount_cents;
      return cents === undefined ? "" : (cents / 100).toFixed(2);
    });
  const cents = Math.round(Number(amount) * 100),
    valid =
      !eligible ||
      (/^\d+(\.\d{1,2})?$/.test(amount) && Number.isSafeInteger(cents));
  const save = async () => {
    if (!valid || reason.trim().length < 3) return;
    const result = await action.run(() => action.api.post(`/orgs/${org.id}/class-enrollments/${e.id}/resolve-review`, {
      session_id: sessionId, amount_cents: eligible ? cents : 0, eligible,
      visit_already_revoked: eligible && revoked, expected_refunded_visits: e.refunded_visits, reason: reason.trim(),
    }));
    if (result) onClose();
  };
  return (
    <Sheet
      title={t("Review cancelled session")}
      busy={action.busy}
      onClose={onClose}
    >
      <Muted>
        {t(
          "Review the original sale and audit history. This corrects accounting only; refunds must be issued separately.",
        )}
      </Muted>
      <Label>
        {t("Session")}: {sessionId}
      </Label>
      <Label>
        {t("Visits already removed")}: {e.refunded_visits}
      </Label>
      <CheckField
        label={t("This session is eligible for a bill adjustment")}
        value={eligible}
        onChange={setEligible}
        disabled={action.busy}
      />
      {eligible ? (
        <>
          <Field
            label={`${t("Original session share")} (${e.currency})`}
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
          />
          <CheckField
            label={t("This session's visit was already permanently removed")}
            value={revoked}
            onChange={setRevoked}
            disabled={action.busy}
          />
        </>
      ) : null}
      <Field
        label={t("Reason")}
        value={reason}
        onChangeText={setReason}
        maxLength={500}
      />
      {action.error ? (
        <Label accessibilityRole="alert">
          {action.error}
        </Label>
      ) : null}
      <Button
        label={t("Save changes")}
        disabled={!valid || reason.trim().length < 3 || action.uncertain || !action.allowed}
        loading={action.busy}
        onPress={() => void save()}
      />
    </Sheet>
  );
}
