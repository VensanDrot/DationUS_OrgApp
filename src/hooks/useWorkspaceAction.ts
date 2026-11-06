import { LocalValidationError } from "../lib/validationError";
import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { api, errorText, useSession } from "../lib/session";
import { permits, useOrganization } from "../lib/organizations";
import { useUnsavedChanges } from "./useUnsavedChanges";
/** Single-flight workspace writes; ambiguous results require a fresh read before another mutation. */
export function useWorkspaceAction(permissions: string[], wide = false) {
  const org = useOrganization((s) => s.organization)!,
    user = useSession((s) => s.user)!,
    cache = useQueryClient();
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [uncertain, setUncertain] = useState(false);
  const flight = useRef(false);
  useUnsavedChanges(null, busy);
  const allowed = () => {
    const state = useOrganization.getState();
    return (
      useSession.getState().user?.id === user.id &&
      state.mode === "management" &&
      state.organization?.id === org.id &&
      permits(state.organization, permissions, wide)
    );
  };
  async function run<T>(write: () => Promise<T>): Promise<T | undefined> {
    if (flight.current || uncertain || !allowed()) return undefined;
    flight.current = true;
    setBusy(true);
    setError("");
    try {
      const result = await write();
      if (allowed())
        void cache.invalidateQueries({ queryKey: ["org", org.id] });
      return allowed() ? result : undefined;
    } catch (e) {
      if (allowed()) {
        setError(errorText(e, "Unable to save. Try again."));
        const status = (e as { response?: { status: number } }).response
          ?.status;
        if (
          !(e instanceof LocalValidationError) &&
          (!status || status === 408 || status >= 500)
        )
          setUncertain(true);
      }
      return undefined;
    } finally {
      flight.current = false;
      setBusy(false);
    }
  }
  async function refresh() {
    if (flight.current) return;
    flight.current = true;
    setBusy(true);
    try {
      await cache.refetchQueries(
        { queryKey: ["org", org.id], type: "active" },
        { throwOnError: true },
      );
      // A refresh cannot prove that a non-idempotent write did not commit.
      // Keep this form blocked; inspect the refreshed record before reopening it.
      setError("");
    } catch (e) {
      setError(errorText(e, "Unable to load. Try again."));
    } finally {
      flight.current = false;
      setBusy(false);
    }
  }
  const clearError = () => {
    if (!flight.current && !uncertain) setError("");
  };
  return {
    clearError,
    run,
    refresh,
    busy,
    error,
    uncertain,
    allowed: permits(org, permissions, wide),
    api,
    org,
    user,
  };
}
