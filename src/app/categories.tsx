import { SheetPresence } from "../components/SheetPresence";
import { create as axiosCreate, isAxiosError } from "axios";
import { pickImage, type SelectedImage } from "../lib/pickImage";
import { imageUpload, type UploadTicket } from "../lib/imageUpload";
import { useState } from "react";
import { Image, Pressable, View, processColor } from "react-native";
import { Pencil, Trash2, Tags, Plus } from "lucide-react-native";
import { useQuery } from "@tanstack/react-query";
import { OrganizationGate } from "../components/OrganizationGate";
import { OrganizationTranslations } from "../components/OrganizationTranslations";
import { EntityImage } from "../components/EntityImage";
import { Screen, Card, Label, Muted, Button } from "../components/ui";
import {
  Tabs,
  ErrorState,
  EmptyState,
} from "../components/PageElements";
import { ReorderablePhotos } from "../components/ReorderablePhotos";
import { LoadingState } from "../components/LoadingState";
import { Sheet } from "../components/Sheet";
import { FormSheet } from "../components/FormSheet";
import { Field } from "../components/Field";
import { ActionFeedback } from "../components/ActionFeedback";
import { useWorkspaceAction } from "../hooks/useWorkspaceAction";
import { useUnsavedChanges } from "../hooks/useUnsavedChanges";
import { useOrganization, permits } from "../lib/organizations";
import { api, errorText, useSession } from "../lib/session";
import { requestLeave, useUnsavedStore } from "../lib/unsavedChanges";
import { LocalValidationError } from "../lib/validationError";
import { useTheme } from "../design/theme";
import { useT } from "../lib/i18n";
import type { ServiceCategory } from "../types/service.types";

export default function Page() {
  const org = useOrganization((s) => s.organization);
  return (
    <OrganizationGate permissions={["VIEW_SERVICES"]} organizationWide>
      <Categories key={org?.id} />
    </OrganizationGate>
  );
}
const uploadStorage = axiosCreate({ timeout: 30000, withCredentials: false });
const ordered = (items: ServiceCategory[]) =>
  [...items].sort(
    (a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name),
  );
