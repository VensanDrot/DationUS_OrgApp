import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Sheet } from "./Sheet";
import { Button, Label, Muted } from "./ui";
import { Field } from "./Field";
import { OptionPicker } from "./WorkflowControls";
import { api, errorText, useSession } from "../lib/session";
import { useOrganization } from "../lib/organizations";
import {
  canDirectoryAction,
  directoryMutation,
  type DirectoryKind,
  type DirectoryAction,
} from "../lib/directory";
import { customerWriteUncertain } from "../lib/customerForm";
import { showSuccess } from "../lib/toast";
import { useT } from "../lib/i18n";
export type DirectoryTarget = {
  id: string;
  name: string;
  is_active: boolean;
  action?: DirectoryAction;
};
export function DirectoryActions({
  kind,
  target,
  onClose,
  refresh,
  onEdit,
}: {
  kind: DirectoryKind;
  target: DirectoryTarget;
  onClose: () => void;
  refresh: () => Promise<unknown>;
  onEdit?: () => void;
}) {
  const org = useOrganization((s) => s.organization)!,
    user = useSession((s) => s.user)!,
    t = useT(),
    cache = useQueryClient();
  const [action, setAction] = useState<DirectoryAction | null>(
      target.action ?? null,
    ),
    [reason, setReason] = useState(""),
    [mode, setMode] = useState<"RESTORE" | "START_FRESH">("RESTORE"),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [uncertain, setUncertain] = useState(false);
  const flight = useRef(false);
  const allowed = (a: DirectoryAction) =>
    canDirectoryAction(org, kind, a, target.id);
  const toggle = target.is_active ? "deactivate" : "activate";
  const label =
    action === "remove"
      ? "Remove"
      : action === "activate"
        ? "Activate"
        : "Deactivate";
  const stillAllowed = () => {
    const state = useOrganization.getState();
    return (
      useSession.getState().user?.id === user.id &&
      state.mode === "management" &&
      state.organization?.id === org.id &&
      action &&
      canDirectoryAction(state.organization, kind, action, target.id)
    );
  };
  async function close() {
    if (flight.current) return;
    if (!uncertain) {
      onClose();
      return;
    }
    flight.current = true;
    setBusy(true);
    try {
      await refresh();
      onClose();
    } catch (e) {
      setError(errorText(e, t("Unable to load. Try again.")));
    } finally {
      flight.current = false;
      setBusy(false);
    }
  }
  async function save() {
    if (!action || flight.current || uncertain || !stillAllowed()) return;
    if (kind === "services" && action === "deactivate" && !reason.trim())
      return;
    flight.current = true;
    setBusy(true);
    setError("");
    let writing = false;
    try {
      const { data } = await api.get<{ is_active: boolean }>(
        `/orgs/${org.id}/${kind}/${encodeURIComponent(target.id)}`,
      );
      if (!stillAllowed()) {
        setError(t("Access denied"));
        return;
      }
      if (action !== "remove" && data.is_active !== target.is_active) {
        setUncertain(true);
        setError(t("This record changed. Refresh the list before continuing."));
        return;
      }
      const request = directoryMutation(kind, action, target.id, reason, mode);
      writing = true;
      if (request.method === "delete")
        await api.delete(`/orgs/${org.id}${request.path}`, {
          data: request.body,
        });
      else
        await api[request.method](
          `/orgs/${org.id}${request.path}`,
          request.body,
        );
      showSuccess(
        action === "remove"
          ? "Record removed. History is preserved."
          : "Changes saved",
        org.id,
      );
      void cache.invalidateQueries({ queryKey: ["org", org.id] });
      onClose();
    } catch (e) {
      if (
        writing &&
        customerWriteUncertain(
          (e as { response?: { status: number } }).response?.status,
        )
      )
        setUncertain(true);
      setError(errorText(e, t("Unable to save. Try again.")));
    } finally {
      flight.current = false;
      setBusy(false);
    }
  }
  return (
    <Sheet
      title={action ? t(label) : t("Actions")}
      busy={busy}
      onClose={() => void close()}
    >
      <Label>{target.name}</Label>
      {!action ? (
        <>
          {onEdit ? (
            <Button variant="outline" label={t("Edit")} onPress={onEdit} />
          ) : null}
          {allowed(toggle) ? (
            <Button
              variant="outline"
              label={t(target.is_active ? "Deactivate" : "Activate")}
              onPress={() => setAction(toggle)}
            />
          ) : null}
          {allowed("remove") ? (
            <Button
              variant="danger"
              label={t("Remove")}
              onPress={() => setAction("remove")}
            />
          ) : null}
        </>
      ) : (
        <>
          {action === "remove" ? (
            <Muted>
              {t(
                "This record will be removed from the app. History and audit records are preserved.",
              )}
            </Muted>
          ) : null}
          {kind === "services" && action === "remove" ? (
            <Muted>
              {t(
                "Existing bookings are not cancelled or refunded by deletion. Review and manage upcoming bookings before continuing.",
              )}
            </Muted>
          ) : null}
          {kind === "services" && action === "deactivate" ? (
            <Muted>
              {t(
                "The service will stop being bookable. Its branch, worker, price, and override setup is preserved so it can be restored later.",
              )}
            </Muted>
          ) : null}
          {kind === "branches" && action === "deactivate" ? (
            <Muted>
              {t(
                "The branch will stop accepting new bookings. Existing bookings and history are preserved.",
              )}
            </Muted>
          ) : null}
          {(kind === "services" && action === "deactivate") ||
          (kind === "customers" && action === "remove") ? (
            <Field
              label={t(kind === "services" ? "Reason" : "Reason (optional)")}
              value={reason}
              onChangeText={setReason}
              maxLength={500}
              multiline
              editable={!busy && !uncertain}
            />
          ) : null}
          {kind === "services" && action === "activate" ? (
            <>
              <OptionPicker
                label={t("Activation setup")}
                value={mode}
                onChange={(v) => setMode(v as typeof mode)}
                disabled={busy || uncertain}
                options={[
                  { value: "RESTORE", label: t("Restore previous setup") },
                  { value: "START_FRESH", label: t("Start fresh") },
                ]}
              />
              <Muted>
                {t(
                  mode === "RESTORE"
                    ? "Keep saved branch availability, worker assignments, prices, and overrides."
                    : "Clear all branch assignments, worker assignments, and scoped price overrides.",
                )}
              </Muted>
              {mode === "START_FRESH" ? (
                <Label accessibilityRole="alert">
                  {t(
                    "This removes the saved configuration for this scope. Existing bookings and audit history remain unchanged.",
                  )}
                </Label>
              ) : null}
            </>
          ) : null}
          {!allowed(action) ? (
            <Label accessibilityRole="alert">{t("Access denied")}</Label>
          ) : null}
          {error ? <Label accessibilityRole="alert">{error}</Label> : null}
          {uncertain ? (
            <>
              <Muted>
                {t(
                  "The change could not be confirmed. Refresh the list before taking another action.",
                )}
              </Muted>
              <Button
                label={t("Refresh and close")}
                loading={busy}
                onPress={() => void close()}
              />
            </>
          ) : (
            <Button
              label={t(label)}
              variant={action === "activate" ? "primary" : "danger"}
              loading={busy}
              disabled={
                !allowed(action) ||
                (kind === "services" &&
                  action === "deactivate" &&
                  !reason.trim())
              }
              onPress={() => void save()}
            />
          )}
          <Button
            variant="outline"
            label={t("Cancel")}
            disabled={busy}
            onPress={() => void close()}
          />
        </>
      )}
    </Sheet>
  );
}
