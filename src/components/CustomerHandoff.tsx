import { useRef, useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { AuthLayout } from "./AuthLayout";
import { Title, Muted, Label, Button } from "./ui";
import { useT } from "../lib/i18n";
import { errorText, useSession } from "../lib/session";
import { openOrgWebsite } from "../lib/links";
import { customerFlowPath, type CustomerFlow } from "../lib/customerHandoff";
export function CustomerHandoff({ kind }: { kind: CustomerFlow }) {
  const { token } = useLocalSearchParams<{
      token: string;
    }>(),
    t = useT();
  const user = useSession((s) => s.user);
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const flight = useRef(false);
  let path = "";
  try {
    path = customerFlowPath(kind, token);
  } catch {
    /* An invalid link never opens a browser. */
  }
  const title =
    kind === "pay"
      ? "Secure payment"
      : kind === "save-card"
        ? "Secure card setup"
        : "Customer connection invitation";
  const action =
    kind === "pay"
      ? "Continue to payment"
      : kind === "save-card"
        ? "Continue to card setup"
        : "Continue to customer storefront";
  return (
    <AuthLayout variant="verification">
      <Title>{t(title)}</Title>
      <Muted>
        {t(
          path
            ? "This customer flow continues on the secure website, just as it does on the Org platform."
            : "This link is unavailable. Contact the business for a new link.",
        )}
      </Muted>
      {error ? <Label accessibilityRole="alert">{error}</Label> : null}
      {path ? (
        <Button
          label={t(action)}
          loading={busy}
          onPress={async () => {
            if (flight.current) return;
            flight.current = true;
            setBusy(true);
            setError("");
            try {
              await openOrgWebsite(path);
            } catch (e) {
              setError(
                errorText(e, t("Unable to open the website. Try again.")),
              );
            } finally {
              flight.current = false;
              setBusy(false);
            }
          }}
        />
      ) : null}
      <Button
        variant="ghost"
        label={t(user ? "Back to workspace" : "Back to sign in")}
        disabled={busy}
        onPress={() => router.replace(user ? "/organizations" : "/login")}
      />
    </AuthLayout>
  );
}
