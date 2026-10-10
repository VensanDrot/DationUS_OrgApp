import { Download } from "lucide-react-native";
import { useTheme } from "../design/theme";
import { useRef, useState } from "react";
import { Platform } from "react-native";
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { randomUUID } from "expo-crypto";
import { Button, Label } from "./ui";
import { useT } from "../lib/i18n";
import { useOrganization } from "../lib/organizations";
import { errorText, useSession } from "../lib/session";
export function CsvExport({
  name,
  load,
  disabled = false,
  primary = false,
}: {
  name: string;
  load: () => Promise<string>;
  disabled?: boolean;
  primary?: boolean;
}) {
  const { colors } = useTheme();
  const t = useT(),
    orgId = useOrganization((s) => s.organization?.id),
    userId = useSession((s) => s.user?.id),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    flight = useRef(false);
  return (
    <>
      <Button
        variant={primary ? "primary" : "outline"}
        leading={<Download size={16} color={primary ? "#fff" : colors.text} />}
        label={t("Export CSV")}
        loading={busy}
        disabled={disabled}
        onPress={() => {
          if (flight.current) return;
          flight.current = true;
          setBusy(true);
          setError("");
          void (async () => {
            let file: File | undefined;
            try {
              const csv = await load();
              if (
                useOrganization.getState().organization?.id !== orgId ||
                useSession.getState().user?.id !== userId
              )
                return;
              const filename = `${name.replace(/[^a-zA-Z0-9_-]/g, "-")}-${new Date().toISOString().slice(0, 10)}.csv`;
              if (Platform.OS === "web") {
                const url = URL.createObjectURL(
                  new Blob([csv.startsWith("\uFEFF") ? csv : `\uFEFF${csv}`], {
                    type: "text/csv;charset=utf-8",
                  }),
                );
                const link = document.createElement("a");
                link.href = url;
                link.download = filename;
                link.click();
                setTimeout(() => URL.revokeObjectURL(url), 1000);
              } else {
                if (!(await Sharing.isAvailableAsync()))
                  throw new Error(
                    t("File sharing is unavailable on this device."),
                  );
                file = new File(Paths.cache, `${randomUUID()}-${filename}`);
                file.create();
                file.write(csv.startsWith("\uFEFF") ? csv : `\uFEFF${csv}`);
                await Sharing.shareAsync(file.uri, {
                  mimeType: "text/csv",
                  UTI: "public.comma-separated-values-text",
                  dialogTitle: t("Export CSV"),
                });
              }
            } catch (e) {
              setError(errorText(e, t("Unable to export. Try again.")));
            } finally {
              try {
                if (file?.exists) file.delete();
              } catch {}
              flight.current = false;
              setBusy(false);
            }
          })();
        }}
      />
      {error ? <Label accessibilityRole="alert">{error}</Label> : null}
    </>
  );
}
