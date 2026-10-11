import { Card, Label, Muted } from "../ui";
import { useT } from "../../lib/i18n";
import type { TerminalPanelProps } from "./types";
/** Keep the payment option discoverable without pretending browsers can collect taps. */
export function TerminalPanel(_props: TerminalPanelProps) {
  const t = useT();
  return <Card><Label>{t("Tap to Pay")}</Label><Muted>{t("Open this booking in the Dation mobile app to use Tap to Pay. Card collection is not available in the browser.")}</Muted></Card>;
}
