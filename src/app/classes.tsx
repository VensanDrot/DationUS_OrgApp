import { usePaginatedQuery } from "../hooks/usePaginatedQuery";
import { View, Pressable } from "react-native";
import {
  CalendarDays,
  List,
  UsersRound,
  Plus,
} from "lucide-react-native";
import { useTheme } from "../design/theme";
import { SegmentedControl } from "../components/SegmentedControl";
import { ClassCalendar } from "../components/ClassCalendar";
import {
  ClassScheduler,
  EnrollmentDirectory,
} from "../components/ClassManagement";
import { StatusBadge } from "../components/StatusBadge";
import { LoadingState } from "../components/LoadingState";
import { Directory } from "../components/Directory";
import {
  PageHeader,
  EmptyState,
  ErrorState,
  Tabs,
} from "../components/PageElements";
import { Pagination } from "../components/ListControls";
import { useState } from "react";
import { requestLeave } from "../lib/unsavedChanges";
import { useQueryClient } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import { OrganizationGate } from "../components/OrganizationGate";
import { Screen, Card, Label, Muted, Button } from "../components/ui";
import { api, errorText, useSession } from "../lib/session";
import { useOrganization, permits } from "../lib/organizations";
import { usePreferences } from "../lib/preferences";
import { useT } from "../lib/i18n";
import type { ClassSessionList } from "../types/class-session.types";
export default function Page() {
  return (
    <OrganizationGate permissions={["VIEW_BOOKINGS"]}>
      <Classes />
    </OrganizationGate>
  );
}
function Classes() {
  const t = useT();
  const { colors } = useTheme();
  const locale = usePreferences((s) => s.locale);
  const org = useOrganization((s) => s.organization)!;
  const user = useSession((s) => s.user)!;
  const cache = useQueryClient();
  const refresh = () => {
    void cache.refetchQueries({ queryKey: ["org", org.id], type: "active" });
  };
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [view, setView] = useState("calendar");
  const params = useLocalSearchParams<{ view?: string }>();
  const [tab, setTab] = useState(
    params.view === "programs" ? "programs" : "sessions",
  );
  const programs = tab === "programs" && permits(org, ["VIEW_SERVICES"]);
  const q = usePaginatedQuery({
    enabled: tab === "sessions" && view === "list",
    queryKey: ["org", org.id, user.id, "classes", page],
    queryFn: async ({ signal }) =>
      (
        await api.get<ClassSessionList>(`/orgs/${org.id}/class-sessions`, {
          params: {
            page,
            page_size: 30,
            status: "SCHEDULED",
          },
          signal,
        })
      ).data,
  }, page, setPage, ["org", org.id, user.id, "classes"]);
  const status = (q.error as { response?: { status?: number } } | null)?.response?.status;
  const visible = status !== 401 && status !== 403;
  return (
    <Screen
      refreshing={q.isRefetching}
      onRefresh={
        programs
          ? undefined
          : () => {
              refresh();
            }
      }
    >
      <PageHeader
        title={t("Classes")}
        description={t(
          "Create independent class programs, publish their timetables, manage attendance, and track course or membership payments.",
        )}
        actions={
          !scheduleOpen &&
          (programs
            ? permits(org, ["CREATE_SERVICE"])
            : permits(org, ["CREATE_BOOKING"])) ? (
            <Button
              label={t(programs ? "New program" : "Schedule classes")}
              leading={programs ? <Plus size={16} color="#fff" /> : <CalendarDays size={16} color="#fff" />}
              onPress={() =>
                programs
                  ? router.push("/class-program/new")
                  : setScheduleOpen(true)
              }
            />
          ) : undefined
        }
      />
      {!scheduleOpen &&
      (permits(org, ["VIEW_SERVICES"]) || permits(org, ["VIEW_BILLING"])) ? (
        <Tabs
          value={tab}
          onChange={(value) => requestLeave(() => setTab(value))}
          items={[
            {
              value: "sessions",
              label: t("Calendar"),
              icon: (
                <CalendarDays
                  size={16}
                  color={
                    tab === "sessions" ? colors.text : colors["text-subtle"]
                  }
                />
              ),
            },
            ...(permits(org, ["VIEW_SERVICES"])
              ? [
                  {
                    value: "programs",
                    label: t("Programs"),
                    icon: (
                      <UsersRound
                        size={16}
                        color={
                          tab === "programs"
                            ? colors.text
                            : colors["text-subtle"]
                        }
                      />
                    ),
                  },
                ]
              : []),
            ...(permits(org, ["VIEW_BILLING"])
              ? [
                  {
                    value: "enrollments",
                    label: t("Enrollments"),
                    icon: (
                      <UsersRound
                        size={16}
                        color={
                          tab === "enrollments"
                            ? colors.text
                            : colors["text-subtle"]
                        }
                      />
                    ),
                  },
                ]
              : []),
          ]}
        />
      ) : null}
      {scheduleOpen ? (
        <ClassScheduler
          embedded
          onClose={() => {
            setScheduleOpen(false);
            setTab("sessions");
          }}
        />
      ) : tab === "enrollments" && permits(org, ["VIEW_BILLING"]) ? (
        <EnrollmentDirectory />
      ) : programs ? (
        <Directory kind="services" programs embedded />
      ) : (
        <>
          <View style={{ gap: 4 }}>
            <Label style={{ fontSize: 20, fontWeight: "700" }}>
              {t("Class calendar")}
            </Label>
            <Muted style={{ fontSize: 14 }}>
              {t(
                "Select a class to see its roster and details. Use the menu only when you need to move or cancel it.",
              )}
            </Muted>
            <View style={{ alignSelf: "flex-start", minWidth: 230 }}>
              <SegmentedControl
                label={t("Calendar display")}
                value={view}
                onChange={setView}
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
          </View>
          {view === "calendar" ? (
            <ClassCalendar status="SCHEDULED" onMore={() => setView("list")} />
          ) : (
            <>
              {q.isPending ? <LoadingState /> : null}
              {q.error ? (
                <ErrorState
                  message={errorText(q.error, t("Unable to load. Try again."))}
                  onRetry={() => {
                    refresh();
                  }}
                />
              ) : null}
              {visible ? q.data?.items.map((s) => (
                <Pressable
                  key={s.id}
                  accessibilityRole="button"
                  disabled={!!q.error}
                  onPress={() => !q.error &&
                    router.push({
                      pathname: "/class/[id]",
                      params: { id: s.id },
                    })
                  }
                >
                  <Card style={{ padding: 16, gap: 8 }}>
                    <View
                      style={{
                        flexDirection: "row",
                        flexWrap: "wrap",
                        gap: 8,
                        alignItems: "center",
                      }}
                    >
                      <Label
                        style={{
                          fontSize: 16,
                          fontWeight: "700",
                          flexShrink: 1,
                        }}
                      >
                        {s.service_name_snapshot}
                      </Label>
                      {!s.minimum_met && s.status === "SCHEDULED" ? (
                        <Muted style={{ fontSize: 12, color: colors.warning }}>
                          {t("Needs {{count}} more", {
                            count: Math.max(
                              0,
                              s.minimum_attendees - s.booked_spots,
                            ),
                          })}
                        </Muted>
                      ) : null}
                      {s.status !== "SCHEDULED" ? (
                        <StatusBadge status={s.status} />
                      ) : null}
                    </View>
                    <Muted style={{ fontSize: 14 }}>
                      {new Intl.DateTimeFormat(locale, {
                        dateStyle: "medium",
                        timeStyle: "short",
                        timeZone: s.branch.timezone,
                      }).format(new Date(s.starts_at))}{" "}
                      · {s.branch.name}
                    </Muted>
                    <View
                      style={{
                        backgroundColor: colors["surface-muted"],
                        borderRadius: 12,
                        padding: 12,
                        alignSelf: "flex-start",
                      }}
                    >
                      <Label style={{ fontSize: 14, fontWeight: "700" }}>
                        {s.booked_spots}/{s.capacity}
                      </Label>
                      <Muted style={{ fontSize: 12 }}>{t("reserved")}</Muted>
                    </View>
                  </Card>
                </Pressable>
              )) : null}
              {!q.error && q.data && !q.data.items.length ? (
                <EmptyState title={t("No classes found.")} />
              ) : null}
              <Pagination
                page={q.displayPage}
                hasMore={!!q.data && q.displayPage * q.data.page_size < q.data.total}
                busy={q.isFetching}
                onChange={q.changePage}
                onRefresh={() => {
                  refresh();
                }}
              />
            </>
          )}
        </>
      )}
    </Screen>
  );
}
