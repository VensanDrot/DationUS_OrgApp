import { BookingListRow } from "../components/bookings/BookingListRow";
import { BookingManagement } from "../components/bookings/BookingManagement";
import { SheetPresence } from "../components/SheetPresence";
import { bookingCreationPermissions } from "../lib/rebooking";
import { CsvExport } from "../components/CsvExport";
import { LoadingState } from "../components/LoadingState";
import { useEffect, useState } from "react";
import { Pressable, View, useWindowDimensions } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useQueries, useQuery } from "@tanstack/react-query";
import {
  CalendarDays,
  List,
  Plus,
  SlidersHorizontal,
  ChevronDown,
  Check,
} from "lucide-react-native";
import { PageHeader, EmptyState, ErrorState } from "../components/PageElements";
import { SearchBar, Pagination } from "../components/ListControls";
import { Screen, Label, Muted, Card, Button } from "../components/ui";
import { OrganizationGate } from "../components/OrganizationGate";
import { BookingCalendar } from "../components/BookingCalendar";
import { SegmentedControl } from "../components/SegmentedControl";
import { DateField } from "../components/DateField";
import { ResponsiveFields } from "../components/ResponsiveFields";
import { Sheet } from "../components/Sheet";
import {
  bookingListFilters,
  selectedBookingStatuses,
} from "../lib/bookingListFilters";
import { OptionPicker } from "../components/WorkflowControls";
import { api, useSession, errorText } from "../lib/session";
import { useOrganization, permits } from "../lib/organizations";
import { useT } from "../lib/i18n";
import { useTheme } from "../design/theme";
import {
  allCalendarPages,
  localDate,
  validCalendarDate,
  type CalendarWorker,
} from "../lib/bookingCalendar";
import type { Booking } from "../types/booking.types";
import type { Branch, BranchSummary } from "../types/branch.types";
import type { Paginated } from "../types/pagination.types";
const statuses = [
  "ALL",
  "PENDING",
  "CONFIRMED",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
  "NO_SHOW",
];
export default function Bookings() {
  const org = useOrganization((s) => s.organization);
  return (
    <OrganizationGate permissions={["VIEW_BOOKINGS"]}>
      <BookingsContent key={org?.id} />
    </OrganizationGate>
  );
}
function BookingsContent() {
  const t = useT(),
    { colors } = useTheme();
  const user = useSession((s) => s.user)!,
    org = useOrganization((s) => s.organization)!;
  const compact = useWindowDimensions().width < 640;
  const params = useLocalSearchParams<{
    view?: string;
    date?: string;
    branch?: string;
    worker?: string;
    status?: string;
    list_branch?: string;
    from?: string;
    to?: string;
    statuses?: string;
    list_worker?: string;
    service?: string;
    customer_search?: string;
  }>();
  const view = params.view === "list" ? "list" : "calendar";
  const [page, setPage] = useState(1),
    [searchDraft, setSearchDraft] = useState({
      source: params.customer_search ?? "",
      value: params.customer_search ?? "",
    }),
    [filtersOpen, setFiltersOpen] = useState(false),
    [statusOpen, setStatusOpen] = useState(false);
  const from = params.from ?? "",
    to = params.to ?? "";
  const listBranch = params.list_branch || "ALL",
    listWorker = params.list_worker || "ALL",
    serviceId = params.service || "ALL";
  const listStatuses = selectedBookingStatuses(params.statuses);
  const sourceSearch = params.customer_search ?? "";
  const draft =
    searchDraft.source === sourceSearch ? searchDraft.value : sourceSearch;
  const setDraft = (value: string) =>
    setSearchDraft({ source: sourceSearch, value });
  useEffect(() => {
    const timer = setTimeout(() => {
      if (draft.trim() !== (params.customer_search ?? "")) {
        router.setParams({ customer_search: draft.trim() });
        setPage(1);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [draft, params.customer_search]);
  const branches = useQuery({
    queryKey: ["org", org.id, user.id, "booking-branches"],
    queryFn: ({ signal }) =>
      allCalendarPages<BranchSummary>(
        async (page) =>
          (
            await api.get(`/orgs/${org.id}/branches`, {
              params: { page, pageSize: 100, is_active: true },
              signal,
            })
          ).data,
      ),
  });
  const branchId = params.branch || branches.data?.[0]?.id || "";
  const selected = branches.data?.find((b) => b.id === branchId);
  const today = localDate(
    new Date(),
    selected?.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone,
  );
  const date = validCalendarDate(params.date) ? params.date : today;
  const status = statuses.includes(params.status ?? "")
    ? params.status!
    : "ALL";
  const workerId = params.worker || "ALL";
  function update(values: Record<string, string>) {
    setPage(1);
    router.setParams(values);
  }
  const relevantBranches = (branches.data ?? []).filter(
    (b) => branchId === "ALL" || b.id === branchId,
  );
  const workerQueries = useQueries({
    queries: relevantBranches.map((branch) => ({
      queryKey: ["org", org.id, user.id, "booking-calendar-workers", branch.id],
      queryFn: async ({ signal }: { signal: AbortSignal }) =>
        (
          await allCalendarPages<
            Omit<CalendarWorker, "branch_id" | "branch_name" | "timezone">
          >(
            async (page) =>
              (
                await api.get(`/orgs/${org.id}/branches/${branch.id}/workers`, {
                  params: { page, pageSize: 100, status: "active" },
                  signal,
                })
              ).data,
          )
        ).map((w) => ({
          ...w,
          branch_id: branch.id,
          branch_name: branch.name,
          timezone: branch.timezone,
        })),
    })),
  });
  const workers = workerQueries.flatMap((q) => q.data ?? []);
  const details = useQuery({
    queryKey: ["org", org.id, user.id, "calendar-branch", branchId],
    queryFn: async ({ signal }) =>
      (
        await api.get<Branch>(`/orgs/${org.id}/branches/${branchId}`, {
          signal,
        })
      ).data,
    enabled: view === "calendar" && !!branchId && branchId !== "ALL",
  });
  const dateError = !!(
    (from && !validCalendarDate(from)) ||
    (to && !validCalendarDate(to)) ||
    (from && to && from > to)
  );
  const filters =
    view === "calendar"
      ? {
          branch_id: branchId === "ALL" ? undefined : branchId,
          status: status === "ALL" ? undefined : status,
          worker_id: workerId === "ALL" ? undefined : workerId,
          date,
        }
      : bookingListFilters({
          branch: listBranch,
          worker: listWorker,
          service: serviceId,
          from,
          to,
          search: params.customer_search,
          statuses: params.statuses,
        });
  const listServices = useQuery({
    queryKey: ["org", org.id, user.id, "booking-list-services"],
    enabled: view === "list" && permits(org, ["VIEW_SERVICES"]),
    queryFn: ({ signal }) =>
      allCalendarPages<{ id: string; name: string }>(
        async (page) =>
          (
            await api.get(`/orgs/${org.id}/services`, {
              params: { page, pageSize: 100 },
              signal,
            })
          ).data,
      ),
  });
  const listWorkers = useQuery({
    queryKey: ["org", org.id, user.id, "booking-list-workers"],
    enabled: view === "list" && permits(org, ["VIEW_WORKERS"]),
    queryFn: ({ signal }) =>
      allCalendarPages<{
        id: string;
        user: { first_name: string; last_name: string };
      }>(
        async (page) =>
          (
            await api.get(`/orgs/${org.id}/workers`, {
              params: { page, pageSize: 100 },
              signal,
            })
          ).data,
      ),
  });
  const activeFilters = [
    listBranch !== "ALL",
    !!(from || to),
    listWorker !== "ALL",
    serviceId !== "ALL",
    !!params.customer_search,
    listStatuses.length > 0,
  ].filter(Boolean).length;
  const clearFilters = () => {
    setDraft("");
    update({
      list_branch: "ALL",
      from: "",
      to: "",
      list_worker: "ALL",
      service: "ALL",
      customer_search: "",
      statuses: "",
    });
  };
  const q = useQuery({
    queryKey: ["org", org.id, user.id, "bookings", view, filters, page],
    queryFn: async ({ signal }) => {
      const load = async (nextPage: number) =>
        (
          await api.get<Paginated<Booking>>(`/orgs/${org.id}/bookings`, {
            params: {
              ...filters,
              page: nextPage,
              pageSize: view === "calendar" ? 100 : 25,
            },
            signal,
          })
        ).data;
      if (view === "list") return load(page);
      const items = await allCalendarPages(load);
      return {
        items,
        total: items.length,
        page: 1,
        pageSize: items.length,
        has_more: false,
      };
    },
    enabled: view === "calendar" ? !!branchId : !dateError,
    refetchInterval: 15000,
    refetchIntervalInBackground: false,
  });
  const allWorkers = [
    ...new Map(
      workers
        .filter((w) => w.is_active && w.invite_status === "ACCEPTED")
        .map((w) => [
          w.id,
          {
            value: w.id,
            label: `${w.user.first_name} ${w.user.last_name}`.trim(),
          },
        ]),
    ).values(),
  ];
  // Keep historical workers discoverable even if their assignment is inactive now.
  for (const b of q.data?.items ?? [])
    if (!allWorkers.some((w) => w.value === b.worker_id))
      allWorkers.push({ value: b.worker_id, label: b.worker_name_snapshot });
  const listWorkerOptions = [
    ...new Map([
      ...(listWorkers.data ?? []).map(
        (w) =>
          [
            w.id,
            {
              value: w.id,
              label: `${w.user.first_name} ${w.user.last_name}`.trim(),
            },
          ] as const,
      ),
      ...(q.data?.items ?? []).map(
        (b) =>
          [
            b.worker_id,
            { value: b.worker_id, label: b.worker_name_snapshot },
          ] as const,
      ),
    ]).values(),
  ];
  const listServiceOptions = [
    ...new Map([
      ...(listServices.data ?? []).map(
        (s) => [s.id, { value: s.id, label: s.name }] as const,
      ),
      ...(q.data?.items ?? []).map(
        (b) =>
          [
            b.service_id,
            { value: b.service_id, label: b.service_name_snapshot },
          ] as const,
      ),
    ]).values(),
  ];
  const graphLoading =
    workerQueries.some((q) => q.isPending) ||
    (branchId !== "ALL" && details.isPending);
  const failure =
    branches.error ||
    q.error ||
    (view === "calendar"
      ? workerQueries.find((q) => q.error)?.error || details.error
      : undefined);
  const refresh = () => {
    void branches.refetch();
    if (view === "calendar" ? !!branchId : !dateError) void q.refetch();
    for (const workerQuery of workerQueries) void workerQuery.refetch();
    if (view === "calendar" && branchId && branchId !== "ALL")
      void details.refetch();
  };
  const ranges =
    details.data?.opening_hours?.[
      String(new Date(date + "T12:00:00Z").getUTCDay())
    ] ?? [];
  const openingStart = ranges.length
    ? Math.min(
        ...ranges.map(
          (r) => Number(r.start.slice(0, 2)) * 60 + Number(r.start.slice(3, 5)),
        ),
      )
    : undefined;
  function openBooking(b: Booking) {
    router.push(
      b.class_session_id
        ? { pathname: "/class/[id]", params: { id: b.class_session_id } }
        : { pathname: "/booking/[id]", params: { id: b.id } },
    );
  }
  return (
    <Screen
      refreshing={
        q.isRefetching ||
        branches.isRefetching ||
        workerQueries.some((query) => query.isRefetching) ||
        details.isRefetching
      }
      onRefresh={refresh}
    >
      <PageHeader
        title={t("Bookings")}
        description={t("Schedule appointments across branches and workers.")}
        actions={
          <>
            {permits(org, [
              "CREATE_BOOKING",
              "VIEW_BRANCHES",
              "VIEW_SERVICES",
              "VIEW_CUSTOMERS",
            ]) && (
              <Button
                style={compact ? { width: "100%" } : undefined}
                label={t("Add booking")}
                leading={<Plus size={16} color="#fff" />}
                onPress={() => router.push({pathname:"/booking/new",params:{...(view === "calendar" && branchId !== "ALL" ? {branch:branchId,date} : view === "list" && listBranch !== "ALL" ? {branch:listBranch} : {})}})}
              />
            )}
          </>
        }
      />
      <View
        style={{
          gap: 12,
          paddingVertical: 12,
          borderTopWidth: 1,
          borderBottomWidth: 1,
          borderColor: colors.border,
        }}
      >
        {view === "calendar" ? (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
            <View style={{ flexGrow: 1, flexBasis: compact ? "100%" : 220 }}>
              <OptionPicker
                label={t("Branch")}
                value={branchId}
                onChange={(value) => update({ branch: value, worker: "ALL" })}
                options={[
                  { value: "ALL", label: t("All branches") },
                  ...(branches.data ?? []).map((b) => ({
                    value: b.id,
                    label: b.name,
                  })),
                ]}
              />
            </View>
            {view === "calendar" && (
              <View style={{ flexGrow: 1, flexBasis: compact ? "100%" : 180 }}>
                <DateField
                  label={t("Date")}
                  value={date}
                  onChange={(value) => update({ date: value })}
                />
              </View>
            )}
            <View style={{ flexGrow: 1, flexBasis: compact ? "100%" : 150 }}>
              <OptionPicker
                label={t("Status")}
                value={status}
                onChange={(value) => update({ status: value })}
                options={statuses.map((value) => ({
                  value,
                  label: t(value === "ALL" ? "All statuses" : value),
                }))}
              />
            </View>
            <View style={{ flexGrow: 1, flexBasis: compact ? "100%" : 200 }}>
              <OptionPicker
                label={t("Worker")}
                value={workerId}
                onChange={(value) => update({ worker: value })}
                options={[
                  { value: "ALL", label: t("All workers") },
                  ...allWorkers,
                ]}
              />
            </View>
          </View>
        ) : null}
        <SegmentedControl
          label={t("Booking display")}
          value={view}
          onChange={(value) => update({ view: value })}
          options={[
            {
              value: "calendar",
              label: t("Calendar"),
              icon: <CalendarDays size={16} color={colors.text} />,
            },
            {
              value: "list",
              label: t("List"),
              icon: <List size={16} color={colors.text} />,
            },
          ]}
        />
      </View>
      {view === "list" && (
        <View style={{ gap: 12 }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("Filters")}
            accessibilityState={{ expanded: filtersOpen }}
            onPress={() => setFiltersOpen(!filtersOpen)}
            style={{
              minHeight: 44,
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              padding: 12,
              borderWidth: 1,
              borderColor: colors.border,
              borderRadius: 12,
              backgroundColor: colors.surface,
            }}
          >
            <SlidersHorizontal size={16} color={colors["text-muted"]} />
            <Label style={{ fontWeight: "600" }}>{t("Filters")}</Label>
            <Muted style={{ marginLeft: "auto", fontSize: 12 }}>
              {activeFilters
                ? t("{count} active", { count: activeFilters })
                : t("All bookings")}
            </Muted>
            <ChevronDown
              size={16}
              color={colors["text-muted"]}
              style={{
                transform: [{ rotate: filtersOpen ? "180deg" : "0deg" }],
              }}
            />
          </Pressable>
          {filtersOpen ? (
            <Card>
              <ResponsiveFields columns={5}>
                <OptionPicker
                  label={t("Branch")}
                  value={listBranch}
                  onChange={(value) => update({ list_branch: value })}
                  options={[
                    { value: "ALL", label: t("All branches") },
                    ...(branches.data ?? []).map((b) => ({
                      value: b.id,
                      label: b.name,
                    })),
                  ]}
                />
                <DateField
                  label={t("From")}
                  value={from}
                  onChange={(value) => update({ from: value })}
                />
                <DateField
                  label={t("To")}
                  value={to}
                  onChange={(value) => update({ to: value })}
                />
                <OptionPicker
                  label={t("Worker")}
                  value={listWorker}
                  onChange={(value) => update({ list_worker: value })}
                  options={[
                    { value: "ALL", label: t("All workers") },
                    ...listWorkerOptions,
                  ]}
                />
                <OptionPicker
                  label={t("Service")}
                  value={serviceId}
                  onChange={(value) => update({ service: value })}
                  options={[
                    { value: "ALL", label: t("All services") },
                    ...listServiceOptions,
                  ]}
                />
              </ResponsiveFields>
              <ResponsiveFields>
                <View style={{ gap: 6 }}>
                  <Muted>{t("Customer")}</Muted>
                  <SearchBar
                    label={t("Search by name, phone, or email…")}
                    value={draft}
                    onChange={setDraft}
                    autoSearch
                    onSearch={() => update({ customer_search: draft.trim() })}
                  />
                </View>
                <View style={{ gap: 6 }}>
                  <Muted>{t("Status")}</Muted>
                  <Button
                    variant="outline"
                    label={
                      listStatuses.length
                        ? listStatuses.map((value) => t(value)).join(", ")
                        : t("All statuses")
                    }
                    onPress={() => setStatusOpen(true)}
                  />
                </View>
              </ResponsiveFields>
              {dateError ? (
                <Label
                  accessibilityRole="alert"
                  style={{ color: colors.danger }}
                >
                  {t("Choose valid dates with the end on or after the start.")}
                </Label>
              ) : null}
              {listWorkers.isError || listServices.isError ? (
                <ErrorState
                  message={t("Some filter options could not be loaded.")}
                  onRetry={() => {
                    if (listWorkers.isError) void listWorkers.refetch();
                    if (listServices.isError) void listServices.refetch();
                  }}
                />
              ) : null}
              <View style={{ flexDirection: "row", gap: 8 }}>
                <View style={{ flex: 1 }}>
                  <Button
                    variant="secondary"
                    label={t("Clear")}
                    disabled={!activeFilters}
                    onPress={clearFilters}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <CsvExport
                    name="bookings"
                    disabled={dateError || q.isPending}
                    load={async () =>
                      (
                        await api.get<string>(
                          `/orgs/${org.id}/bookings/export`,
                          { params: filters, responseType: "text" },
                        )
                      ).data
                    }
                  />
                </View>
              </View>
            </Card>
          ) : null}
          <SheetPresence>{statusOpen ? (
            <Sheet title={t("Status")} onClose={() => setStatusOpen(false)}>
              <Button
                variant="ghost"
                label={t("All statuses")}
                onPress={() => update({ statuses: "" })}
              />
              {statuses
                .filter((value) => value !== "ALL")
                .map((value) => (
                  <Pressable
                    key={value}
                    accessibilityRole="checkbox"
                    accessibilityState={{
                      checked: listStatuses.includes(value),
                    }}
                    onPress={() =>
                      update({
                        statuses: (listStatuses.includes(value)
                          ? listStatuses.filter((s) => s !== value)
                          : [...listStatuses, value]
                        ).join(","),
                      })
                    }
                    style={{
                      minHeight: 48,
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 12,
                    }}
                  >
                    <View
                      style={{
                        width: 24,
                        height: 24,
                        borderWidth: 1,
                        borderRadius: 6,
                        borderColor: colors.border,
                        backgroundColor: listStatuses.includes(value)
                          ? colors.brand
                          : colors.surface,
                      }}
                    >
                      {listStatuses.includes(value) ? (
                        <Check size={22} color="#fff" />
                      ) : null}
                    </View>
                    <Label>{t(value)}</Label>
                  </Pressable>
                ))}
              <Button label={t("Done")} onPress={() => setStatusOpen(false)} />
            </Sheet>
          ) : null}</SheetPresence>
        </View>
      )}
      {failure ? (
        <ErrorState
          message={errorText(failure, t("Unable to load. Try again."))}
          onRetry={refresh}
        />
      ) : branches.isPending ||
        (q.isPending && (view === "calendar" ? !!branchId : !dateError)) ||
        (view === "calendar" && branchId && graphLoading) ? (
        <LoadingState />
      ) : view === "calendar" && !branchId ? (
        <EmptyState title={t("No branches available")} />
      ) : view === "calendar" ? (
        <BookingCalendar
          key={`${org.id}:${date}:${branchId}:${workerId}`}
          date={date}
          bookings={q.data?.items ?? []}
          workers={workers.filter(
            (w) => workerId === "ALL" || w.id === workerId,
          )}
          groupByBranch={branchId === "ALL"}
          openingStart={openingStart}
          onSelect={openBooking}
        />
      ) : !dateError ? (
        <>
          <View style={{gap: 12}}>{q.data?.items.map((booking) => (
            <BookingListRow key={booking.id} booking={booking} actions={<BookingManagement compact booking={booking} refreshing={q.isFetching} loadError={!!q.error} reload={() => q.refetch({throwOnError: true})}
              onDetails={() => router.push({pathname: "/booking/[id]", params: {id: booking.id}})}
              onRebook={!booking.class_session_id && permits(org, bookingCreationPermissions) ? () => router.push({pathname: "/booking/new", params: {rebook: booking.id}}) : undefined}
            />} />
          ))}</View>
          {q.data && !q.data.items.length && (
            <EmptyState
              title={t("No bookings match")}
              description={t(
                "Adjust the reporting filters or create a new appointment.",
              )}
            />
          )}
          <Pagination
        total={q.data?.total ?? 0}
        pageSize={25}
            page={page}
            hasMore={!!q.data?.has_more}
            busy={q.isFetching}
            onChange={setPage}
            onRefresh={refresh}
          />
        </>
      ) : null}
    </Screen>
  );
}
