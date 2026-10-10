import {
  createContext,
  useContext,
  isValidElement,
  useCallback,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useReducedMotion } from "../design/motion";

export const SheetPresenceContext = createContext<{
  exiting: boolean;
  complete: () => void;
} | null>(null);

/** Keep a dismissed dialog mounted until its own panel/backdrop exit completes.
 * The boundary stays inside its screen/workspace: removing that scope clears it immediately.
 */
export function SheetPresence({
  children,
  disabled = false,
}: {
  children: ReactNode;
  disabled?: boolean;
}) {
  const parent = useContext(SheetPresenceContext);
  const reduced = useReducedMotion();
  const present = isValidElement(children) && !parent?.exiting;
  const [shown, setShown] = useState({
    children: present ? children : null,
    present,
    epoch: 0,
    opening: 0,
  });
  if (shown.present !== present || (present && shown.children !== children)) {
    setShown({
      children: present ? children : shown.children,
      present,
      epoch: shown.epoch + (shown.present !== present ? 1 : 0),
      opening: shown.opening + (present && !shown.present ? 1 : 0),
    });
  }
  const epoch = shown.epoch;
  const complete = useCallback(() => {
    setShown((current) =>
      !current.present && current.epoch === epoch
        ? { ...current, children: null }
        : current,
    );
    if (parent?.exiting) parent.complete();
  }, [epoch, parent]);
  const context = useMemo(
    () => ({ exiting: !present, complete }),
    [present, complete],
  );
  if (reduced || disabled) return children;
  return (
    // A new opening must not inherit field state or record IDs from the editor
    // retained for the previous exit. Keep this key stable throughout closing.
    <SheetPresenceContext.Provider key={shown.opening} value={context}>
      {present ? children : shown.children}
    </SheetPresenceContext.Provider>
  );
}
