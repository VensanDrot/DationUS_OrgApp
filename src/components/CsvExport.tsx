import { Download } from "lucide-react-native";
import { useTheme } from "../design/theme";
import { useCallback, useEffect, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";
import { Platform } from "react-native";
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { randomUUID } from "expo-crypto";
import { Button, Label } from "./ui";
import { useT } from "../lib/i18n";
import { useOrganization } from "../lib/organizations";
import { errorText, useSession } from "../lib/session";
// A changed role or branch scope also invalidates data loaded for export.
function exportScope(
  state: Pick<ReturnType<typeof useOrganization.getState>, "organization" | "mode">,
) {
  const org = state.organization;
  return JSON.stringify([
    state.mode,
    org?.id,
    org?.role.name,
    org?.effective_permissions,
    org?.branch_scope,
  ]);
}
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
    organization = useOrganization((s) => s.organization),
    mode = useOrganization((s) => s.mode),
    userId = useSession((s) => s.user?.id),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    flight = useRef(false),
    mounted = useRef(false),
    focus = useRef({ active: false, version: 0 });
  const scope = exportScope({ organization, mode });
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  useFocusEffect(
    useCallback(() => {
      focus.current.active = true;
      return () => {
        focus.current.active = false;
        focus.current.version += 1;
      };
    }, []),
  );
  const allowed = () =>
    mounted.current &&
    focus.current.active &&
    Boolean(userId) &&
    Boolean(organization) &&
    mode === "management" &&
    useSession.getState().user?.id === userId &&
    exportScope(useOrganization.getState()) === scope;
  return (
    <>
      <Button
        variant={primary ? "primary" : "outline"}
        leading={<Download size={16} color={primary ? "#fff" : colors.text} />}
        label={t("Export CSV")}
        loading={busy}
        disabled={disabled}
        onPress={() => {
          if (flight.current || disabled || !allowed()) return;
          const version = focus.current.version;
          const current = () => allowed() && focus.current.version === version;
          flight.current = true;
          setBusy(true);
          setError("");
          void (async () => {
            let file: File | undefined;
            try {
              const csv = await load();
              if (!current()) return;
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
                const available = await Sharing.isAvailableAsync();
                // Native availability is asynchronous: sign-out/navigation may
                // have invalidated the export after its data was loaded.
                if (!current()) return;
                if (!available)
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
              if (current())
                setError(errorText(e, t("Unable to export. Try again.")));
            } finally {
              try {
                if (file?.exists) file.delete();
              } catch {}
              flight.current = false;
              if (mounted.current) setBusy(false);
            }
          })();
        }}
      />
      {error ? <Label accessibilityRole="alert">{error}</Label> : null}
    </>
  );
}
