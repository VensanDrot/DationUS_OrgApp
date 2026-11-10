import { isAxiosError } from "axios";
import { router, useLocalSearchParams } from "expo-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { OrganizationGate } from "../../../components/OrganizationGate";
import { Screen, Button, Label, Muted } from "../../../components/ui";
import { ErrorState, PageHeader } from "../../../components/PageElements";
import { BackButton } from "../../../components/ListControls";
import { EntityImage } from "../../../components/EntityImage";
import { PhotoGallery } from "../../../components/PhotoGallery";
import { LoadingState } from "../../../components/LoadingState";
import { api, errorText, useSession } from "../../../lib/session";
import { useOrganization } from "../../../lib/organizations";
import {
  canManagePhotos,
  photoConfig,
  type PhotoKind,
} from "../../../lib/photos";
import { useT } from "../../../lib/i18n";
import { workspaceBackTarget } from "../../../navigation/back";
import { requestLeave } from "../../../lib/unsavedChanges";
import type { Href } from "expo-router";
type PhotoRecord = {
  id: string;
  name?: string;
  image_url?: string | null;
  avatar_url?: string | null;
  branches?: { branch_id: string; is_active: boolean }[];
};
export default function Photos() {
  const { kind, id } = useLocalSearchParams<{ kind: string; id: string }>(),
    t = useT();
  if (
    !Object.hasOwn(photoConfig, kind) ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      id || "",
    )
  )
    return (
      <Screen>
        <Label>{t("Not found")}</Label>
        <Button
          label={t("Back to workspace")}
          onPress={() => router.replace("/home")}
        />
      </Screen>
    );
  const c = photoConfig[kind as PhotoKind];
  return (
    <OrganizationGate permissions={[c.read, c.write]} organizationWide={c.wide}>
      <Content kind={kind as PhotoKind} id={id} />
    </OrganizationGate>
  );
}
function Content({ kind, id }: { kind: PhotoKind; id: string }) {
  const org = useOrganization((s) => s.organization)!,
    actor = useSession((s) => s.user)!,
    t = useT(),
    cache = useQueryClient(),
    c = photoConfig[kind];
  const prefix = `/orgs/${org.id}/${kind === "categories" ? "service-categories" : kind}`;
  const read = async () => {
    if (kind === "categories") {
      const { data } = await api.get<PhotoRecord[]>(prefix);
      const record = data.find((r) => r.id === id);
      if (!record) throw new Error(t("Not found"));
      return record;
    }
    return (await api.get<PhotoRecord>(`${prefix}/${encodeURIComponent(id)}`))
      .data;
  };
  const query = useQuery({
    queryKey: ["org", org.id, actor.id, "photo-record", kind, id],
    queryFn: read,
    refetchOnWindowFocus: false,
  });
  const authorize = async () => {
    const current = () => {
      const state = useOrganization.getState();
      if (
        useSession.getState().user?.id !== actor.id ||
        state.mode !== "management" ||
        state.organization?.id !== org.id
      )
        throw new Error(t("Access denied"));
      return state.organization;
    };
    current();
    const latest = await read();
    if (!canManagePhotos(current(), kind, id, latest.branches))
      throw new Error(t("Access denied"));
  };
  const refresh = async () => {
    await query.refetch({ throwOnError: true });
    await cache.invalidateQueries({
      queryKey: ["org", org.id],
      refetchType: "active",
      predicate: (q) =>
        !q.queryKey.includes("photo-record") && !q.queryKey.includes("gallery"),
    });
  };
  const back = workspaceBackTarget(`/photos/${kind}/${id}`)!;
  const denied = isAxiosError(query.error) && [401, 403].includes(query.error.response?.status ?? 0);
  const loadError = query.error ? errorText(query.error, t("Unable to load. Try again.")) : undefined;
  const allowed =
    query.data && canManagePhotos(org, kind, id, query.data.branches);
  return (
    <Screen maxWidth={768}>
      <BackButton
        label={t(back.label)}
        onPress={() =>
          requestLeave(() =>
            router.canGoBack()
              ? router.back()
              : router.replace(back.href as Href),
          )
        }
      />
      <PageHeader title={t(c.title)} description={denied ? undefined : query.data?.name} />
      {denied ? (
        <ErrorState message={loadError || t("Access denied")} onRetry={() => void query.refetch()} />
      ) : query.isPending ? (
        <LoadingState />
      ) : query.isError && !query.data ? (
        <>
          <Label accessibilityRole="alert">
            {errorText(query.error, t("Unable to load. Try again."))}
          </Label>
          <Button label={t("Try again")} onPress={() => void query.refetch()} />
        </>
      ) : !allowed ? (
        <Label>{t("Access denied")}</Label>
      ) : kind === "services" || kind === "branches" ? (
        <>
        {loadError ? <ErrorState message={loadError} onRetry={() => void query.refetch()} /> : null}
        <PhotoGallery
          key={`${org.id}:${kind}:${id}`}
          loadError={loadError}
          entity={kind === "services" ? "SERVICE" : "BRANCH"}
          id={id}
          authorize={authorize}
          refreshEntity={refresh}
        />
        </>
      ) : (
        <>
          {loadError ? <ErrorState message={loadError} onRetry={() => void query.refetch()} /> : null}
          {kind === "workers" ? (
            <Muted>
              {t("This photo is used for the worker's business profile.")}
            </Muted>
          ) : null}
          <EntityImage
            key={`${org.id}:${kind}:${id}`}
            target={{
              entity_type: c.entity,
              entity_id: id,
              purpose: kind === "workers" ? "avatar" : "logo",
            }}
            title={c.title}
            disabled={!!loadError}
            imageUrl={
              kind === "workers"
                ? query.data?.avatar_url
                : query.data?.image_url
            }
            authorize={authorize}
            canRemove={kind === "categories"}
            removeImage={
              kind === "categories"
                ? async () => {
                    await api.patch(`${prefix}/${id}`, { image_url: null });
                  }
                : undefined
            }
            refresh={refresh}
          />
        </>
      )}
    </Screen>
  );
}
