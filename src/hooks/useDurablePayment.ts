import { useEffect, useRef, useState } from "react";
import * as SecureStore from "expo-secure-store";
import { randomUUID } from "expo-crypto";
import { api, errorText, useSession } from "../lib/session";
import { permits, useOrganization } from "../lib/organizations";
import { useQueryClient } from "@tanstack/react-query";
import { useUnsavedChanges } from "./useUnsavedChanges";
export type StoredPayment = { url: string; body: Record<string, unknown> };
/** Persist the exact request before sending; a recovered request always reuses its original key. */
export function useDurablePayment(
  resource: string,
  keyField: "idempotency_key" | "operation_key",
) {
  const org = useOrganization((s) => s.organization)!,
    user = useSession((s) => s.user)!,
    cache = useQueryClient();
  const storageKey = `dation.payment.v1.${user.id}.${org.id}.${resource}`;
  const [pending, setPending] = useState<StoredPayment | null>(null),
    [ready, setReady] = useState(false),
    [restoredKey, setRestoredKey] = useState<string | null>(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [restoreAttempt, setRestoreAttempt] = useState(0);
  const flight = useRef(false);
  useUnsavedChanges(null, busy);
  const current = () =>
    useSession.getState().user?.id === user.id &&
    useOrganization.getState().mode === "management" &&
    useOrganization.getState().organization?.id === org.id &&
    permits(useOrganization.getState().organization!, ["MANAGE_BILLING"]);
  useEffect(() => {
    let live = true;
    void SecureStore.getItemAsync(storageKey)
      .then((raw) => {
        const value = raw ? (JSON.parse(raw) as StoredPayment) : null;
        if (
          value &&
          (!value.url.startsWith(`/orgs/${org.id}/`) ||
            typeof value.body?.[keyField] !== "string")
        )
          throw Error("Invalid payment recovery data");
        if (live) {
          setPending(value);
          setRestoredKey(storageKey);
          setError("");
          setReady(true);
        }
      })
      .catch(() => {
        if (live) setError("Unable to restore payment. Try again.");
      });
    return () => {
      live = false;
    };
  }, [storageKey, org.id, keyField, restoreAttempt]);
  async function submit(url: string, body: Record<string, unknown>) {
    if (!ready || restoredKey !== storageKey || flight.current || !current())
      return undefined;
    flight.current = true;
    setBusy(true);
    setError("");
    const operation = pending ?? {
      url,
      body: { ...body, [keyField]: randomUUID() },
    };
    try {
      await SecureStore.setItemAsync(storageKey, JSON.stringify(operation), {
        keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
      });
      if (!current()) return undefined;
      setPending(operation);
      const result = await api.post(operation.url, operation.body);
      await SecureStore.deleteItemAsync(storageKey);
      if (!current()) return undefined;
      setPending(null);
      void cache.invalidateQueries({ queryKey: ["org", org.id] });
      return result.data as Record<string, unknown>;
    } catch (e) {
      const response = (
        e as { response?: { status: number; data?: { code?: string } } }
      ).response;
      const status = response?.status;
      const code = response?.data?.code;
      const rejected = status && [400, 403, 404, 422].includes(status);
      const noCharge =
        status === 409 &&
        keyField === "idempotency_key" &&
        /^\/orgs\/[^/]+\/bookings\/[^/]+\/charge-saved-card$/.test(
          operation.url,
        ) &&
        [
          "CHARGE_TOTAL_CHANGED",
          "CARD_NOT_AVAILABLE",
          "NO_CARD_ON_FILE",
          "NOTHING_OWED",
          "ACTIVE_PAYMENT_REQUEST",
          "GUEST_IDENTITY_UNVERIFIED",
        ].includes(code ?? "");
      const enrollmentRejected =
        status === 409 &&
        keyField === "operation_key" &&
        /^\/orgs\/[^/]+\/class-enrollments\/[^/]+\/(payments|refunds)$/.test(
          operation.url,
        ) &&
        [
          "ENROLLMENT_ONLINE_COLLECTION_ACTIVE",
          "COURSE_RESERVATIONS_REQUIRED",
          "COURSE_ADJUSTMENT_REVIEW_REQUIRED",
          "REFUND_IN_PROGRESS",
          "PACK_PAYMENT_DUE",
          "COURSE_REFUND_SESSION_REQUIRED",
          "ENROLLMENT_REFUND_ACTIVE_RESERVATIONS",
        ].includes(code ?? "");
      // These enrollment validations run only after the operation-key replay lookup.
      // A matching rejection proves this exact request did not create a ledger row.
      const enrollmentValidationRejected =
        status === 422 && keyField === "operation_key" && (
          (/^\/orgs\/[^/]+\/class-enrollments\/[^/]+\/payments$/.test(operation.url) &&
            ["PACK_FULL_PAYMENT_REQUIRED", "ENROLLMENT_OVERPAYMENT"].includes(code ?? "")) ||
          (/^\/orgs\/[^/]+\/class-enrollments\/[^/]+\/refunds$/.test(operation.url) &&
            ["ENROLLMENT_OVER_REFUND", "PACK_REFUND_AMOUNT_MISMATCH", "INVALID_COURSE_SESSION_REFUND", "INVALID_VISIT_REFUND"].includes(code ?? ""))
        );
      const declined = status === 402 && code === "CARD_DECLINED";
      // These saved-card refusals follow both payment and reservation replay.
      // Guest identity is checked before replay, so it cannot resolve a recovered charge.
      const chargeRejected = noCharge && code !== "GUEST_IDENTITY_UNVERIFIED";
      // Enrollment errors above also follow operation-key replay.
      // Unknown/ambiguous responses still keep their exact key and payload.
      if (
        declined ||
        enrollmentRejected ||
        enrollmentValidationRejected ||
        chargeRejected ||
        (!pending && (rejected || noCharge))
      ) {
        try {
          await SecureStore.deleteItemAsync(storageKey);
          if (current()) setPending(null);
        } catch {
          /* preserve recovery */
        }
      }
      if (current())
        setError(
          errorText(
            e,
            "Payment could not be confirmed. Retry the same payment.",
          ),
        );
      return undefined;
    } finally {
      flight.current = false;
      setBusy(false);
    }
  }
  return {
    restore: () => {
      if (!flight.current) {
        setReady(false);
        setError("");
        setRestoreAttempt((v) => v + 1);
      }
    },
    submit,
    pending: restoredKey === storageKey ? pending : null,
    ready: ready && restoredKey === storageKey,
    busy,
    error,
    retry: () =>
      pending ? submit(pending.url, pending.body) : Promise.resolve(undefined),
  };
}
