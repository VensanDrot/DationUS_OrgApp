import { isAxiosError } from "axios";
import { SheetPresence } from "./SheetPresence";
import { useState } from "react";
import { Image, View } from "react-native";
import { router } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import {
  Clock,
  Settings2,
  Puzzle,
  Languages,
  History,
  DollarSign,
  MapPin,
  Scissors,
  Users,
} from "lucide-react-native";
import { Screen, Card, Label, Muted, Button } from "./ui";
import { PageBackLink } from "./PageBackLink";
import { Tabs, ErrorState } from "./PageElements";
import { TabPanel } from "./TabPanel";
import { LoadingState } from "./LoadingState";
import { ServiceCreate } from "./ServiceCreate";
import { ServiceBranches } from "./ServiceBranches";
import { ServiceAddons } from "./ServiceTools";
import { PhotoGallery } from "./PhotoGallery";
import { RecordActivity } from "./RecordActivity";
import { OrganizationTranslations } from "./OrganizationTranslations";
import { DirectoryActions } from "./DirectoryActions";
import { api, errorText, useSession } from "../lib/session";
import { useOrganization, permits } from "../lib/organizations";
import { requestLeave } from "../lib/unsavedChanges";
import { useT } from "../lib/i18n";
import { usePreferences } from "../lib/preferences";
import { fonts, useTheme } from "../design/theme";
import type { ServiceDetail } from "../types/service.types";

