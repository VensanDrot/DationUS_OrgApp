import { router, type Href } from "expo-router";
import { BackButton } from "./ListControls";
import { requestLeave } from "../lib/unsavedChanges";
import { useT } from "../lib/i18n";

/** Detail/form navigation belongs in page content, never in the global header. */
export function PageBackLink({ href, label }: { href: Href; label: string }) {
  const t = useT();
  return (
    <BackButton
      label={t(label)}
      onPress={() =>
        requestLeave(() => {
          if (router.canGoBack()) router.back();
          else router.replace(href);
        })
      }
    />
  );
}
