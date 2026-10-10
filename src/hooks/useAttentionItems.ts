import { useQuery } from "@tanstack/react-query";
import { api, useSession } from "../lib/session";
import { useOrganization, permits } from "../lib/organizations";
export function useAttentionItems() {
  const user = useSession((s) => s.user);
  const access = useOrganization(),
    org = access.organization,
    enabled =
      !!user &&
      !user.legal?.acceptance_required &&
      access.mode === "management" &&
      !!org &&
      permits(org, ["VIEW_BOOKINGS"]);
  const q = useQuery({
    queryKey: [
      "org",
      org?.id,
      user?.id,
      "attention-notifications",
      org?.effective_permissions,
      org?.branch_scope,
    ],
    enabled,
    queryFn: async ({ signal }) =>
      (
        await api.get<{
          items: { id: string; kind: string; label: string; href: string }[];
          total: number;
        }>(`/orgs/${org!.id}/action-inbox`, { params: { page: 1 }, signal })
      ).data,
    refetchInterval: 60000,
    staleTime: 15000,
    retry: false,
  });
  return { ...q, enabled };
}
