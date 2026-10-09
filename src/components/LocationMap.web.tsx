import { createElement } from "react";
import { useT } from "../lib/i18n";
export function LocationMap({ address }: { address: string }) {
  const t = useT();
  return createElement("iframe", {
    title: `${t("Location preview")}: ${address}`,
    src: `https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`,
    loading: "lazy",
    referrerPolicy: "no-referrer-when-downgrade",
    style: { width: "100%", height: 224, border: 0 },
  });
}
