import { useQuery } from "@tanstack/react-query";
import { api, useSession } from "../lib/session";
import { usePreferences } from "../lib/preferences";
import type { NotificationList } from "../types/notification.types";
export function useNotificationPreview() {
  const user = useSession((s) => s.user);
  const locale = usePreferences((s) => s.locale);
  return useQuery({
    queryKey: ["notifications", user?.id, "preview", locale],
    enabled: !!user && !user.legal?.acceptance_required,
    queryFn: async ({ signal }) =>
      (
        await api.get<NotificationList>("/notifications", {
          params: { page: 1, pageSize: 20, unread_only: true },
          signal,
        })
      ).data,
    refetchInterval: 30000,
    staleTime: 15000,
  });
}