function Categories() {
  const org = useOrganization((s) => s.organization)!,
    user = useSession((s) => s.user)!,
    t = useT(),
    { colors } = useTheme();
  const [edit, setEdit] = useState<ServiceCategory | "new" | null>(null),
    [remove, setRemove] = useState<ServiceCategory | null>(null);
  const [dragging, setDragging] = useState(false);
  const action = useWorkspaceAction(["UPDATE_SERVICE"], true);
  const prefix = `/orgs/${org.id}/service-categories`;
  const q = useQuery({
    queryKey: ["org", org.id, user.id, "categories"],
    queryFn: async ({ signal }) =>
      (await api.get<ServiceCategory[]>(prefix, { signal })).data,
  });
  const accessDenied = isAxiosError(q.error) && [401, 403].includes(q.error.response?.status ?? 0);
  const items = ordered(accessDenied ? [] : q.data ?? []),
    can = (p: string) => permits(org, [p], true),
    locked = !!q.error || action.busy || action.uncertain || !!edit || !!remove;
  const reorder = async (keys: string[], expected: string[]) => {
    await action.run(async () => {
      const latest = ordered(
        (await api.get<ServiceCategory[]>(prefix)).data,
      ).map((c) => c.id);
      const state = useOrganization.getState();
      if (
        useSession.getState().user?.id !== user.id ||
        state.mode !== "management" ||
        state.organization?.id !== org.id ||
        !permits(state.organization, ["UPDATE_SERVICE"], true)
      )
        throw new LocalValidationError(t("Access denied"));
      if (
        latest.join("|") !== expected.join("|") ||
        new Set(keys).size !== latest.length ||
        keys.some((k) => !latest.includes(k))
      )
        throw new LocalValidationError(
          t("Categories changed. Refresh before reordering."),
        );
      const result = await api.put(`${prefix}/reorder`, {
        order: keys.map((id, sort_order) => ({ id, sort_order })),
      });
      // The drag handoff needs the authoritative order, not a background
      // invalidation that may complete after the drop animation has ended.
      await q.refetch({ throwOnError: true });
      return result;
    });
  };
  return (
    <Screen
      onRefresh={() => { if (!action.busy && !action.uncertain && !edit && !remove && !dragging) void q.refetch(); }}
      refreshing={q.isRefetching}
    >
      <View style={{gap:12}}>
        <View style={{flexDirection:"row",alignItems:"center",gap:12}}>
          <View style={{width:46,height:48,borderRadius:12,backgroundColor:colors["brand-subtle"],alignItems:"center",justifyContent:"center"}}><Tags size={20} color={colors.brand}/></View>
          <View style={{flex:1,gap:4}}><Label accessibilityRole="header" style={{fontSize:20,fontWeight:"700"}}>{t("Service categories")}</Label><Muted>{t("Organize service groups, images, and display order.")}</Muted></View>
        </View>
        {can("CREATE_SERVICE") ? <Button label={t("New category")} leading={<Plus size={16} color="#fff"/>} disabled={locked || dragging} onPress={() => setEdit("new")}/> : null}
      </View>
      <Card
        title={t("Categories")}
        description={t(
          "Drag rows to change order. These start from our defaults — rename, recolor, or remove any of them.",
        )}
      >
        {q.error ? (
          <ErrorState
            message={errorText(q.error, t("Unable to load. Try again."))}
            onRetry={() => void q.refetch()}
          />
        ) : null}
        {q.isPending ? (
          <LoadingState />
        ) : accessDenied || (q.error && !items.length) ? null : !items.length ? (
          <EmptyState
            title={t("No categories yet")}
            description={t("Create a category to group your services.")}
          />
        ) : (
          <ReorderablePhotos
            accessibleMoves
            keys={items.map((c) => c.id)}
            label={(key) =>
              items.find((c) => c.id === key)?.name ?? t("Category")
            }
            disabled={locked || !can("UPDATE_SERVICE")}
            readOnly={!can("UPDATE_SERVICE")}
            onDragging={setDragging}
            onReorder={reorder}
          >
            {(key, index, grip) => {
              const c = items.find((c) => c.id === key)!;
              return (
                <View
                  style={{
                    padding: 8,
                    backgroundColor: colors.page,
                    borderWidth: 1,
                    borderColor: colors.border,
                    borderRadius: 12,
                    gap: 8,
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 10,
                    }}
                  >
                    {grip}
                    <View style={{width:48,height:48,borderRadius:12,borderWidth:1,borderColor:colors.border,backgroundColor:colors.surface,alignItems:"center",justifyContent:"center"}}>
                    {c.image_url ? (
                      <Image
                        source={{ uri: c.image_url }}
                        accessibilityLabel={c.name}
                        style={{ width: 40, height: 40, borderRadius: 10 }}
                      />
                    ) : (
                      <Tags size={16} color={colors["text-subtle"]}/>
                    )}
                    </View>
                    <View style={{flex:1,gap:2}}><Label style={{fontSize:14,fontWeight:"600"}}>{c.name}</Label><Muted style={{fontSize:12}}>{t("Order {{number}}",{number:index+1})}</Muted></View>
                    {can("UPDATE_SERVICE") ? (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`${t("Edit category")} — ${c.name}`}
                        disabled={locked || dragging}
                        onPress={() => setEdit(c)}
                        style={{ padding: 10 }}
                      >
                        <Pencil size={16} color={colors["text-muted"]} />
                      </Pressable>
                    ) : null}
                    {can("DELETE_SERVICE") ? (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`${t("Remove category")} — ${c.name}`}
                        disabled={locked || dragging}
                        onPress={() => setRemove(c)}
                        style={{ padding: 10 }}
                      >
                        <Trash2 size={16} color={colors.danger} />
                      </Pressable>
                    ) : null}
                  </View>
                </View>
              );
            }}
          </ReorderablePhotos>
        )}
        <ActionFeedback action={action} />
      </Card>
      <SheetPresence>{edit && !accessDenied ? (
        <CategoryEditor
          loadError={q.error ? errorText(q.error, t("Unable to load. Try again.")) : undefined}
          category={edit === "new" ? undefined : edit}
          current={
            edit === "new" ? undefined : q.data?.find((c) => c.id === edit.id)
          }
          refresh={async () => {
            await q.refetch({ throwOnError: true });
          }}
          onClose={() => setEdit(null)}
        />
      ) : null}</SheetPresence>
      <SheetPresence>{remove && !accessDenied ? (
        <FormSheet
          title="Remove category?"
          submitLabel="Remove category"
          submitVariant="danger"
          cancelLabel="Cancel"
          disabled={!!q.error}
          summary={<><Label style={{ fontWeight: "600" }}>{remove.name}</Label>{q.error ? <ErrorState message={errorText(q.error, t("Unable to load. Try again."))} onRetry={() => void q.refetch()} /> : null}</>}
          description="Services using it will have no category."
          permissions={["DELETE_SERVICE"]}
          wide
          fields={[]}
          onClose={() => setRemove(null)}
          write={() => { if (q.error) throw new LocalValidationError(t("Unable to load. Try again.")); return api.delete(`${prefix}/${remove.id}`); }}
        />
      ) : null}</SheetPresence>
    </Screen>
  );
}
function CategoryEditor({
  category: initialCategory,
  loadError,
  current,
  refresh,
  onClose,
}: {
  category?: ServiceCategory;
  loadError?: string;
  current?: ServiceCategory;
  refresh: () => Promise<void>;
  onClose: () => void;
}) {
  const [category, setCategory] = useState(initialCategory);
  const [photo, setPhoto] = useState<SelectedImage | null>(null),
    [imageError, setImageError] = useState("");
  const t = useT(),
    action = useWorkspaceAction(
      [category ? "UPDATE_SERVICE" : "CREATE_SERVICE"],
      true,
    ),
    [name, setName] = useState(category?.name ?? ""),
    [color, setColor] = useState(category?.color ?? "#6366f1"),
    [tab, setTab] = useState("details"),
    [imageBusy, setImageBusy] = useState(false);
  const fingerprint = JSON.stringify({ name, color, photo: photo?.uri }),
    [baseline, setBaseline] = useState(fingerprint);
  const dirty = fingerprint !== baseline,
    draftId = useUnsavedChanges(
      dirty ? fingerprint : null,
      action.busy || imageBusy,
    ),
    locked = !!loadError || action.busy || action.uncertain || imageBusy;
  const refreshImage = async () => {
    await refresh();
    if (!initialCategory && category) {
      const { data } = await api.get<ServiceCategory[]>(
        `/orgs/${action.org.id}/service-categories`,
      );
      if (
        useSession.getState().user?.id === action.user.id &&
        useOrganization.getState().organization?.id === action.org.id
      ) {
        const canonical = data.find((row) => row.id === category.id);
        if (canonical) setCategory(canonical);
      }
    }
  };
  // The editor owns image/translation drafts as well as its text fields.
  // Check all of those on close, including when the text itself is unchanged.
  const close = () => requestLeave(onClose);
  return (
    <Sheet
      title={t(category ? "Edit category" : "New category")}
      busy={action.busy || imageBusy}
      onClose={onClose}
      beforeClose={(dismiss) => requestLeave(() => dismiss())}
    >
      {loadError ? <ErrorState message={loadError} onRetry={() => void refresh().catch(() => {})} /> : null}
      <Muted>
        {t(
          "Category changes affect service filters and client-facing grouping.",
        )}
      </Muted>
      {category && permits(action.org, ["MANAGE_ORG_SETTINGS"], true) ? (
        <Tabs
          value={tab}
          onChange={(next) =>
            requestLeave(
              () => setTab(next),
              Object.keys(useUnsavedStore.getState().entries).filter(
                (id) => id !== draftId,
              ),
            )
          }
          items={[
            { value: "details", label: t("Details") },
            { value: "translations", label: t("Translations") },
          ]}
        />
      ) : null}
      {tab === "details" ? (
        <>
          {category ? (
            <EntityImage
              galleryStyle
              title="Category image"
              target={{
                entity_type: "SERVICE_CATEGORY",
                entity_id: category.id,
                purpose: "logo",
              }}
              imageUrl={current ? current.image_url : category.image_url}
              disabled={!!loadError || action.busy || action.uncertain}
              onBusyChange={setImageBusy}
              refresh={refreshImage}
              removeImage={async () => {
                if (loadError) throw new LocalValidationError(loadError);
                await api.patch(
                  `/orgs/${action.org.id}/service-categories/${category.id}`,
                  { image_url: null },
                );
              }}
              authorize={async () => {
                if (loadError) throw new LocalValidationError(loadError);
                const state = useOrganization.getState();
                if (
                  useSession.getState().user?.id !== action.user.id ||
                  state.mode !== "management" ||
                  state.organization?.id !== action.org.id ||
                  !permits(state.organization, ["UPDATE_SERVICE"], true)
                )
                  throw new Error(t("Access denied"));
              }}
            />
          ) : (
            <View style={{ gap: 12 }}>
              {photo ? (
                <Image
                  source={{ uri: photo.uri }}
                  style={{ width: 72, height: 72, borderRadius: 12 }}
                  accessibilityLabel={t("Category image")}
                />
              ) : null}
              <Button
                variant="outline"
                label={t(photo ? "Change photo" : "Category image")}
                disabled={locked}
                onPress={async () => {
                  if (locked) return;
                  setImageBusy(true);
                  setImageError("");
                  try {
                    const image = await pickImage();
                    if (
                      image &&
                      useSession.getState().user?.id === action.user.id &&
                      useOrganization.getState().organization?.id ===
                        action.org.id
                    ) {
                      setPhoto(image);
                    }
                  } catch (e) {
                    setImageError(
                      errorText(e, t("Unable to upload. Try again.")),
                    );
                  } finally {
                    setImageBusy(false);
                  }
                }}
              />
              <Muted style={{ fontSize: 12 }}>
                {t("JPG, PNG, WebP or static GIF — max 5 MB.")}
              </Muted>
              {photo ? (
                <Button
                  variant="ghost"
                  label={t("Remove photo")}
                  disabled={locked}
                  onPress={() => setPhoto(null)}
                />
              ) : null}
            </View>
          )}
          {imageError ? (
            <Label accessibilityRole="alert">{imageError}</Label>
          ) : null}
          <Field
            required
            label={t("Name")}
            value={name}
            onChangeText={setName}
            maxLength={100}
            editable={!locked}
          />
          <Field
            label={t("Color")}
            helperText={color.trim() && processColor(color.trim()) == null ? t("Enter a valid color, such as #6366f1.") : undefined}
            value={color}
            onChangeText={setColor}
            maxLength={20}
            editable={!locked}
          />
          <ActionFeedback action={action} />
          <View
            style={{ flexDirection: "row", gap: 8, justifyContent: "flex-end" }}
          >
            <Button
              variant="secondary"
              label={t("Cancel")}
              disabled={action.busy || imageBusy}
              onPress={close}
            />
            <Button
              label={t("Save")}
              loading={action.busy}
              disabled={
                locked ||
                !name.trim() ||
                color.trim().length > 20 || (color.trim() !== "" && processColor(color.trim()) == null)
              }
              onPress={() =>
                !locked && !!name.trim() && color.trim().length <= 20 && (!color.trim() || processColor(color.trim()) != null) && void action
                  .run(() =>
                    category
                      ? api.patch(
                          `/orgs/${action.org.id}/service-categories/${category.id}`,
                          { name: name.trim(), color: color.trim() || null },
                        )
                      : api.post(`/orgs/${action.org.id}/service-categories`, {
                          name: name.trim(),
                          color: color.trim() || null,
                        }),
                  )
                  .then(async (result) => {
                    if (!result) return;
                    // The committed fields become the new dirty baseline even
                    // if the optional upload fails and this editor stays open.
                    setBaseline(JSON.stringify({ name, color }));
                    // Remember the committed category before optional media starts.
                    // A failed upload must never create the category a second time.
                    const created = result.data as ServiceCategory;
                    if (!category) setCategory(created);
                    if (photo && !category) {
                      setImageBusy(true);
                      try {
                        await imageUpload(
                          {
                            entity_type: "SERVICE_CATEGORY",
                            entity_id: created.id,
                            purpose: "logo",
                          },
                          photo.metadata,
                        ).run({
                          assertAccess: () => {
                            const state = useOrganization.getState();
                            if (
                              useSession.getState().user?.id !==
                                action.user.id ||
                              state.mode !== "management" ||
                              state.organization?.id !== action.org.id ||
                              !permits(
                                state.organization,
                                ["UPDATE_SERVICE"],
                                true,
                              )
                            )
                              throw Error("Access denied");
                          },
                          request: async (body) =>
                            (
                              await api.post<UploadTicket>(
                                "/upload/request",
                                body,
                              )
                            ).data,
                          put: async (url, mime) => {
                            await uploadStorage.put(url, photo.bytes, {
                              headers: { "Content-Type": mime },
                            });
                          },
                          confirm: async (body) => {
                            await api.post("/upload/confirm", body);
                          },
                        });
                        await refresh();
                      } catch {
                        setPhoto(null);
                        setImageError(
                          t(
                            "Category saved. Check the image before uploading again.",
                          ),
                        );
                        try {
                          await refresh();
                        } catch {
                          setImageError(
                            t("Category saved. Check the image before uploading again.") +
                              " " + t("Unable to load. Try again."),
                          );
                        }
                        return;
                      } finally {
                        setImageBusy(false);
                      }
                    }
                    onClose();
                  })
              }
            />
          </View>
        </>
      ) : category ? (
        <OrganizationTranslations readOnly={!!loadError}
          orgId={action.org.id}
          entityType="SERVICE_CATEGORY"
          entityId={category.id}
        />
      ) : null}
    </Sheet>
  );
}
