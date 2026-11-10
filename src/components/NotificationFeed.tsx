import { LoadingState } from "./LoadingState";
import { TabPanel } from "./TabPanel";
import type { ReactNode } from "react";
import { View, Pressable, Image, ActivityIndicator } from "react-native";
import {
  Bell,
  CheckCheck,
  Mail,
  UserPlus,
  CheckCircle2,
  XCircle,
  Share2,
} from "lucide-react-native";
import { PageHeader, EmptyState, ErrorState, Tabs } from "./PageElements";
import { Label, Button } from "./ui";
import { fonts, useTheme } from "../design/theme";
import { useT } from "../lib/i18n";
import { usePreferences } from "../lib/preferences";
import {
  localizedNotification,
  notificationTime,
} from "../lib/notificationText";
import type { AppNotification } from "../types/notification.types";
const icons = {
  STAFF_BOOKING_UPDATED: Bell,
  STAFF_ACCESS_CHANGED: Bell,
  INVITE_RECEIVED: Mail,
  INVITE_ACCEPTED: CheckCircle2,
  INVITE_DECLINED: XCircle,
  MEMBER_JOINED: UserPlus,
  WORKER_JOINED: UserPlus,
  CUSTOMER_LINK_REQUEST: UserPlus,
  CUSTOMER_CONTACTS_SHARED: Share2,
};
export function NotificationFeed({
  attention,
  items,
  unreadCount,
  filter,
  onFilter,
  onOpen,
  loading,
  hasLoadedData = false,
  error,
  mutationError,
  busy,
  onRead,
  onRefresh,
  hasMore,
  fetchingMore,
  onMore,
}: {
  attention?: ReactNode;
  items: AppNotification[];
  unreadCount: number;
  filter: "all" | "unread";
  onFilter: (value: "all" | "unread") => void;
  onOpen?: (item: AppNotification) => void;
  loading: boolean;
  hasLoadedData?: boolean;
  error?: string;
  mutationError?: string;
  busy: boolean;
  onRead: (id?: string) => void;
  onRefresh: () => void;
  hasMore: boolean;
  fetchingMore: boolean;
  onMore: () => void;
}) {
  const t = useT();
  const { colors, dark } = useTheme();
  const locale = usePreferences((s) => s.locale);
  const filtered = items.filter((n) => filter !== "unread" || !n.read_at);
  return (
    <>
      <PageHeader
        title={t("Notifications")}
        description={t("Everything that happened involving you.")}
        actions={
          unreadCount > 0 ? (
            <Button
              secondary
              size="sm"
              label={t("Mark all read")}
              leading={<CheckCheck size={14} color={colors.text} />}
              loading={busy}
              onPress={() => onRead()}
            />
          ) : undefined
        }
      />
      {attention}
      {mutationError ? (
        <Label accessibilityRole="alert" style={{ color: colors.danger }}>
          {mutationError}
        </Label>
      ) : null}
      <Tabs
        value={filter}
        onChange={onFilter}
        items={[
          { value: "all", label: t("All") },
          { value: "unread", label: t("Unread"), count: unreadCount },
        ]}
      />
      <TabPanel value={filter}>
        {loading ? (
          <LoadingState rows={4} />
        ) : error && !hasLoadedData ? (
          <ErrorState message={error} onRetry={onRefresh} />
        ) : !filtered.length ? (
          <View style={{ paddingVertical: 32 }}>
            <EmptyState
              title={t(
                filter === "unread" ? "All caught up" : "No notifications yet",
              )}
              description={t(
                filter === "unread"
                  ? "You've read everything. Anything new will show up here."
                  : "You'll see invites, updates, and team activity here.",
              )}
              icon={
                filter === "unread" ? (
                  <CheckCheck size={24} color={colors["text-subtle"]} />
                ) : (
                  <Bell size={24} color={colors["text-subtle"]} />
                )
              }
            />
          </View>
        ) : (
          <View style={{ gap: 8 }}>
            {filtered.map((item) => {
              const n = localizedNotification(item, locale);
              const Icon = icons[n.type] ?? Bell;
              const unread = !n.read_at;
              const tone =
                {
                  STAFF_BOOKING_UPDATED: colors.brand,
                  STAFF_ACCESS_CHANGED: colors.brand,
                  INVITE_RECEIVED: "#f59e0b",
                  INVITE_ACCEPTED: "#10b981",
                  INVITE_DECLINED: "#94a3b8",
                  MEMBER_JOINED: colors.brand,
                  WORKER_JOINED: colors.brand,
                  CUSTOMER_LINK_REQUEST: "#0ea5e9",
                  CUSTOMER_CONTACTS_SHARED: "#8b5cf6",
                }[n.type] ?? colors.brand;
              return (
                <View
                  key={n.id}
                  style={{
                    flexDirection: "row",
                    gap: 12,
                    padding: 16,
                    borderRadius: 16,
                    borderWidth: 1,
                    borderColor: colors.border,
                    backgroundColor: colors.surface,
                  }}
                >
                  <View style={{ width: 40, height: 40 }}>
                    {n.actor?.avatar_url ? (
                      <Image
                        source={{ uri: n.actor.avatar_url }}
                        style={{ width: 40, height: 40, borderRadius: 12 }}
                      />
                    ) : (
                      <View
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: 12,
                          backgroundColor: tone + (dark ? "22" : "15"),
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Icon size={20} color={tone} />
                      </View>
                    )}
                    {unread ? (
                      <View
                        style={{
                          position: "absolute",
                          top: -2,
                          right: -2,
                          width: 10,
                          height: 10,
                          borderRadius: 5,
                          backgroundColor: colors.brand,
                          borderWidth: 2,
                          borderColor: colors.surface,
                        }}
                      />
                    ) : null}
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={n.title}
                    disabled={!onOpen || busy}
                    onPress={() => onOpen?.(item)}
                    style={{ flex: 1, minWidth: 0, gap: 4 }}
                  >
                    <Label
                      style={{
                        fontFamily: unread ? fonts.semibold : fonts.regular,
                        fontSize: 14,
                        lineHeight: 20,
                      }}
                    >
                      {n.title}
                    </Label>
                    {n.body ? (
                      <Label
                        style={{
                          color: colors["text-muted"],
                          fontSize: 14,
                          lineHeight: 20,
                        }}
                      >
                        {n.body}
                      </Label>
                    ) : null}
                    <Label
                      style={{
                        color: colors["text-subtle"],
                        fontSize: 12,
                        lineHeight: 18,
                        marginTop: 4,
                      }}
                    >
                      {notificationTime(n.created_at, locale)}
                      {n.organization ? ` · ${n.organization.name}` : ""}
                    </Label>
                    {n.type === "CUSTOMER_LINK_REQUEST" && n.action_url ? (
                      <Label
                        style={{
                          color: colors.brand,
                          fontFamily: fonts.semibold,
                        }}
                      >
                        {t("Review request")}
                      </Label>
                    ) : null}
                  </Pressable>
                  {unread && !n.id.startsWith("invite-") ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={t("Mark as read")}
                      disabled={busy}
                      onPress={() => onRead(n.id)}
                      hitSlop={10}
                      style={{ padding: 4, opacity: busy ? 0.5 : 1 }}
                    >
                      <CheckCheck size={16} color={colors["text-subtle"]} />
                    </Pressable>
                  ) : null}
                </View>
              );
            })}
          </View>
        )}
      </TabPanel>
      {!loading && error && hasLoadedData ? (
        <ErrorState message={error} onRetry={onRefresh} />
      ) : loading || error ? null : fetchingMore ? (
        <ActivityIndicator color={colors.brand} />
      ) : hasMore ? (
        <Button
          variant="ghost"
          size="sm"
          label={t("Load more")}
          onPress={onMore}
        />
      ) : filtered.length ? (
        <Label
          style={{
            textAlign: "center",
            fontSize: 12,
            color: colors["text-subtle"],
          }}
        >
          {t("You've reached the end")}
        </Label>
      ) : null}
    </>
  );
}
