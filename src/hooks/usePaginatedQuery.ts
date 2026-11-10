import { useMemo } from "react";
import { useQuery, type UseQueryOptions, type UseQueryResult } from "@tanstack/react-query";
import { useOrganization } from "../lib/organizations";
import { useSession } from "../lib/session";
import { useSuccessfulPage } from "./useSuccessfulPage";

/** A requested page is not a displayed page until its request succeeds. */
export function usePaginatedQuery<T>(options: UseQueryOptions<T>, page: number, setPage: (page: number) => void, scopeKey: unknown) {
  const org = useOrganization(s => s.organization);
  const user = useSession(s => s.user);
  const access = { id: org?.id, role: org?.role?.name, branch_scope: org?.branch_scope ? [...org.branch_scope].sort() : null, effective_permissions: [...(org?.effective_permissions ?? [])].sort() };
  const query = useQuery({ ...options, queryKey: [...options.queryKey, { paginationActor: user?.id, paginationAccess: access }] });
  const result = useMemo(() => query.data === undefined ? undefined : { data: query.data, page }, [query.data, page]);
  const scope = JSON.stringify([user?.id, access, scopeKey, options.enabled === false]);
  const saved = useSuccessfulPage(scope, { ...query, data: result, isSuccess: query.isSuccess && !query.isPlaceholderData && options.enabled !== false });
  const data = options.enabled === false ? undefined : saved?.data;
  const awaitingDisplay = data === undefined && !query.error;
  const responsePage = (data as { page?: number } | undefined)?.page;
  return {
    ...query,
    data,
    // Cached query success is not display success until the fresh read is accepted.
    isPending: awaitingDisplay,
    isLoading: awaitingDisplay && query.isFetching,
    isSuccess: query.isSuccess && data !== undefined,
    status: awaitingDisplay ? "pending" : query.status,
    displayPage: Number.isSafeInteger(responsePage) && responsePage! > 0 ? responsePage! : saved?.page ?? page,
    changePage: (next: number) => {
      if (query.isFetching) return;
      if (next === page) void query.refetch();
      else setPage(next);
    },
  } as UseQueryResult<T> & { displayPage: number; changePage: (page: number) => void };
}
