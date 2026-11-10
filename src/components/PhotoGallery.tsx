import { isAxiosError } from "axios";
import { ErrorState } from "./PageElements";
import { SheetPresence } from "./SheetPresence";
import { ArrowUp, ArrowDown, Trash2 } from "lucide-react-native";
import { fonts, useTheme } from "../design/theme";
import { useLayoutEffect, useRef, useState } from "react";
import { Image, View } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { api, errorText, useSession } from "../lib/session";
import { useOrganization } from "../lib/organizations";
import { galleryChange, type Gallery } from "../lib/photos";
import { galleryReorder } from "../lib/galleryReorder";
import { ReorderablePhotos } from "./ReorderablePhotos";
import { EntityImage } from "./EntityImage";
import { Button, Card, Label, Muted } from "./ui";
import { Sheet } from "./Sheet";
import { LoadingState } from "./LoadingState";
import { useT } from "../lib/i18n";
import { useUnsavedChanges } from "../hooks/useUnsavedChanges";
export function PhotoGallery({
  entity,
  id,
  authorize,
  refreshEntity,
  readOnly = false,
  loadError,
}: {
  entity: "SERVICE" | "BRANCH";
  readOnly?: boolean;
  loadError?: string;
  id: string;
  authorize: () => Promise<void>;
  refreshEntity: () => Promise<void>;
}) {
  const { colors } = useTheme();
  const t = useT(),
    org = useOrganization((s) => s.organization)!,
    actor = useSession((s) => s.user)!,
    flight = useRef(false);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false),
    [uploadBusy, setUploadBusy] = useState(false),
    [needsRefresh, setNeedsRefresh] = useState(false),
    [error, setError] = useState(""),
    [remove, setRemove] = useState<string | null>(null);
  const url = `/upload/gallery/${entity}/${encodeURIComponent(id)}`;
  const query = useQuery({
    queryKey: ["org", org.id, actor.id, "gallery", entity, id],
    queryFn: async ({ signal }) =>
      (await api.get<Gallery>(url, { signal })).data,
    refetchOnWindowFocus: false,
  });
  const currentReadError = useRef(Boolean(loadError || query.error));
  useLayoutEffect(() => { currentReadError.current = Boolean(loadError || query.error); }, [loadError, query.error]);
  useUnsavedChanges(
    needsRefresh ? "gallery-refresh" : null,
    busy || uploadBusy || dragging,
  );
  async function refresh() {
    if (!readOnly) await authorize();
    await query.refetch({ throwOnError: true });
    await refreshEntity();
    setNeedsRefresh(false);
  }
  function retryRefresh() {
    if (flight.current) return;
    flight.current = true;
    setBusy(true);
    void refresh()
      .then(() => setError(""))
      .catch((e) => setError(errorText(e, t("Unable to load. Try again."))))
      .finally(() => { flight.current = false; setBusy(false); });
  }
  async function change(
    key: string,
    action: "remove" | "cover" | "earlier" | "later",
  ) {
    if (readOnly || flight.current || uploadBusy || needsRefresh || loadError || query.error || !query.data)
      return;
    if (!query.data.keys.includes(key)) {
      setNeedsRefresh(true);
      setError(t("Photos changed. Refresh and try again."));
      return;
    }
    await save(galleryChange(query.data, key, action));
  }
  async function save(body: { keys: string[]; expected: string[] } | null) {
    if (
      !body ||
      readOnly ||
      flight.current ||
      uploadBusy ||
      needsRefresh ||
      query.isFetching ||
      query.error ||
      loadError
    )
      return;
    flight.current = true;
    setBusy(true);
    setError("");
    setRemove(null);
    try {
      await authorize();
      if (currentReadError.current) return;
      await api.post(url, body);
      await refresh();
    } catch (e) {
      setNeedsRefresh(true);
      setError(errorText(e, t("Unable to save. Try again.")));
    } finally {
      flight.current = false;
      setBusy(false);
    }
  }
  const disabled =
    readOnly || busy || uploadBusy || needsRefresh || query.isFetching || Boolean(query.error) || Boolean(loadError);
  const denied = isAxiosError(query.error) && [401, 403].includes(query.error.response?.status ?? 0);
  if (denied) {
    if (remove) setRemove(null);
    return <Card><ErrorState message={errorText(query.error, t("Access denied"))} onRetry={retryRefresh} /></Card>;
  }
  return (
    <>
      <Card>
        <Label style={{ fontFamily: fonts.semibold }}>
          {t("Photo gallery")}
        </Label>
        <Muted>
          {t("The first photo is the cover. Changes save immediately.")}
        </Muted>
        <Muted style={{ fontSize: 12 }}>
          {t("JPEG, PNG, WebP or GIF. Maximum 5 MB.")}
          {query.data
            ? ` · ${query.data.keys.length} / ${query.data.limit}`
            : ""}
        </Muted>
        {query.isPending ? <LoadingState /> : null}
        {error || query.error ? (
          <Label accessibilityRole="alert">
            {loadError || error || errorText(query.error, t("Unable to load. Try again."))}
          </Label>
        ) : null}
        {needsRefresh ? (
          <Muted>
            {t("Refresh to verify the photos before making another change.")}
          </Muted>
        ) : null}
        {needsRefresh || query.error ? (
          <Button
            variant="outline"
            label={t("Refresh photos")}
            disabled={busy || uploadBusy}
            onPress={retryRefresh}
          />
        ) : null}
        {query.data?.keys.length === 0 ? (
          <Muted>{t("No photos yet")}</Muted>
        ) : null}
        {query.data ? (
          <ReorderablePhotos
            key={`${org.id}:${actor.id}:${entity}:${id}`}
            keys={query.data.keys}
            disabled={disabled}
            readOnly={readOnly}
            onDragging={setDragging}
            onReorder={async (keys, expected) => {
              await save(galleryReorder(expected, keys));
            }}
          >
            {(key, index, grip) => (
              <View
                key={key}
                style={{
                  gap: 10,
                  borderWidth: 1,
                  borderColor: colors.border,
                  backgroundColor: colors.surface,
                  borderRadius: 8,
                  padding: 12,
                }}
              >
                <View
                  style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
                >
                  {grip}
                  <Image
                    source={{ uri: query.data!.urls[query.data!.keys.indexOf(key)] }}
                    accessibilityLabel={t("Photo") + " " + (index + 1)}
                    style={{ width: 64, height: 64, borderRadius: 8 }}
                  />
                  <View style={{ flex: 1 }}>
                    <Label>
                      {t("Photo")} {index + 1}
                    </Label>
                    {index === 0 ? (
                      <Muted style={{ color: colors.brand }}>
                        {t("Cover photo")}
                      </Muted>
                    ) : null}
                  </View>
                </View>
                {!readOnly ? (
                  <View
                    style={{
                      flexDirection: "row",
                      justifyContent: "flex-end",
                      gap: 4,
                      flexWrap: "wrap",
                    }}
                  >
                    {index > 0 ? (
                      <Button
                        variant="ghost"
                        label={t("Make cover")}
                        size="sm"
                        disabled={disabled || dragging}
                        onPress={() => void change(key, "cover")}
                      />
                    ) : null}
                    <Button
                      variant="ghost"
                      label=""
                      size="sm"
                      accessibilityLabel={`${t("Move earlier")} — ${t("Photo")} ${index + 1}`}
                      leading={
                        <ArrowUp size={18} color={colors["text-muted"]} />
                      }
                      disabled={disabled || dragging || index === 0}
                      onPress={() => void change(key, "earlier")}
                    />
                    <Button
                      variant="ghost"
                      label=""
                      size="sm"
                      accessibilityLabel={`${t("Move later")} — ${t("Photo")} ${index + 1}`}
                      leading={
                        <ArrowDown size={18} color={colors["text-muted"]} />
                      }
                      disabled={
                        disabled ||
                        dragging ||
                        index === query.data!.keys.length - 1
                      }
                      onPress={() => void change(key, "later")}
                    />
                    <Button
                      variant="ghost"
                      label=""
                      size="sm"
                      accessibilityLabel={`${t("Remove")} — ${t("Photo")} ${index + 1}`}
                      leading={
                        <Trash2 size={18} color={colors["text-muted"]} />
                      }
                      disabled={disabled || dragging}
                      onPress={() => setRemove(key)}
                    />
                  </View>
                ) : null}
              </View>
            )}
          </ReorderablePhotos>
        ) : null}
        {query.data && !readOnly && query.data.keys.length > 1 ? (
          <Muted style={{ fontSize: 12 }}>
            {t(
              "Drag up or down to move this photo. You can also use the arrow buttons.",
            )}
          </Muted>
        ) : null}
        {query.data && !readOnly ? (
          <EntityImage
            target={{ entity_type: entity, entity_id: id, purpose: "gallery" }}
            galleryStyle
            title="Add photo"
            canRemove={false}
            disabled={busy || needsRefresh || dragging || Boolean(query.error) || Boolean(loadError)}
            chooseDisabled={
              query.isFetching || query.data.keys.length >= query.data.limit
            }
            onBusyChange={setUploadBusy}
            authorize={authorize}
            refresh={refresh}
          />
        ) : null}
        {query.data && query.data.keys.length >= query.data.limit ? (
          <Muted>{t("Photo limit reached")}</Muted>
        ) : null}
      </Card>
      <SheetPresence>{remove && !readOnly ? (
        <Sheet
          title={t("Remove image")}
          busy={busy}
          onClose={() => setRemove(null)}
        >
          <Muted>{t("Remove this photo from the gallery?")}</Muted>
          {loadError || query.error || needsRefresh ? (
            <>
              <Label accessibilityRole="alert">
                {loadError || error || errorText(query.error, t("Unable to load. Try again."))}
              </Label>
              <Button label={t("Refresh photos")} variant="outline" disabled={busy || uploadBusy} onPress={retryRefresh} />
            </>
          ) : null}
          <Button
            variant="danger"
            label={t("Remove")}
            disabled={disabled || dragging}
            onPress={() => void change(remove, "remove")}
          />
          <Button
            variant="outline"
            label={t("Cancel")}
            onPress={() => setRemove(null)}
          />
        </Sheet>
      ) : null}</SheetPresence>
    </>
  );
}
