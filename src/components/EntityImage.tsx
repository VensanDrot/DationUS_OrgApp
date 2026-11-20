import { SheetPresence } from "./SheetPresence";
import { useRef, useState } from "react";
import { Image, View } from "react-native";
import { create } from "axios";
import { ImagePlus, Upload, Trash2 } from "lucide-react-native";
import { Button, Card, Label, Muted } from "./ui";
import { Sheet } from "./Sheet";
import { api, errorText, useSession } from "../lib/session";
import { permits, useOrganization } from "../lib/organizations";
import {
  imageUpload,
  type ImageTarget,
  type UploadTicket,
} from "../lib/imageUpload";
import { pickImage, type SelectedImage } from "../lib/pickImage";
import { useUnsavedChanges } from "../hooks/useUnsavedChanges";
import { useT } from "../lib/i18n";
import { useTheme } from "../design/theme";
// A separate client: signed storage URLs must never receive API authorization or cookies.
const storage = create({ timeout: 30000, withCredentials: false });
export function EntityImage({
  target,
  imageUrl,
  refresh,
  disabled = false,
  onBusyChange,
  authorize,
  validateRead,
  removeImage,
  canRemove = true,
  chooseDisabled = false,
  title,
  accountStyle = false,
  galleryStyle = false,
  setupStyle = false,
  organizationStyle = false,
}: {
  authorize?: () => Promise<void>;
  validateRead?: () => void;
  removeImage?: () => Promise<void>;
  canRemove?: boolean;
  chooseDisabled?: boolean;
  title?: string;
  accountStyle?: boolean;
  galleryStyle?: boolean;
  setupStyle?: boolean;
  organizationStyle?: boolean;
  disabled?: boolean;
  onBusyChange?: (busy: boolean) => void;
  target: ImageTarget;
  imageUrl?: string | null;
  refresh: () => Promise<void>;
}) {
  const t = useT(),
    { colors } = useTheme(),
    actor = useSession((s) => s.user?.id);
  const [selected, setSelected] = useState<SelectedImage | null>(null),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState(""),
    [remove, setRemove] = useState(false),
    [refreshOnly, setRefreshOnly] = useState(false),
    [confirmationPending, setConfirmationPending] = useState(false);
  const writeConfirmed = useRef(false);
  const flight = useRef(false),
    operation = useRef<ReturnType<typeof imageUpload> | null>(null);
  useUnsavedChanges(
    selected ? selected.uri : refreshOnly ? "image-refresh" : null,
    busy,
  );
  const assertAccess = async () => {
    validateRead?.();
    if (!actor || useSession.getState().user?.id !== actor)
      throw new Error(t("Access denied"));
    if (target.entity_type === "USER") {
      if (target.entity_id !== actor) throw new Error(t("Access denied"));
    } else if (target.entity_type === "ORG") {
      const state = useOrganization.getState();
      if (
        state.mode !== "management" ||
        state.organization?.id !== target.entity_id ||
        !permits(state.organization, ["MANAGE_ORG_SETTINGS"], true)
      )
        throw new Error(t("Access denied"));
    } else {
      if (!authorize) throw new Error(t("Access denied"));
      await authorize();
      if (useSession.getState().user?.id !== actor)
        throw new Error(t("Access denied"));
    }
  };
  async function run(action: () => Promise<void>) {
    if (flight.current || disabled) return;
    flight.current = true;
    setBusy(true);
    onBusyChange?.(true);
    setMessage("");
    try {
      await assertAccess();
      await action();
    } catch (e) {
      const status = (e as { response?: { status?: number } }).response?.status;
      if (
        operation.current?.confirmationPending &&
        (status === 400 || status === 422)
      )
        operation.current = null;
      // This explicit rejection occurs before the file is attached. A lost response
      // remains retryable; a known full gallery needs a fresh read instead.
      if (
        operation.current?.confirmationPending &&
        status === 409 &&
        (e as { response?: { data?: { error?: string } } }).response?.data
          ?.error === "Photo limit reached"
      ) {
        operation.current = null;
        setRefreshOnly(true);
      }
      const localErrors = [
        "Animated GIFs are not supported. Choose a still image.",
        "Only JPEG, PNG, WebP and GIF images are allowed",
        "Choose an image between 1 byte and 5 MB.",
        "Unable to read this image. Choose another file.",
        "Invalid upload response.",
        "This photo is too large to process. Choose a smaller image.",
        "Unable to convert this photo. Choose a JPEG or PNG image.",
        "Access denied",
      ];
      setMessage(
        errorText(
          e,
          e instanceof Error && localErrors.includes(e.message)
            ? t(e.message)
            : t("Unable to save. Try again."),
        ),
      );
    } finally {
      setConfirmationPending(operation.current?.confirmationPending ?? false);
      flight.current = false;
      setBusy(false);
      onBusyChange?.(false);
    }
  }
  async function reconcile() {
    await assertAccess();
    await refresh();
    await assertAccess();
    setRefreshOnly(false);
    setSelected(null);
    operation.current = null;
    setRemove(false);
    setMessage(
      t(writeConfirmed.current ? "Changes saved." : "Image refreshed."),
    );
    writeConfirmed.current = false;
  }
  return (
    <Card
      style={
        accountStyle && !setupStyle ? {flexDirection:"row",flexWrap:"wrap",alignItems:"center",gap:12} : organizationStyle ? { borderStyle: "dashed", borderRadius: 12, padding: 16, backgroundColor: colors.page, gap: 16 } : galleryStyle
          ? {
              borderStyle: "dashed",
              borderRadius: 8,
              padding: 16,
              flexDirection: "row",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 12,
            }
          : undefined
      }
    >
      {!galleryStyle && !setupStyle && !organizationStyle ? (
        <Label
          style={
            accountStyle
              ? {
                  width: "100%",
                  fontSize: 12,
                  letterSpacing: 1.2,
                  textTransform: "uppercase",
                  color: colors["text-subtle"],
                }
              : undefined
          }
        >
          {t(
            title ?? (target.entity_type === "USER" ? "Profile photo" : "Logo"),
          )}
        </Label>
      ) : null}
      <View
        style={{
          flexDirection: setupStyle || organizationStyle ? "column" : "row",
          alignItems: organizationStyle ? "flex-start" : "center",
          gap: galleryStyle ? 12 : 16,
          ...(galleryStyle ? { flex: 1, minWidth: 150 } : {}),
        }}
      >
        {selected?.uri || imageUrl ? (
          <Image
            accessibilityLabel={t("Image preview")}
            source={{ uri: selected?.uri || imageUrl! }}
            style={{
              width: setupStyle ? 112 : organizationStyle ? 56 : 80,
              height: setupStyle ? 112 : organizationStyle ? 56 : 80,
              borderRadius:
                target.entity_type === "USER" ? (setupStyle ? 56 : 40) : 16,
              backgroundColor: colors.surface,
              borderWidth: accountStyle ? 2 : 0,
              borderColor: colors.border,
            }}
          />
        ) : galleryStyle ? (
          <Upload color={colors["text-muted"]} size={20} />
        ) : (
          <View
            style={{
              width: setupStyle ? 112 : organizationStyle ? 56 : 80,
              height: setupStyle ? 112 : organizationStyle ? 56 : 80,
              borderRadius: setupStyle ? 56 : 16,
              ...(setupStyle
                ? {
                    borderWidth: 2,
                    borderStyle: "dashed" as const,
                    borderColor: colors.border,
                  }
                : {}),
              backgroundColor: colors["surface-raised"],
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <ImagePlus color={colors["text-muted"]} size={28} />
          </View>
        )}
        {!(accountStyle && !setupStyle) ? <View style={setupStyle ? { alignItems: "center" } : organizationStyle ? { gap: 4 } : { flex: 1 }}>
          {organizationStyle ? <Label style={{fontSize:14}}>{t(imageUrl ? "Organization logo" : "Add your organization logo")}</Label> : null}
          <Muted style={organizationStyle ? {fontSize:12} : undefined}>
            {t(
              organizationStyle ? "JPEG, PNG, WebP, or GIF. Maximum 5 MB. A square image works best." : galleryStyle
                ? "Choose a photo from your library."
                : "JPEG, PNG, WebP or GIF. Maximum 5 MB.",
            )}
          </Muted>
        </View> : null}
      </View>
      {message ? <Label accessibilityRole="alert">{message}</Label> : null}
      {refreshOnly ? (
        <>
          <Muted>
            {t("Refresh to verify the image before making another change.")}
          </Muted>
          <Button
            label={t("Refresh")}
            loading={busy}
            disabled={disabled}
            onPress={() => void run(reconcile)}
          />
        </>
      ) : (
        <View
          style={{
            gap: accountStyle ? 4 : 12,
            ...(accountStyle && !setupStyle ? {flex:1,minWidth:170} : {}),
            flexDirection: accountStyle && !setupStyle ? "row" : "column",
            flexWrap: organizationStyle ? "nowrap" : "wrap",
            alignItems: setupStyle ? "center" : organizationStyle ? "stretch" : undefined,
          }}
        >
          {!confirmationPending ? (
            <Button
              variant={
                accountStyle ? "ghost" : galleryStyle || organizationStyle ? "primary" : "outline"
              }
              label={t(
                organizationStyle ? (imageUrl || selected ? "Change logo" : "Upload logo") : accountStyle
                  ? imageUrl || selected ? "Change photo" : "Add photo"
                  : selected || imageUrl
                    ? "Choose another image"
                    : galleryStyle
                      ? "Add photo"
                      : "Choose image",
              )}
              textColor={accountStyle ? colors.brand : undefined}
              size={accountStyle ? "sm" : "md"}
              leading={organizationStyle ? <Upload size={16} color="#fff"/> : undefined}
              disabled={busy || disabled || chooseDisabled}
              onPress={() =>
                void run(async () => {
                  const next = await pickImage();
                  await assertAccess();
                  if (next) {
                    setSelected(next);
                    operation.current = null;
                  }
                })
              }
            />
          ) : (
            <Muted style={{ maxWidth: "100%", flexShrink: 1 }}>
              {t(
                "The upload could not be confirmed. Retry confirmation for this image.",
              )}
            </Muted>
          )}
          {selected ? (
            <>
              <Button
                label={t(
                  confirmationPending ? "Retry confirmation" : "Save image",
                )}
                loading={busy}
                disabled={disabled}
                onPress={() =>
                  void run(async () => {
                    operation.current ??= imageUpload(
                      target,
                      selected.metadata,
                    );
                    await operation.current.run({
                      assertAccess,
                      request: async (body) =>
                        (await api.post<UploadTicket>("/upload/request", body))
                          .data,
                      put: async (url, mime) => {
                        await storage.put(url, selected.bytes, {
                          headers: { "Content-Type": mime },
                        });
                      },
                      confirm: async (body) => {
                        await api.post("/upload/confirm", body);
                      },
                    });
                    writeConfirmed.current = true;
                    setRefreshOnly(true);
                    await reconcile();
                  })
                }
              />
              {!confirmationPending ? (
                <Button
                  variant="ghost"
                  label={t("Cancel")}
                  disabled={busy || disabled}
                  onPress={() => {
                    setSelected(null);
                    operation.current = null;
                    setMessage("");
                  }}
                />
              ) : null}
            </>
          ) : imageUrl && canRemove ? (
            <Button
              variant={accountStyle ? "ghost" : "outline"}
              label={t(accountStyle ? "Remove" : "Remove image")}
              textColor={accountStyle ? colors.danger : undefined}
              size={accountStyle ? "sm" : "md"}
              leading={accountStyle ? <Trash2 size={14} color={colors.danger}/> : undefined}
              disabled={busy || disabled}
              onPress={() => setRemove(true)}
            />
          ) : null}
          {accountStyle && !setupStyle ? <Muted style={{width:"100%",fontSize:12,lineHeight:16}}>{t("JPG, PNG, WebP — max 5 MB; 1:1 ratio recommended")}</Muted> : null}
        </View>
      )}
      <SheetPresence>{remove ? (
        <Sheet
          title={t("Remove image")}
          busy={busy}
          onClose={() => setRemove(false)}
        >
          <Muted>
            {t("Remove the current image? You can upload a new one later.")}
          </Muted>
          <Button
            label={t("Remove")}
            variant="danger"
            loading={busy}
            disabled={disabled}
            onPress={() =>
              void run(async () => {
                // An uncertain DELETE must be reconciled before another change is allowed.
                setRefreshOnly(true);
                setRemove(false);
                if (removeImage) await removeImage();
                else if (
                  target.entity_type === "USER" ||
                  target.entity_type === "ORG"
                )
                  await api.delete(
                    target.entity_type === "USER"
                      ? "/auth/me/avatar"
                      : `/orgs/${target.entity_id}/logo`,
                  );
                else throw new Error(t("Access denied"));
                writeConfirmed.current = true;
                await reconcile();
              })
            }
          />
          <Button
            label={t("Cancel")}
            variant="outline"
            disabled={busy || disabled}
            onPress={() => setRemove(false)}
          />
        </Sheet>
      ) : null}</SheetPresence>
    </Card>
  );
}
