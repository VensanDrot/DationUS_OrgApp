import { useEffect, useId } from "react";
import {
  useIsFocused,
  useNavigation,
  usePreventRemove,
} from "expo-router/react-navigation";
import {
  registerDraft,
  removeDraft,
  requestLeave,
} from "../lib/unsavedChanges";
/** Fingerprint changes reset a previously approved discard; background drafts do not block another screen. */
export function useUnsavedChanges(fingerprint: string | null, busy = false) {
  const id = useId(),
    focused = useIsFocused(),
    navigation = useNavigation();
  useEffect(() => {
    if (focused) registerDraft(id, fingerprint !== null, busy);
    return () => removeDraft(id);
  }, [id, fingerprint, busy, focused]);
  usePreventRemove(focused && (fingerprint !== null || busy), ({ data }) =>
    requestLeave(() => navigation.dispatch(data.action)),
  );
  return id;
}
