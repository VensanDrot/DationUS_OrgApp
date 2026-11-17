import { isAxiosError } from "axios";
import { ServiceDirectoryCard } from "./ServiceDirectoryCard";
import { CustomerDirectoryRow } from "./CustomerDirectoryRow";
import { SheetPresence } from "./SheetPresence";
import { EnterMotion } from "../design/motion";
import { ResponsiveGrid } from "./ResponsiveGrid";
import { DirectoryActions, type DirectoryTarget } from "./DirectoryActions";
import {
  directoryParams,
  canDirectoryAction,
  type DirectoryKind,
  type DirectoryFilter,
} from "../lib/directory";
import { OptionPicker } from "./WorkflowControls";
import type { ReactNode } from "react";
import { LoadingState } from "./LoadingState";
import { PageHeader, EmptyState, ErrorState, Tabs } from "./PageElements";
import { Pagination, SearchBar } from "./ListControls";
import { Image, Pressable, View } from "react-native";
import {
  MapPin,
  Clock3,
  ChevronRight,
  MoreHorizontal,
  Phone,
  Mail,
  Star,
  Plus,
  Tags,
  ArrowRight,
} from "lucide-react-native";
import { fonts, useTheme } from "../design/theme";
import { useEffect, useState } from "react";
import { usePaginatedQuery } from "../hooks/usePaginatedQuery";
import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { api, errorText, useSession } from "../lib/session";
import { useOrganization, permits } from "../lib/organizations";
import { usePreferences } from "../lib/preferences";
import { useT } from "../lib/i18n";
import { Screen, Card, Label, Muted, Button } from "./ui";
import type { Paginated } from "../types/pagination.types";
import type { ServiceListItem, ServiceCategory } from "../types/service.types";
import type { CustomerListItem } from "../types/customer.types";
import type { BranchSummary } from "../types/branch.types";
import type { WorkerSummary } from "../types/team.types";
type Item = ServiceListItem | CustomerListItem | BranchSummary | WorkerSummary;
export type { DirectoryKind } from "../lib/directory";
export const directoryConfig = {
  services: { title: "Services", permission: "VIEW_SERVICES" },
  customers: { title: "Customers", permission: "VIEW_CUSTOMERS" },
  branches: { title: "Branches", permission: "VIEW_BRANCHES" },
  workers: { title: "Team", permission: "VIEW_WORKERS" },
};
export function Directory({
  kind,
  programs = false,
  embedded = false,
}: {
  kind: DirectoryKind;
  programs?: boolean;
  embedded?: boolean;
}) {
  const org = useOrganization((s) => s.organization)!;
  const user = useSession((s) => s.user)!;
  const t = useT();
  const { colors } = useTheme();
  const locale = usePreferences((s) => s.locale);
  const [page, setPage] = useState(1);
  const [draft, setDraft] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<DirectoryFilter>("all"),
    [category, setCategory] = useState(""),
    [pageSize, setPageSize] = useState(kind === "branches" ? 12 : 20),
    [target, setTarget] = useState<DirectoryTarget | null>(null);
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(draft.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [draft, kind]);
  const categories = useQuery({
    queryKey: ["org", org.id, user.id, "directory-categories"],
    enabled: kind === "services",
    queryFn: async ({ signal }) =>
      (
        await api.get<ServiceCategory[]>(`/orgs/${org.id}/service-categories`, {
          signal,
        })
      ).data,
  });
  const q = usePaginatedQuery({
    queryKey: [
      "org",
      org.id,
      user.id,
      kind,
      programs,
      page,
      search,
      filter,
      category,
      pageSize,
    ],
    queryFn: async ({ signal }) =>
      (
        await api.get<Paginated<Item>>(`/orgs/${org.id}/${kind}`, {
          params: directoryParams(
            kind,
            filter,
            category,
            programs,
            page,
            pageSize,
            search,
          ),
          signal,
        })
      ).data,
  }, page, setPage, [kind, programs, search, filter, category, pageSize]);
  const readError = q.error ? errorText(q.error, t("Unable to load. Try again.")) : undefined;
  const denied = isAxiosError(q.error) && [401, 403].includes(q.error.response?.status ?? 0);
  // An open confirmation belongs to the permission scope in which it was opened.
  const actionScope = JSON.stringify([org.id, org.branch_scope, org.effective_permissions, org.role]);
  const [previousActionScope, setPreviousActionScope] = useState(actionScope);
  if (previousActionScope !== actionScope) {
    setPreviousActionScope(actionScope);
    if (target) setTarget(null);
  }
  const targetAllowed = previousActionScope === actionScope && (!target || (
    target.action
      ? canDirectoryAction(org, kind, target.action, target.id)
      : canDirectoryAction(org, kind, target.is_active ? "deactivate" : "activate", target.id) ||
        canDirectoryAction(org, kind, "remove", target.id)
  ));
  if (target && (denied || !targetAllowed)) setTarget(null);
  const data = denied ? undefined : q.data;
  const lastPage = q.data ? Math.max(1, Math.ceil(q.data.total / pageSize)) : page;
  if (q.isSuccess && !q.isFetching && q.data && !q.data.items.length && page > lastPage) setPage(lastPage);
  function title(row: Item) {
    if ("name" in row) return row.name;
    if ("first_name" in row)
      return (
        row.account_name ||
        [row.first_name, row.last_name].filter(Boolean).join(" ")
      );
    return row.user.first_name + " " + row.user.last_name;
  }
  function summary(row: Item) {
    if ("price_cents" in row)
      return `${new Intl.NumberFormat(locale, { style: "currency", currency: row.currency }).format(row.price_cents / 100)} · ${row.duration_minutes} ${t("min")}`;
    if ("primary_email" in row)
      return [
        row.primary_email ?? row.account_email,
        row.primary_phone ?? row.account_phone,
      ]
        .filter(Boolean)
        .join(" · ");
    if ("address" in row)
      return [row.address, row.city, row.timezone].filter(Boolean).join(" · ");
    return row.profession ?? "";
  }
  function wrap(row: Item, content: ReactNode) {
    const canManage = !readError && (
      canDirectoryAction(
        org,
        kind,
        row.is_active ? "deactivate" : "activate",
        row.id,
      ) || canDirectoryAction(org, kind, "remove", row.id));
    return (
      <EnterMotion
        key={row.id}
        delay={Math.min(
          (data?.items.findIndex((item) => item.id === row.id) ?? 0) * 35,
          400,
        )}
        style={{ position: "relative" }}
      >
        {content}
        {canManage && kind !== "services" ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("Actions for {{name}}", { name: title(row) })}
            onPress={() =>
              setTarget({
                id: row.id,
                name: title(row),
                is_active: row.is_active,
              })
            }
            style={({ pressed }) => ({
              position: "absolute",
              right: 12,
              top: 12,
              width: 44,
              height: 44,
              borderRadius: 10,
              borderWidth: 1,
              borderColor: colors.border,
              backgroundColor: pressed
                ? colors["surface-soft"]
                : colors.surface,
              alignItems: "center",
              justifyContent: "center",
            })}
          >
            <MoreHorizontal size={20} color={colors["text-muted"]} />
          </Pressable>
        ) : null}
      </EnterMotion>
    );
  }
  const renderItem = (row: Item) => {
    const open = () =>
      router.push({
        ...(kind === "branches" &&
        permits(org, ["UPDATE_BRANCH"]) &&
        (org.branch_scope === null || org.branch_scope.includes(row.id))
          ? { pathname: "/branch/edit/[id]" as const, params: { id: row.id } }
          : {
              pathname: "/record/[kind]/[id]" as const,
              params: { kind, id: row.id },
            }),
      });
    const status = (
      <Label
        style={{
          fontSize: programs ? 10 : 12,
          lineHeight: programs ? 14 : undefined,
          textTransform: programs ? "uppercase" : undefined,
          fontFamily: programs ? fonts.bold : fonts.medium,
          color: row.is_active ? colors.success : colors["text-muted"],
          backgroundColor: row.is_active
            ? colors["success-subtle"]
            : colors["surface-soft"],
          paddingHorizontal: 8,
          paddingVertical: 2,
          borderRadius: 99,
        }}
      >
        {t(row.is_active ? "Active" : "Inactive")}
      </Label>
    );
    if ("price_cents" in row) {
      const money = (value: number) =>
        new Intl.NumberFormat(locale, {
          style: "currency",
          currency: row.currency,
          maximumFractionDigits: value % 100 === 0 ? 0 : 2,
        }).format(value / 100);
      const price =
        row.price_display_mode === "FROM"
          ? `${t("From")} ${money(row.price_cents)}`
          : row.price_display_mode === "RANGE" && row.price_upper_cents != null
            ? `${money(row.price_cents)}–${money(row.price_upper_cents)}`
            : money(row.price_cents);
      if (programs)
        return wrap(
          row,
          <Card key={row.id} style={{ padding: 20, gap: 20 }}>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                gap: 16,
              }}
            >
              <View style={{ flex: 1, gap: 6 }}>
                <View
                  style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}
                >
                  <Label numberOfLines={1} style={{ fontFamily: fonts.bold, fontSize: 18, flexShrink: 1 }}>
                    {row.name}
                  </Label>
                  {status}
                </View>
                <Muted numberOfLines={2}>
                  {row.description || t("No customer-facing description yet.")}
                </Muted>
              </View>
              <Label style={{ fontFamily: fonts.bold, fontSize: 18 }}>
                {price}
              </Label>
            </View>
            <View
              style={{
                backgroundColor: colors["surface-soft"],
                padding: 16,
                borderRadius: 12,
                flexDirection: "row",
                flexWrap: "wrap",
                gap: 16,
              }}
            >
              {[
                ["Duration", `${row.duration_minutes} ${t("min")}`],
                ["Capacity", row.default_capacity ?? "—"],
                ["Locations", row.branches_count],
                ["Instructors", row.workers_count],
              ].map(([label, value]) => (
                <View key={label} style={{ width: "43%", gap: 0 }}>
                  <Muted style={{ fontSize: 12, lineHeight: 16 }}>{t(String(label))}</Muted>
                  <Label style={{ fontFamily: fonts.semibold, fontSize: 14, lineHeight: 20 }}>{value}</Label>
                </View>
              ))}
            </View>
            <View
              style={{
                gap: 12,
                flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between",
                borderTopWidth: 1,
                borderColor: colors.border,
                paddingTop: 12,
              }}
            >
              <Muted>
                {row.class_billing_mode === "COURSE"
                  ? t("Course sessions: {{count}}", {
                      count: row.class_sessions_per_cycle ?? 0,
                    })
                  : t(
                      row.class_billing_mode === "VISIT_PACK"
                        ? "Visit pack"
                        : row.class_billing_mode === "MEMBERSHIP"
                          ? row.class_billing_interval === "WEEK"
                            ? "Weekly membership"
                            : "Monthly membership"
                          : "Pay per class",
                    )}
              </Muted>
              <Button
                variant="secondary"
                label={t("Manage program")}
                trailing={<ArrowRight size={16} color={colors.text} />}
                onPress={open}
              />
            </View>
          </Card>,
        );
      return wrap(row, <ServiceDirectoryCard key={row.id} service={row} price={price} onOpen={open}
        onToggle={!readError && canDirectoryAction(org, kind, row.is_active ? "deactivate" : "activate", row.id) ? () => setTarget({ id: row.id, name: row.name, is_active: row.is_active, action: row.is_active ? "deactivate" : "activate" }) : undefined}
        onDelete={!readError && canDirectoryAction(org, kind, "remove", row.id) ? () => setTarget({ id: row.id, name: row.name, is_active: row.is_active, action: "remove" }) : undefined} />);
    }
    if ("address" in row)
      return wrap(
        row,
        <Pressable
          key={row.id}
          accessibilityRole="button"
          accessibilityLabel={row.name}
          onPress={open}
        >
          <Card style={{ padding: 0, gap: 0, overflow: "hidden" }}>
            <View
              style={{
                height: 152,
                backgroundColor: colors["surface-soft"],
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {row.logo_url ? (
                <Image
                  source={{ uri: row.logo_url }}
                  style={{ width: "100%", height: "100%" }}
                />
              ) : (
                <MapPin size={32} color={colors["text-subtle"]} />
              )}
              <View style={{ position: "absolute", top: 12, left: 12 }}>
                {status}
              </View>
            </View>
            <View style={{ padding: 16, gap: 12 }}>
              <View style={{ gap: 2 }}>
                <Label style={{ fontFamily: fonts.bold, fontSize: 14 }}>
                  {row.name}
                </Label>
                <Label style={{ fontSize: 12, color: colors["text-subtle"] }}>
                  {[row.address, row.city, row.state, row.zip_code]
                    .filter(Boolean)
                    .join(", ") || t("No address set")}
                </Label>
              </View>
              <View style={{ height: 1, backgroundColor: colors.border }} />
              <View style={{ gap: 6 }}>
                {[
                  ...(row.rating_average != null
                    ? [
                        {
                          icon: Star,
                          value: `${Number(row.rating_average).toFixed(1)} (${row.rating_count} ${t(row.rating_count === 1 ? "review" : "reviews")})`,
                        },
                      ]
                    : []),
                  ...(row.phone ? [{ icon: Phone, value: row.phone }] : []),
                  ...(row.email ? [{ icon: Mail, value: row.email }] : []),
                  {
                    icon: Clock3,
                    value: t(
                      (
                        {
                          "America/New_York": "Eastern Time (ET)",
                          "America/Chicago": "Central Time (CT)",
                          "America/Denver": "Mountain Time (MT)",
                          "America/Phoenix": "Mountain Time (MST)",
                          "America/Los_Angeles": "Pacific Time (PT)",
                          "America/Anchorage": "Alaska Time (AKT)",
                          "Pacific/Honolulu": "Hawaii Time (HST)",
                        } as Record<string, string>
                      )[row.timezone] ?? row.timezone,
                    ),
                  },
                ].map(({ icon: Icon, value }, i) => (
                  <View
                    key={i}
                    style={{
                      flexDirection: "row",
                      gap: 8,
                      alignItems: "center",
                    }}
                  >
                    <Icon size={14} color={colors["text-subtle"]} />
                    <Label
                      style={{
                        fontSize: 12,
                        color: colors["text-muted"],
                        flex: 1,
                      }}
                    >
                      {value}
                    </Label>
                  </View>
                ))}
              </View>
            </View>
          </Card>
        </Pressable>,
      );
    const name = title(row);
    return wrap(
      row,
      <Pressable
        key={row.id}
        accessibilityRole="button"
        accessibilityLabel={name}
        onPress={open}
        style={({ pressed }) => ({
          borderWidth: 1,
          borderColor: colors.border,
          borderRadius: 16,
          backgroundColor: pressed ? colors["surface-soft"] : colors.surface,
          padding: 16,
          paddingRight: canDirectoryAction(org, kind, "remove", row.id)
            ? 64
            : 16,
          minHeight: 76,
          flexDirection: "row",
          gap: 12,
          alignItems: "center",
        })}
      >
        <View
          style={{
            width: 40,
            height: 40,
            borderRadius: 20,
            overflow: "hidden",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: colors["surface-soft"],
          }}
        >
          {row.avatar_url ? (
            <Image
              source={{ uri: row.avatar_url }}
              style={{ width: 40, height: 40 }}
            />
          ) : (
            <Label style={{ color: colors.brand, fontFamily: fonts.bold }}>
              {name
                .split(" ")
                .map((n) => n[0])
                .slice(0, 2)
                .join("")}
            </Label>
          )}
        </View>
        <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
          <Label style={{ fontFamily: fonts.semibold }}>{name}</Label>
          {summary(row) ? <Muted>{summary(row)}</Muted> : null}
          {!row.is_active ? status : null}
          {"notes" in row && row.notes ? (
            <Label
              numberOfLines={2}
              style={{
                color: colors["text-muted"],
                fontSize: 12,
                fontStyle: "italic",
              }}
            >
              {row.notes}
            </Label>
          ) : null}
        </View>
        {!canDirectoryAction(org, kind, "remove", row.id) ? (
          <ChevronRight size={18} color={colors["text-subtle"]} />
        ) : null}
      </Pressable>,
    );
  };
  const filtered = !!search || filter !== "all" || !!category;
  const Wrapper = embedded ? View : Screen;
  return (
    <Wrapper
      style={embedded ? { gap: 20 } : undefined}
      {...(!embedded
        ? {
            refreshing: q.isRefetching,
            onRefresh: () => {
              void q.refetch();
            },
          }
        : {})}
    >
      {!programs ? (
        <PageHeader
          title={t(programs ? "Programs" : directoryConfig[kind].title)}
          description={
            programs
              ? t("Group programs, pricing, and team coverage.")
              : t(
                  {
                    services:
                      "Private appointments, pricing, availability, and team coverage. Group programs are managed under Classes.",
                    branches:
                      "Manage your business locations, schedules, and policies.",
                    customers:
                      "Everyone you book. No account needed — invite them later if they want to self-serve.",
                    workers:
                      "Invite staff (admin access) and workers (booking-facing) — or both.",
                  }[kind],
                )
          }
          actions={
            <>
              {kind === "services" && permits(org, ["MANAGE_INTAKE"], true) ? (
                <Button variant="outline" label={t("Pre-visit questions")} onPress={() => router.push("/intake-forms")} />
              ) : null}
              {kind === "services" && permits(org, ["VIEW_SERVICES"], true) ? (
                <Button
                  variant="secondary"
                  label={t("Categories")}
                  leading={<Tags size={16} color={colors.text} />}
                  onPress={() => router.push("/categories")}
                />
              ) : null}
              {kind === "branches" && permits(org, ["CREATE_BRANCH"], true) ? (
                <Button
                  label={t("Add branch")}
                  leading={<Plus size={16} color="#fff" />}
                  onPress={() => router.push("/branch/new")}
                />
              ) : null}
              {kind === "services" && permits(org, ["CREATE_SERVICE"]) ? (
                <Button
                  label={t(programs ? "New class program" : "Add service")}
                  leading={<Plus size={16} color="#fff" />}
                  onPress={() =>
                    router.push(
                      programs ? "/class-program/new" : "/service/new",
                    )
                  }
                />
              ) : null}
              {kind === "customers" && permits(org, ["CREATE_CUSTOMER"]) ? (
                <Button
                  label={t("Add customer")}
                  leading={<Plus size={16} color="#fff" />}
                  onPress={() => router.push("/customer/new")}
                />
              ) : null}
            </>
          }
        />
      ) : null}
      {!programs ? (<View
        style={{
          gap: 12,
          borderBottomWidth: programs ? 0 : 1,
          borderTopWidth: kind === "services" ? 1 : 0,
          borderColor: colors.border,
          paddingBottom: programs ? 0 : 8,
          paddingTop: kind === "services" ? 12 : 0,
        }}
      >
        {!programs && kind !== "workers" ? (
          <Tabs
            bordered={false}
            value={filter}
            onChange={(value) => {
              setFilter(value);
              setPage(1);
            }}
            items={
              kind === "customers"
                ? [
                    { value: "all" as const, label: t("All") },
                    { value: "linked" as const, label: t("With account") },
                    { value: "guest" as const, label: t("Guests") },
                  ]
                : [
                    { value: "all" as const, label: t("All") },
                    { value: "active" as const, label: t("Active") },
                    { value: "inactive" as const, label: t("Inactive") },
                  ]
            }
          />
        ) : null}
        {!programs && kind === "services" ? (
          <>
            <OptionPicker
              label={t("Category")}
              hideLabel
              disabled={categories.isPending || !!categories.error}
              value={category}
              onChange={(value) => {
                setCategory(value);
                setPage(1);
              }}
              options={[
                { value: "", label: t("Any category") },
                ...(categories.data ?? []).map((c) => ({
                  value: c.id,
                  label: c.name,
                })),
              ]}
            />
            {categories.error ? (
              <ErrorState
                message={errorText(
                  categories.error,
                  t("Unable to load categories."),
                )}
                onRetry={() => {
                  void categories.refetch();
                }}
              />
            ) : null}
          </>
        ) : null}
        {!programs ? (
          <SearchBar
            autoSearch
            label={
              kind === "branches"
                ? t("Search by name, city, state or ZIP…")
                : kind === "customers"
                  ? t("Search name, phone, or email…")
                  : t("Search by service name…")
            }
            value={draft}
            onChange={setDraft}
            onClear={() => {
              setDraft("");
              setSearch("");
              setPage(1);
            }}
            onSearch={() => {
              setSearch(draft.trim());
              setPage(1);
            }}
          />
        ) : null}
      </View>) : null}
      {q.isPending && !data ? <LoadingState /> : null}
      {q.error ? (
        <ErrorState
          message={errorText(q.error, t("Unable to load. Try again."))}
          onRetry={() => {
            void q.refetch();
          }}
        />
      ) : null}
      {kind === "branches" ? (
        [true, false].map((active) => {
          const rows = (data?.items ?? []).filter(
            (row) => row.is_active === active,
          );
          return rows.length ? (
            <View key={String(active)} style={{ gap: 12 }}>
              <Label
                style={{
                  fontFamily: fonts.semibold,
                  fontSize: 12,
                  letterSpacing: 1.2,
                  textTransform: "uppercase",
                  color: colors["text-subtle"],
                }}
              >
                {t(active ? "Active" : "Inactive")}
              </Label>
              <ResponsiveGrid minWidth={280} max={3}>
                {rows.map(renderItem)}
              </ResponsiveGrid>
            </View>
          ) : null;
        })
      ) : kind === "customers" ? (
        data?.items.length ? (
          <View
            style={{
              borderWidth: 1,
              borderColor: colors.border,
              borderRadius: 16,
              overflow: "hidden",
            }}
          >
            {(data.items as CustomerListItem[]).map(
              (customer, index, all) => (
                <CustomerDirectoryRow
                  key={customer.id}
                  customer={customer}
                  alternate={index % 2 === 1}
                  last={index === all.length - 1}
                  onOpen={() =>
                    router.push({
                      pathname: "/record/[kind]/[id]",
                      params: { kind, id: customer.id },
                    })
                  }
                  onRemove={
                    canDirectoryAction(org, kind, "remove", customer.id)
                      ? () =>
                          setTarget({
                            id: customer.id,
                            name: title(customer),
                            is_active: customer.is_active,
                            action: "remove",
                          })
                      : undefined
                  }
                />
              ),
            )}
          </View>
        ) : null
      ) : (
        <ResponsiveGrid minWidth={600} max={kind === "services" ? 2 : 1}>
          {data?.items.map(renderItem)}
        </ResponsiveGrid>
      )}

      {data && !data.items.length ? (
        <EmptyState
          title={t(filtered ? "No results found." : kind==="branches" ? "No branches yet" : kind==="services" ? "No services yet" : "Nothing here yet")}
          description={t(
            filtered
              ? "Try a different search or filter."
              : kind==="branches" ? permits(org,["CREATE_BRANCH"],true) ? "Add your first branch to start setting up services, staff and bookings." : "Branches will appear here when they are added." : kind==="services" ? "Add a service, then set its pricing, workers and branch availability." : "Records will appear here once they are added.",
          )}
        >{!filtered && kind==="branches" && permits(org,["CREATE_BRANCH"],true) ? <Button label={t("Add first branch")} onPress={()=>router.push("/branch/new")} /> : null}</EmptyState>
      ) : null}
      <Pagination
        total={data?.total ?? 0}
        pageSize={pageSize}
        alwaysShow={kind === "customers"}
        pageSizeOptions={kind === "customers" ? [10, 20, 50] : undefined}
        onPageSizeChange={kind === "customers" ? (size) => {setPageSize(size); setPage(1);} : undefined}
        page={q.displayPage}
        hasMore={!!data?.has_more}
        busy={q.isFetching}
        onChange={q.changePage}
        onRefresh={() => {
          void q.refetch();
        }}
      />
      <SheetPresence>
        {target && !denied && targetAllowed ? (
          <DirectoryActions
            key={`${kind}:${target.id}`}
            kind={kind}
            target={target}
            loadError={readError}
            retry={() => void q.refetch()}
            onClose={() => setTarget(null)}
            onEdit={
              kind === "branches" &&
              permits(org, ["UPDATE_BRANCH"]) &&
              (org.branch_scope === null ||
                org.branch_scope.includes(target.id))
                ? () => {
                    setTarget(null);
                    router.push({
                      pathname: "/branch/edit/[id]",
                      params: { id: target.id },
                    });
                  }
                : undefined
            }
            refresh={() => q.refetch({ throwOnError: true })}
          />
        ) : null}
      </SheetPresence>
    </Wrapper>
  );
}
