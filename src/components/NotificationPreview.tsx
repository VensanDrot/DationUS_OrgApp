import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  View,
} from "react-native";
import { router } from "expo-router";
import { Bell, Check, CheckCheck, X } from "lucide-react-native";
import { useQueryClient } from "@tanstack/react-query";
import { useNotificationPreview } from "../hooks/useNotificationPreview";
import { useAttentionItems } from "../hooks/useAttentionItems";
import { AttentionNotifications } from "./AttentionNotifications";
import { Label, Button } from "./ui";
import { useTheme, fonts } from "../design/theme";
import { useT } from "../lib/i18n";
import { usePreferences } from "../lib/preferences";
import { api, errorText, useSession } from "../lib/session";
import { useOrganization } from "../lib/organizations";
import { notificationDestination } from "../lib/notificationDestination";
import { refreshTeamAccess } from "../lib/team/refreshAccess";
import { actionDestination } from "../lib/actionDestination";
import {
  localizedNotification,
  notificationTime,
} from "../lib/notificationText";
import type { AppNotification } from "../types/notification.types";

export function NotificationPreview({
  onClose,
  onNavigate,
}: {
  onClose: () => void;
  onNavigate: (action: () => void) => void;
}) {
  const t = useT(),
    { colors } = useTheme();
  const locale = usePreferences((s) => s.locale);
  const userId = useSession((s) => s.user?.id);
  const q = useNotificationPreview(),
    attention = useAttentionItems();
  const cache = useQueryClient();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const flight = useRef(false);
  const opening = useRef(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  async function mark(id?: string) {
    if (flight.current || !userId || useSession.getState().user?.id !== userId)
      return false;
    flight.current = true;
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
      flight.current = false;
      setBusy(false);
    }
  }
  async function open(item: AppNotification) {
    if (flight.current || opening.current) return;
    opening.current = true;
    try {
      if (item.action_url && actionDestination(item.action_url) === "/team") {
        setBusy(true);
        await refreshTeamAccess();
      }
      if (!mounted.current || useSession.getState().user?.id !== userId) return;
      const target = notificationDestination(item, useOrganization.getState());
      if (target.error) {
        setError(t(target.error));
        return;
      }
      const shouldMark =
        item.type !== "CUSTOMER_LINK_REQUEST" &&
        !item.read_at &&
        !item.id.startsWith("invite-");
      if (shouldMark && !(await mark(item.id))) return;
      if (
        !mounted.current ||
        useSession.getState().user?.id !== userId ||
        !target.destination
      )
        return;
      onNavigate(() => {
        if (useSession.getState().user?.id !== userId) return;
        const access = useOrganization.getState();
        const latest = notificationDestination(item, access);
        if (latest.error || !latest.destination) {
          router.push("/notifications");
          return;
        }
        if (latest.organization) access.select(latest.organization);
        if (latest.worker) access.selectWorker(latest.worker);
        router.push(latest.destination);
      });
    } catch (e) {
      setError(errorText(e, t("Unable to load. Try again.")));
    } finally {
      opening.current = false;
      setBusy(false);
    }
  }
  const unread = q.data?.unread_count ?? 0;
  const items = q.data?.items ?? [];
  return (
    <View style={{ flexShrink: 1 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          paddingHorizontal: 16,
          paddingVertical: 8,
          borderBottomWidth: 1,
          borderColor: colors.border,
        }}
      >
        <Label
          accessibilityRole="header"
          style={{ flex: 1, fontFamily: fonts.semibold }}
        >
          {t("Notifications")}
        </Label>
        {unread > 0 ? (
          <Button
            variant="ghost"
            size="sm"
            label={t("Mark all read")}
            leading={<CheckCheck size={14} color={colors.brand} />}
            loading={busy}
            onPress={() => {
              void mark();
            }}
          />
        ) : null}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("Close")}
          onPress={onClose}
          style={{
            minWidth: 44,
            minHeight: 44,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <X size={18} color={colors["text-muted"]} />
        </Pressable>
      </View>
      <ScrollView
        style={{ flexShrink: 1 }}
        contentContainerStyle={{ paddingBottom: 8 }}
      >
        {error ? (
          <Label
            accessibilityRole="alert"
            style={{ padding: 16, color: colors.danger }}
          >
            {error}
          </Label>
        ) : null}
        <AttentionNotifications
          compact
          onNavigate={(href) => onNavigate(() => router.push(href))}
        />
        {attention.enabled &&
        (attention.data?.total ?? 0) > 0 &&
        items.length > 0 ? (
          <Label
            style={{
              paddingHorizontal: 16,
              paddingTop: 8,
              fontSize: 12,
              fontFamily: fonts.semibold,
              color: colors["text-muted"],
            }}
          >
            {t("Unread updates")}
          </Label>
        ) : null}
        {q.isPending ? (
          <ActivityIndicator
            accessibilityLabel={t("Notifications")}
            color={colors.brand}
            style={{ padding: 24 }}
          />
        ) : q.error ? (
          <View style={{ padding: 16, gap: 8 }}>
            <Label accessibilityRole="alert">
              {t("Notifications couldn't be loaded")}
            </Label>
            <Button
              variant="ghost"
              label={t("Try again")}
              onPress={() => {
                void q.refetch();
              }}
            />
          </View>
        ) : items.length === 0 ? (
          attention.enabled &&
          (attention.isPending ||
            attention.error ||
            (attention.data?.total ?? 0) > 0) ? null : (
            <View style={{ alignItems: "center", gap: 12, padding: 32 }}>
              <Bell size={24} color={colors["text-subtle"]} />
              <Label style={{ color: colors["text-muted"] }}>
                {t("You're all caught up")}
              </Label>
            </View>
          )
        ) : (
          items.map((item) => {
            const n = localizedNotification(item, locale);
            return (
              <View
                key={n.id}
                style={{
                  flexDirection: "row",
                  gap: 8,
                  paddingHorizontal: 16,
                  paddingVertical: 12,
                  borderBottomWidth: 1,
                  borderColor: colors.border,
                }}
              >
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={n.title}
                  disabled={busy}
                  onPress={() => open(item)}
                  style={{
                    flex: 1,
                    flexDirection: "row",
                    gap: 12,
                    minWidth: 0,
                  }}
                >
                  <View style={{ width: 36, height: 36 }}>
                    {n.actor?.avatar_url ? (
                      <Image
                        source={{ uri: n.actor.avatar_url }}
                        style={{ width: 36, height: 36, borderRadius: 18 }}
                      />
                    ) : (
                      <View
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: 18,
                          backgroundColor: colors.brand,
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Label
                          style={{
                            color: "#ffffff",
                            fontSize: 12,
                            fontFamily: fonts.bold,
                          }}
                        >
                          {n.actor
                            ? `${n.actor.first_name[0] ?? ""}${n.actor.last_name[0] ?? ""}`.toUpperCase()
                            : "•"}
                        </Label>
                      </View>
                    )}
                    {!n.read_at ? (
                      <View
                        style={{
                          position: "absolute",
                          right: -2,
                          top: -2,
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
                  <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
                    <Label
                      style={{
                        fontFamily: fonts.medium,
                        fontSize: 14,
                        lineHeight: 20,
                      }}
                    >
                      {n.title}
                    </Label>
                    {n.body ? (
                      <Label
                        numberOfLines={2}
                        style={{
                          fontSize: 12,
                          lineHeight: 18,
                          color: colors["text-muted"],
                        }}
                      >
                        {n.body}
                      </Label>
                    ) : null}
                    <Label
                      style={{
                        fontSize: 11,
                        lineHeight: 16,
                        color: colors["text-subtle"],
                      }}
                    >
                      {notificationTime(n.created_at, locale)}
                      {n.organization ? ` · ${n.organization.name}` : ""}
                    </Label>
                  </View>
                </Pressable>
                {!n.read_at && !n.id.startsWith("invite-") ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t("Mark as read")}
                    disabled={busy}
                    onPress={() => {
                      void mark(n.id);
                    }}
                    style={{
                      minWidth: 44,
                      minHeight: 44,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Check size={16} color={colors["text-subtle"]} />
                  </Pressable>
                ) : null}
              </View>
            );
          })
        )}
      </ScrollView>
      <View
        style={{ borderTopWidth: 1, borderColor: colors.border, padding: 4 }}
      >
        <Button
          variant="ghost"
          label={t("See all notifications")}
          onPress={() => onNavigate(() => router.push("/notifications"))}
        />
      </View>
    </View>
  );
}
