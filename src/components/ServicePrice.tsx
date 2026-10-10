import { SheetPresence } from "./SheetPresence";
import { showSuccess } from "../lib/toast";
import { View } from "react-native";
import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Button, Card, Label, Muted } from "./ui";
import { Field } from "./Field";
import { Sheet } from "./Sheet";
import { useUnsavedChanges } from "../hooks/useUnsavedChanges";
import { requestLeave } from "../lib/unsavedChanges";
import { useOrganization, permits } from "../lib/organizations";
import { api, errorText, useSession } from "../lib/session";
import { parseUsd } from "../lib/money";
import { customerWriteUncertain } from "../lib/customerForm";
import { useT } from "../lib/i18n";
import { usePreferences } from "../lib/preferences";
import type { ServiceDetail } from "../types/service.types";
export function ServicePrice({
  service,
  reload,
  inline = false,
}: {
  service: ServiceDetail;
  inline?: boolean;
  reload: () => Promise<unknown>;
}) {
  const org = useOrganization((s) => s.organization)!,
    actor = useSession((s) => s.user?.id),
    t = useT(),
    locale = usePreferences((s) => s.locale),
    cache = useQueryClient();
  const [open, setOpen] = useState(false),
    [price, setPrice] = useState(""),
    [reason, setReason] = useState(""),
    [busy, setBusy] = useState(false),
    [uncertain, setUncertain] = useState(false),
    [error, setError] = useState(""),
    [saved, setSaved] = useState(false);
  const dirty = open && !uncertain && (
    price !== (service.base_price_cents / 100).toFixed(2) || reason !== ""
  );
  const draftId = useUnsavedChanges(
    dirty ? JSON.stringify({ price, reason }) : null,
    busy,
  );
  const flight = useRef(false);
  const allowed = () => {
    const state = useOrganization.getState();
    return (
      !!actor &&
      useSession.getState().user?.id === actor &&
      state.mode === "management" &&
      state.organization?.id === org.id &&
      permits(state.organization, ["UPDATE_SERVICE"], true)
    );
  };
  const cents = parseUsd(price);
  const validPrice =
    cents != null &&
    cents <= 2147483647 &&
    (service.price_display_mode !== "RANGE" ||
      (service.price_upper_cents != null && cents < service.price_upper_cents));
  async function save() {
    if (
      flight.current || busy || uncertain || !validPrice ||
      cents === service.base_price_cents || reason.trim().length < 3
    ) return;
    if (!allowed()) {
      setError(t("Access denied"));
      return;
    }
    flight.current = true;
    setBusy(true);
    setError("");
    let written = false;
    try {
      await api.post(`/orgs/${org.id}/services/${service.id}/prices`, {
        price_cents: cents,
        currency: service.base_currency,
        reason: reason.trim(),
      });
      written = true;
      if (!allowed()) return;
      setSaved(true);
      showSuccess("Changes saved", org.id);
      setOpen(false);
      await cache.invalidateQueries({ queryKey: ["org", org.id] });
    } catch (e) {
      if (!allowed()) return;
      if (
        !written &&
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
  const Container = inline ? View : Card;
  return (
    <Container style={inline ? { gap: 12 } : undefined}>
      <Label>{t("Base price")}</Label>
      <Label>
        {new Intl.NumberFormat(locale, {
          style: "currency",
          currency: service.base_currency,
        }).format(service.base_price_cents / 100)}
      </Label>
      <Muted>{t("Existing bookings keep their original price.")}</Muted>
      {saved ? (
        <Label accessibilityLiveRegion="polite">{t("Changes saved")}</Label>
      ) : null}
      {permits(org, ["UPDATE_SERVICE"], true) ? (
        <Button
          variant="outline"
          label={t("Change price")}
          onPress={() => {
            setPrice((service.base_price_cents / 100).toFixed(2));
            setReason("");
            setError("");
            setSaved(false);
            setOpen(true);
          }}
        />
      ) : null}
      <SheetPresence>{open ? (
        <Sheet
          title={t("Change price")}
          busy={busy}
          onClose={() => setOpen(false)}
          beforeClose={
            dirty
              ? (dismiss) => requestLeave(() => dismiss(), [draftId])
              : undefined
          }
        >
          {uncertain ? (
            <>
              <Label accessibilityRole="alert">
                {t(
                  "The save could not be confirmed. Check the current price before making another change.",
                )}
              </Label>
              <Button
                label={t("Refresh")}
                loading={busy}
                onPress={async () => {
                  setBusy(true);
                  try {
                    await reload();
                    setOpen(false);
                    setUncertain(false);
                  } catch (e) {
                    setError(errorText(e, t("Unable to load. Try again.")));
                  } finally {
                    setBusy(false);
                  }
                }}
              />
            </>
          ) : (
            <>
              <Field
                label={t("Base price") + ` (${service.base_currency})`}
                value={price}
                onChangeText={setPrice}
                keyboardType="decimal-pad"
                editable={!busy}
              />
              {service.price_display_mode === "RANGE" ? (
                <Muted>
                  {t(
                    "The base price must stay below the upper price. Update the price range in service details first if needed.",
                  )}
                </Muted>
              ) : null}
              <Field
                label={t("Reason")}
                value={reason}
                onChangeText={setReason}
                maxLength={500}
                editable={!busy}
              />
              <Button
                label={t("Save changes")}
                loading={busy}
                disabled={
                  !validPrice ||
                  cents === service.base_price_cents ||
                  reason.trim().length < 3
                }
                onPress={() => void save()}
              />
            </>
          )}
          {error ? <Label accessibilityRole="alert">{error}</Label> : null}
        </Sheet>
      ) : null}</SheetPresence>
    </Container>
  );
}
