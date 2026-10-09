// A push is only a hint to reload authenticated data. Never navigate to a URL
// supplied by the notification, or expose another account's notification.
export function isOwnPush(data: unknown, userId: string | undefined): boolean {
  if (!userId || !data || typeof data !== "object") return false;
  const value = data as Record<string, unknown>;
  return (
    value.kind === "staff_notification" &&
    value.user_id === userId &&
    typeof value.notification_id === "string" &&
    /^[a-f0-9-]{36}$/i.test(value.notification_id)
  );
}
