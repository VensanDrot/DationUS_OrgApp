import { View } from "react-native";
import { useUnsavedChanges } from "../hooks/useUnsavedChanges";
import { enrollmentSessionLabel } from "../lib/enrollmentPresentation";
import { usePreferences } from "../lib/preferences";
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
  disabled = false,
  onRetry,
  onClose,
}: {
  enrollment: ClassEnrollment;
  sessionId: string;
  disabled?: boolean;
  onRetry?: () => void;
  onClose: () => void;
}) {
  const org = useOrganization((s) => s.organization)!,
    t = useT(),locale=usePreferences(s=>s.locale),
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
  const [initialAmount]=useState(amount),[closeRequest,setCloseRequest]=useState<(()=>void)|null>(null);
  const dirty=!!reason||!eligible||revoked||amount!==initialAmount,locked=disabled||action.busy||action.uncertain||!action.allowed;
  useUnsavedChanges(dirty?JSON.stringify({reason,eligible,revoked,amount}):null,action.busy);
  const requestClose=(dismiss:()=>void)=>{if(action.busy)return;if(dirty)setCloseRequest(()=>()=>dismiss());else dismiss();};
  const cents = Math.round(Number(amount) * 100),
    valid =
      !eligible ||
      (/^\d+(\.\d{1,2})?$/.test(amount) && Number.isSafeInteger(cents));
  const save = async () => {
    if (locked || !valid || reason.trim().length < 3) return;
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
      beforeClose={requestClose}
    >{dismiss=><>
      {disabled ? <Label accessibilityRole="alert">{t("Unable to load. Try again.")}</Label> : null}
      {disabled && onRetry ? <Button label={t("Retry")} variant="outline" disabled={action.busy} onPress={onRetry} /> : null}
      {closeRequest?<View style={{gap:12}}><Label accessibilityRole="alert">{t("Discard changes?")}</Label><Button label={t("Keep editing")} onPress={()=>setCloseRequest(null)}/><Button variant="danger" label={t("Discard changes")} disabled={action.busy} onPress={closeRequest}/></View>:null}
      <Muted>
        {t("Session")}: {enrollmentSessionLabel(e,sessionId,locale)}
      </Muted>
      <Muted>
        {t(
          "Review the original sale and audit history. This corrects accounting only; refunds must be issued separately.",
        )}
      </Muted>
      <Label>
        {t("Visits already removed")}: {e.refunded_visits}
      </Label>
      <CheckField
        label={t("This session is eligible for a bill adjustment")}
        value={eligible}
        onChange={setEligible}
        disabled={locked}
      />
      {eligible ? (
        <>
          <Field
            required
            label={`${t("Original session share")} (${e.currency})`}
            editable={!locked}
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
          />
          <CheckField
            label={t("This session's visit was already permanently removed")}
            value={revoked}
            onChange={setRevoked}
            disabled={locked}
          />
        </>
      ) : null}
      <Field
        required
        multiline
        editable={!locked}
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
      <View style={{flexDirection:"row",flexWrap:"wrap",justifyContent:"flex-end",gap:8}}><Button variant="secondary" label={t("Cancel")} disabled={action.busy} onPress={()=>requestClose(dismiss)}/>
      <Button
        label={t("Save changes")}
        disabled={!valid || reason.trim().length < 3 || locked}
        loading={action.busy}
        onPress={() => void save()}
      /></View>
    </>}</Sheet>
  );
}
