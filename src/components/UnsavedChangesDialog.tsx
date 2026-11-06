import { useEffect, useRef, useState } from "react";
import { Alert, Platform } from "react-native";
import { Sheet } from "./Sheet";
import { Button, Muted } from "./ui";
import {
  cancelLeave,
  confirmLeave,
  useUnsavedStore,
} from "../lib/unsavedChanges";
import { useT } from "../lib/i18n";
export function UnsavedChangesDialog() {
  const pending = useUnsavedStore((s) => s.pending),
    entries = useUnsavedStore((s) => s.entries),
    t = useT();
  const busy = Object.values(entries).some((entry) => entry.busy);
  const dirty = Object.entries(entries).some(
    ([id, entry]) =>
      (!pending?.draftIds || pending.draftIds.includes(id)) &&
      entry.dirty &&
      !entry.approved,
  );
  const shown = useRef<typeof pending>(null);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    if (Platform.OS !== "ios") return;
    if (!pending) { shown.current = null; return; }
    if (shown.current === pending) return;
    shown.current = pending;
    // A root-level React Native Modal cannot reliably present above an existing
    // sheet on iOS. The native alert is presented by the topmost controller.
    Alert.alert(
      t(busy ? "Please wait" : dirty ? "Discard changes?" : "Ready to leave"),
      t(busy ? "An action was running when you tried to leave. Close this message and try again once it finishes." : dirty
        ? "You have unsaved changes. Discard them and leave?"
        : "The action has finished. You can leave this page."),
      [
        { text: t(busy ? "Close" : "Keep editing"), style: "cancel", onPress: () => { if (useUnsavedStore.getState().pending === pending) cancelLeave(); } },
        ...(!busy ? [{ text: t(dirty ? "Discard changes" : "Leave page"),
          style: dirty ? "destructive" as const : "default" as const,
          onPress: () => {
            const current = useUnsavedStore.getState();
            if (current.pending !== pending) return;
            const nowBusy = Object.values(current.entries).some(entry => entry.busy);
            const nowDirty = Object.entries(current.entries).some(([id, entry]) =>
              (!pending.draftIds || pending.draftIds.includes(id)) && entry.dirty && !entry.approved);
            if (nowBusy || nowDirty !== dirty) {
              shown.current = null;
              setRevision(value => value + 1);
              return;
            }
            confirmLeave();
          } }] : []),
      ],
    );
  }, [pending, busy, dirty, t, revision]);
  if (!pending || Platform.OS === "ios") return null;
  return (
    <Sheet
      title={t(
        busy ? "Please wait" : dirty ? "Discard changes?" : "Ready to leave",
      )}
      onClose={() => {}}
      beforeClose={(dismiss) => dismiss(cancelLeave)}
    >
      {(dismiss) => (
        <>
          <Muted>
            {t(
              busy
                ? "Please wait for the current action to finish."
                : dirty
                  ? "You have unsaved changes. Discard them and leave?"
                  : "The action has finished. You can leave this page.",
            )}
          </Muted>
          <Button
            variant="outline"
            label={t(busy ? "Close" : "Keep editing")}
            onPress={() => dismiss(cancelLeave)}
          />
          {!busy && (
            <Button
              variant={dirty ? "danger" : "primary"}
              label={t(dirty ? "Discard changes" : "Leave page")}
              onPress={() => dismiss(confirmLeave)}
            />
          )}
        </>
      )}
    </Sheet>
  );
}