export function ServiceWorkspace({ id }: { id: string }) {
  const org = useOrganization((s) => s.organization)!,
    user = useSession((s) => s.user)!,
    t = useT();
  const query = useQuery({
    queryKey: ["org", org.id, user.id, "services", id],
    queryFn: async ({ signal }) =>
      (
        await api.get<ServiceDetail>(
          `/orgs/${org.id}/services/${encodeURIComponent(id)}`,
          { signal },
        )
      ).data,
  });
  const accessDenied = isAxiosError(query.error) &&
    [401, 403].includes(query.error.response?.status ?? 0);
  if (!query.data || accessDenied)
    return (
      <Screen>
        <PageBackLink href="/services" label="Services" />
        {query.error ? (
          <ErrorState
            message={errorText(query.error, t("Unable to load. Try again."))}
            onRetry={() => void query.refetch()}
          />
        ) : (
          <LoadingState />
        )}
      </Screen>
    );
  return (
    <Content
      key={`${org.id}:${user.id}:${id}`}
      service={query.data}
      loadError={query.error ? errorText(query.error, t("Unable to load. Try again.")) : undefined}
      retry={() => void query.refetch()}
      reload={async () => {
        await query.refetch({ throwOnError: true });
      }}
    />
  );
}
function Content({
  service: s,
  loadError,
  retry,
  reload,
}: {
  service: ServiceDetail;
  loadError?: string;
  retry?: () => void;
  reload: () => Promise<void>;
}) {
  const org = useOrganization((x) => x.organization)!,
    actor = useSession((x) => x.user)!,
    t = useT(),
    locale = usePreferences((x) => x.locale),
    { colors } = useTheme();
  const [selected, setSelected] = useState("overview"),
    [lifecycle, setLifecycle] = useState(false);
  const canEdit = permits(org, ["UPDATE_SERVICE"], true),
    canTranslate = permits(org, ["MANAGE_ORG_SETTINGS"], true),
    wide = org.branch_scope === null,
    program = s.booking_type === "CLASS";
  const items = [
    { value: "overview", label: t("Overview"), icon: <Settings2 size={16} color={colors["text-muted"]} /> },
    ...(canEdit ? [{ value: "addons", label: t("Add-ons"), icon: <Puzzle size={16} color={colors["text-muted"]} /> }] : []),
    { value: "branches", label: t("Branches"), icon: <MapPin size={16} color={colors["text-muted"]} /> },
    ...(canTranslate
      ? [{ value: "translations", label: t("Translations"), icon: <Languages size={16} color={colors["text-muted"]} /> }]
      : []),
    ...(wide ? [{ value: "history", label: t("Audit history"), icon: <History size={16} color={colors["text-muted"]} /> }] : []),
  ];
  const tab = items.some((x) => x.value === selected) ? selected : "overview";
  const authorizePhotos = async () => {
    if (loadError) throw new Error(loadError);
    const state = useOrganization.getState();
    if (
      state.mode !== "management" ||
      state.organization?.id !== org.id ||
      useSession.getState().user?.id !== actor.id ||
      !permits(state.organization, ["UPDATE_SERVICE"], true)
    )
      throw new Error(t("Access denied"));
  };
  return (
    <Screen>
      <PageBackLink
        href={
          program
            ? { pathname: "/classes", params: { view: "programs" } }
            : "/services"
        }
        label={program ? "Class programs" : "Services"}
      />
      {loadError ? <ErrorState message={loadError} onRetry={() => retry?.()} /> : null}
      <Card style={{ padding: 0, gap: 0, overflow: "hidden" }}>
        <View style={{ padding: 16, gap: 16 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            <View
              style={{
                width: 56,
                height: 56,
                borderRadius: 12,
                overflow: "hidden",
                backgroundColor: colors["surface-soft"],
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {s.image_url ? (
                <Image
                  source={{ uri: s.image_url }}
                  style={{ width: 56, height: 56 }}
                />
              ) : program ? (
                <Users color={colors["text-subtle"]} size={20} />
              ) : (
                <Scissors color={colors["text-subtle"]} size={20} />
              )}
            </View>
            <View style={{ flex: 1, minWidth: 0, gap: 6 }}>
              <View
                style={{
                  flexDirection: "row",
                  flexWrap: "wrap",
                  gap: 8,
                  alignItems: "center",
                }}
              >
                <Label accessibilityRole="header" style={{fontFamily: fonts.bold, fontSize: 20, lineHeight: 28, flexShrink: 1}}>{s.name}</Label>
                <Label
                  style={{
                    fontFamily: fonts.semibold,
                    fontSize: 10,
                    lineHeight: 14,
                    textTransform: "uppercase",
                    color: s.is_active ? colors.success : colors["text-muted"],
                    backgroundColor: s.is_active
                      ? `${colors.success}18`
                      : colors["surface-soft"],
                    paddingHorizontal: 8,
                    paddingVertical: 2,
                    borderRadius: 20,
                  }}
                >
                  {t(s.is_active ? "Active" : "Inactive")}
                </Label>
                {s.category ? (
                  <Muted style={{ fontSize: 12 }}>{s.category.name}</Muted>
                ) : null}
              </View>
              <Muted numberOfLines={1} style={{ fontSize: 14 }}>
                {s.description ||
                  t(
                    "Configure pricing, timing, visibility, and branch availability.",
                  )}
              </Muted>
            </View>
          </View>
          <View
            style={{
              borderTopWidth: 1,
              borderColor: colors.border,
              paddingTop: 16,
              flexDirection: "row",
              flexWrap: "wrap",
              rowGap: 8,
            }}
          >
            {[
              {
                icon: DollarSign,
                label: "Base price",
                value: new Intl.NumberFormat(locale, {
                  style: "currency",
                  currency: s.base_currency,
                  maximumFractionDigits: s.base_price_cents % 100 === 0 ? 0 : 2,
                }).format(s.base_price_cents / 100),
              },
              {
                icon: Clock,
                label: "Duration",
                value: s.duration_minutes >= 60 ? `${Math.floor(s.duration_minutes / 60)}${t("h")}${s.duration_minutes % 60 ? ` ${s.duration_minutes % 60}${t("m")}` : ""}` : `${s.duration_minutes}${t("m")}`,
              },
              {
                icon: MapPin,
                label: "Branches",
                value: String(s.branch_services.length),
              },
              {
                icon: Users,
                label: "Workers",
                value: String(s.service_workers.length),
              },
            ].map(({ icon: Icon, label, value }) => (
              <View
                key={label}
                style={{
                  width: "50%",
                  flexDirection: "row",
                  gap: 8,
                  alignItems: "center",
                }}
              >
                <View style={{width: 32, height: 32, borderRadius: 8, backgroundColor: colors["surface-muted"], alignItems: "center", justifyContent: "center"}}><Icon size={16} color={colors["text-muted"]} /></View>
                <View>
                  <Label style={{ fontFamily: fonts.bold, fontSize: 14 }}>{value}</Label>
                  <Muted style={{ fontSize: 11, lineHeight: 16, color: colors["text-subtle"] }}>{t(label)}</Muted>
                </View>
              </View>
            ))}
          </View>
          {canEdit ? (
            <Button
              variant={s.is_active ? "danger" : "primary"}
              style={{alignSelf: "flex-start"}}
              label={t(s.is_active ? "Deactivate" : "Activate")}
              onPress={() => requestLeave(() => setLifecycle(true))}
            />
          ) : null}
        </View>
            {permits(org, ["MANAGE_INTAKE"], true) ? (
              <Button
                variant="outline"
                style={{alignSelf: "flex-start", marginHorizontal: 16, marginBottom: 16}}
                label={t("Pre-visit questions")}
                onPress={() =>
                  requestLeave(() =>
                    router.push({
                      pathname: "/intake-forms/[id]",
                      params: { id: s.id },
                    }),
                  )
                }
              />
            ) : null}
        <Tabs
          value={tab}
          onChange={(next) => requestLeave(() => setSelected(next))}
          items={items}
        />
      </Card>
      <TabPanel value={tab} style={{ gap: 24 }}>
        {tab === "overview" ? (
          <>
            <ServiceCreate
              service={s}
              program={program}
              embedded
              readOnly={!canEdit || !!loadError}
              gallery={
                <PhotoGallery
                  entity="SERVICE"
                  id={s.id}
                  readOnly={!!loadError || !canEdit}
                  authorize={authorizePhotos}
                  refreshEntity={reload}
                />
              }
            />

          </>
        ) : null}
        {tab === "addons" ? <ServiceAddons service={s} loadError={loadError} retry={retry} /> : null}
        {tab === "branches" ? (
          <ServiceBranches service={s} loadError={loadError} retry={retry} />
        ) : null}
        {tab === "translations" ? (
          <OrganizationTranslations readOnly={!!loadError}
            orgId={org.id}
            entityType="SERVICE"
            entityId={s.id}
          />
        ) : null}
        {tab === "history" ? (
          <RecordActivity
            kind="services"
            id={s.id}
            currency={s.base_currency}
          />
        ) : null}
      </TabPanel>
      <SheetPresence>{lifecycle ? (
        <DirectoryActions
          kind="services"
          target={{ ...s, action: s.is_active ? "deactivate" : "activate" }}
          onClose={() => setLifecycle(false)}
          refresh={reload}
        />
      ) : null}</SheetPresence>
    </Screen>
  );
}
