import { useEffect, useRef } from "react";
import { requestLeave } from "../lib/unsavedChanges";

/** Apply changed deep-link tabs without replacing a user's unsaved form. */
export function useRouteTab<T extends string>(
  routeTab: string | undefined,
  allowed: readonly T[],
  tab: T,
  setTab: (tab: T) => void,
) {
  const previous = useRef(routeTab);
  useEffect(() => {
    if (previous.current === routeTab) return;
    previous.current = routeTab;
    if (routeTab && allowed.includes(routeTab as T) && routeTab !== tab) {
      requestLeave(() => setTab(routeTab as T));
    }
  }, [routeTab, allowed, tab, setTab]);
}
