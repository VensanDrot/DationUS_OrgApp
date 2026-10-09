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
  if (!pending) return null;
  const busy = Object.values(entries).some((entry) => entry.busy);
  const dirty = Object.entries(entries).some(
    ([id, entry]) =>
      (!pending.draftIds || pending.draftIds.includes(id)) &&
      entry.dirty &&
      !entry.approved,
  );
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
