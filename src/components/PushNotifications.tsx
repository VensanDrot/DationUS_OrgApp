import { useEffect, useRef } from "react";
import { AppState, Linking } from "react-native";
import { router } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import { Button, Card, Label, Muted } from "./ui";
import { useT } from "../lib/i18n";
import { useSession } from "../lib/session";
import { usePreferences } from "../lib/preferences";
import {
  configurePush,
  nativeNotifications,
  pushConfigured,
  usePush,
} from "../lib/push";
import { isOwnPush } from "../lib/pushPayload";
import { requestLeave } from "../lib/unsavedChanges";
export function PushNotificationsBridge() {
  const handled = useRef(new Set<string>());
  const userId = useSession((s) => s.user?.id),
    locale = usePreferences((s) => s.locale),
    cache = useQueryClient();
  useEffect(() => {
    let disposed = false;
    const cleanups: (() => void)[] = [];
    let lastSync = 0;
    usePush.setState({ enabled: false, hasToken: false, error: "" });
    if (!userId || !pushConfigured()) return;
    const sync = () => {
      if (Date.now() - lastSync < 60_000) return;
      lastSync = Date.now();
      void configurePush().catch(() => {});
    };
    sync();
    void nativeNotifications()
      .then(async (notifications) => {
        if (disposed) return;
        // No customer information is shown while the app is open, either.
        notifications.setNotificationHandler({
          handleNotification: async () => ({
            shouldShowBanner: false,
            shouldShowList: false,
            shouldPlaySound: false,
            shouldSetBadge: false,
          }),
        });
        const receive = (data: unknown) => {
          if (isOwnPush(data, useSession.getState().user?.id))
            void cache.invalidateQueries({
              predicate: (q) =>
                [
                  "org",
                  "worker",
                  "notifications",
                  "notifications-infinite",
                  "organizations",
                ].includes(String(q.queryKey[0])),
            });
        };
        const open = (
          response: import("expo-notifications").NotificationResponse | null,
        ) => {
          if (disposed || !response) return;
          const id = response.notification.request.identifier;
          if (handled.current.has(id)) return;
          handled.current.add(id);
          if (handled.current.size > 100)
            handled.current.delete(handled.current.values().next().value!);
          if (
            isOwnPush(
              response.notification.request.content.data,
              useSession.getState().user?.id,
            )
          ) {
            receive(response.notification.request.content.data);
            requestLeave(() => {
              if (useSession.getState().user?.id === userId)
                router.push("/notifications");
            });
          }
          void notifications
            .clearLastNotificationResponseAsync()
            .catch(() => {});
        };
        const listener =
          notifications.addNotificationResponseReceivedListener(open);
        const received = notifications.addNotificationReceivedListener((n) =>
          receive(n.request.content.data),
        );
        const rotation = notifications.addPushTokenListener(() => {
          void configurePush().catch(() => {});
        });
        cleanups.push(
          () => listener.remove(),
          () => received.remove(),
          () => rotation.remove(),
        );
        const response = await notifications.getLastNotificationResponseAsync();
        if (!disposed) open(response);
      })
      .catch(() => {
        if (!disposed)
          usePush.setState({
            error: "Rebuild the app to use phone notifications.",
          });
      });
    const listener = AppState.addEventListener("change", (state) => {
      if (state === "active") sync();
    });
    return () => {
      disposed = true;
      listener.remove();
      cleanups.forEach((cleanup) => cleanup());
    };
  }, [userId, locale, cache]);
  return null;
}
export function PushNotificationSettings() {
  const t = useT(),
    state = usePush();
  const act = (disable = false) => {
    void configurePush(true, disable).catch(() => {});
  };
  return (
    <Card>
      <Label>{t("Phone notifications")}</Label>
      <Muted>
        {t(
          "Get alerts on this device when the app is closed. Your in-app notification inbox works separately.",
        )}
      </Muted>
      {!pushConfigured() ? (
        <Muted>
          {t(
            "Phone notifications need to be enabled by Dation for this app version. Your in-app inbox still works.",
          )}
        </Muted>
      ) : (
        <>
          <Muted>
            {t(
              state.error
                ? "Connection needs attention"
                : state.enabled
                  ? "Enabled on this device"
                  : "Not enabled on this device",
            )}
          </Muted>
          {state.error ? (
            <Label accessibilityRole="alert">{t(state.error)}</Label>
          ) : null}
          <Button
            label={t(
              state.enabled
                ? "Refresh notification connection"
                : "Enable phone notifications",
            )}
            loading={state.pending}
            onPress={() => act()}
          />
          {state.enabled ? <Button secondary
            label={t(state.bookingAlerts ? "Mute booking and class alerts" : "Enable booking and class alerts")}
            disabled={state.pending}
            onPress={()=>void configurePush(true,false,!state.bookingAlerts).catch(()=>{})}
          /> : null}
          {state.hasToken ? (
            <Button
              secondary
              label={t("Turn off phone notifications")}
              disabled={state.pending}
              onPress={() => act(true)}
            />
          ) : null}
          <Button
            secondary
            label={t("Open device settings")}
            disabled={state.pending}
            onPress={() =>
              void Linking.openSettings().catch(() =>
                usePush.setState({ error: "Unable to open device settings." }),
              )
            }
          />
        </>
      )}
    </Card>
  );
}
