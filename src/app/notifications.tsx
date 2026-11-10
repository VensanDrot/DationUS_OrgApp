import { AttentionNotifications } from "../components/AttentionNotifications";
import { useRef, useState } from "react";
import { Redirect, router, useLocalSearchParams } from "expo-router";
import { notificationDestination } from "../lib/notificationDestination";
import { refreshTeamAccess } from "../lib/team/refreshAccess";
import { requestLeave } from "../lib/unsavedChanges";
import { actionDestination } from "../lib/actionDestination";
import { useOrganization } from "../lib/organizations";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { Screen } from "../components/ui";
import { NotificationFeed } from "../components/NotificationFeed";
import { api, errorText, useSession } from "../lib/session";
import { usePreferences } from "../lib/preferences";
import { useT } from "../lib/i18n";
import type {
  AppNotification,
  NotificationList,
} from "../types/notification.types";
export default function Page() {
  const user = useSession((s) => s.user);
  if (!user) return <Redirect href="/login" />;
  if (user.legal?.acceptance_required)
    return <Redirect href="/legal-acceptance" />;
  return <Notifications key={user.id} userId={user.id} />;
}
function Notifications({ userId }: { userId: string }) {
  const t = useT();
  const locale = usePreferences((s) => s.locale);
  const cache = useQueryClient();
  const params = useLocalSearchParams<{ filter?: string }>();
  const filter = params.filter === "unread" ? "unread" : "all";
  const setFilter = (value: "all" | "unread") =>
    router.setParams({ filter: value });
  const [busy, setBusy] = useState(false);
  const marking = useRef(false);
  const opening = useRef(false);
  const [lastUnreadCount, setLastUnreadCount] = useState(0);
  const [error, setError] = useState("");
  const q = useInfiniteQuery({
    queryKey: ["notifications", userId, filter, locale],
    initialPageParam: 1,
    queryFn: async ({ signal, pageParam }) =>
      (
        await api.get<NotificationList>("/notifications", {
          params: {
            page: pageParam,
            pageSize: 20,
            unread_only: filter === "unread",
          },
          signal,
        })
      ).data,
    getNextPageParam: (last) => (last.has_more ? last.page + 1 : undefined),
  });
  const errorStatus = (q.error as { response?: { status?: number } } | null)?.response?.status;
  const accessDenied = errorStatus === 401 || errorStatus === 403;
  const data = accessDenied ? undefined : q.data;
  const unreadCount = data?.pages[0]?.unread_count;
  if (unreadCount !== undefined && unreadCount !== lastUnreadCount)
    setLastUnreadCount(unreadCount);
  async function mark(id?: string) {
    if (marking.current) return false;
    marking.current = true;
    setBusy(true);
    setError("");
    try {
      await api.post(
        id
          ? `/notifications/${encodeURIComponent(id)}/read`
          : "/notifications/read-all",
        {},
      );
      await cache.invalidateQueries({ queryKey: ["notifications", userId] });
      return true;
    } catch (e) {
      setError(
        errorText(
          e,
          t("Could not mark notifications as read. Please try again."),
        ),
      );
      return false;
    } finally {
      marking.current = false;
      setBusy(false);
    }
  }
  async function openNotification(item: AppNotification) {
    if (opening.current || marking.current) return;
    opening.current = true;
    setError("");
    try {
      if (item.action_url && actionDestination(item.action_url) === "/team") {
        setBusy(true);
        await refreshTeamAccess();
      }
      if (useSession.getState().user?.id !== userId) return;
      const target = notificationDestination(item, useOrganization.getState());
      if (target.error) {
        setError(t(target.error));
        return;
      }
      if (
        item.type !== "CUSTOMER_LINK_REQUEST" &&
        !item.read_at &&
        !item.id.startsWith("invite-")
      ) {
        if (!(await mark(item.id))) return;
      }
      if (useSession.getState().user?.id !== userId || !target.destination)
        return;
      requestLeave(() => {
        if (useSession.getState().user?.id !== userId) return;
        const access = useOrganization.getState();
        const latest = notificationDestination(item, access);
        if (latest.error) {
          setError(t(latest.error));
          return;
        }
        if (latest.organization) access.select(latest.organization);
        if (latest.worker) access.selectWorker(latest.worker);
        if (latest.destination) router.push(latest.destination);
      });
    } catch (e) {
      setError(errorText(e, t("Unable to load. Try again.")));
    } finally {
      opening.current = false;
      setBusy(false);
    }
  }
  return (
    <Screen
      refreshing={q.isRefetching}
      onRefresh={() => {
        if (!busy) void q.refetch();
      }}
      maxWidth={768}
      onScroll={({
        nativeEvent: { layoutMeasurement, contentOffset, contentSize },
      }) => {
        if (
          layoutMeasurement.height + contentOffset.y >=
            contentSize.height - 200 &&
          q.hasNextPage &&
          !q.isFetching && !q.isError
        )
          void q.fetchNextPage();
      }}
    >
      <NotificationFeed
        attention={<AttentionNotifications />}
        items={[
          ...new Map(
            (data?.pages.flatMap((p) => p.items) ?? []).map((item) => [
              item.id,
              item,
            ]),
          ).values(),
        ]}
        unreadCount={accessDenied ? 0 : unreadCount ?? lastUnreadCount}
        filter={filter}
        onFilter={setFilter}
        onOpen={openNotification}
        loading={q.isPending}
        hasLoadedData={data !== undefined}
        error={
          q.error
            ? errorText(q.error, t("Notifications couldn't be loaded"))
            : undefined
        }
        mutationError={error}
        busy={busy}
        onRead={(id) => {
          void mark(id);
        }}
        onRefresh={() => {
          if (!q.isFetching) void (q.isFetchNextPageError && !accessDenied ? q.fetchNextPage() : q.refetch());
        }}
        hasMore={!!data && !!q.hasNextPage}
        fetchingMore={q.isFetchingNextPage}
        onMore={() => {
          if (!q.isFetching) void q.fetchNextPage();
        }}
      />
    </Screen>
  );
}
