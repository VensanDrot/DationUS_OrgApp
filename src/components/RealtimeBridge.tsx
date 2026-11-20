import { recoverRealtime } from "../lib/realtimeRecovery";
import { refreshTeamAccess } from "../lib/team/refreshAccess";
import { useEffect, useRef } from "react";
import { AppState } from "react-native";
import { useQueryClient } from "@tanstack/react-query";
import { io, type Socket } from "socket.io-client";
import { refreshSession, useSession } from "../lib/session";
const events = new Set([
  "booking.changed",
  "customer.changed",
  "notification.changed",
  "notification.created",
  "payment.changed",
  "review.changed",
  "translation.changed",
]);
export function RealtimeBridge() {
  const lastRecovery = useRef(0);
  const token = useSession((s) => s.token),
    userId = useSession((s) => s.user?.id),
    cache = useQueryClient();
  useEffect(() => {
    if (!token || !userId) return;
    const base = process.env.EXPO_PUBLIC_API_URL;
    if (!base) return;
    let origin: string;
    try {
      const u = new URL(base);
      if (u.protocol !== "https:" && (!__DEV__ || u.protocol !== "http:"))
        return;
      origin = u.origin;
    } catch {
      return;
    }
    let disposed = false;
    let socket: Socket | null = null;
    let stopRecovery: (() => void) | undefined;
    let refresh: ReturnType<typeof setTimeout> | undefined;
    const invalidate = () => {
      if (refresh) return;
      refresh = setTimeout(() => {
        refresh = undefined;
        if (useSession.getState().user?.id === userId)
          void cache.invalidateQueries({
            predicate: (q) =>
              [
                "org",
                "worker",
                "notifications",
                "notifications-infinite",
                "attention",
                "organizations",
                "worker-booking-availability",
              ].includes(String(q.queryKey[0])),
          });
      }, 150);
    };
    const connect = () => {
      stopRecovery?.();
      socket?.disconnect();
      socket = io(origin, {
        path: "/api/customer/realtime",
        withCredentials: false,
        auth: { mode: "staff", token },
        transports: ["websocket"],
      });
      stopRecovery = recoverRealtime(socket);
      socket.on("connect", () => {
        invalidate();
        void refreshTeamAccess().catch(() => {});
      });
      socket.on("disconnect", (reason) => {
        if (
          reason !== "io server disconnect" ||
          disposed ||
          AppState.currentState !== "active" ||
          Date.now() - lastRecovery.current < 60000
        )
          return;
        lastRecovery.current = Date.now();
        void refreshSession().catch(() => {});
      });
      socket.on("realtime:event", (event: unknown) => {
        if (
          event &&
          typeof event === "object" &&
          "version" in event &&
          event.version === 1 &&
          "type" in event &&
          typeof event.type === "string" &&
          events.has(event.type)
        )
          invalidate();
      });
    };
    if (AppState.currentState === "active") connect();
    const listener = AppState.addEventListener("change", (state) => {
      if (state === "active") connect();
      else {
        stopRecovery?.();
        socket?.disconnect();
        socket = null;
      }
    });
    return () => {
      disposed = true;
      listener.remove();
      stopRecovery?.();
      socket?.disconnect();
      if (refresh) clearTimeout(refresh);
    };
  }, [token, userId, cache]);
  return null;
}
