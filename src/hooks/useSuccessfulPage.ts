import { useState } from "react";

/** Keep a page and its metadata together until another request succeeds. */
export function useSuccessfulPage<T>(scope: string, query: { data: T | undefined; isSuccess: boolean; isFetching: boolean; error: unknown }) {
  const [saved, setSaved] = useState<{ scope: string; data: T } | null>(null);
  const status = (query.error as { response?: { status?: number } } | null)?.response?.status;
  const denied = status === 401 || status === 403;
  if (saved && (saved.scope !== scope || denied)) {
    setSaved(null);
  }
  if (!denied && query.isSuccess && !query.isFetching && query.data !== undefined) {
    if (saved?.scope !== scope || saved.data !== query.data) setSaved({ scope, data: query.data });
    return query.data;
  }
  return !denied && saved?.scope === scope ? saved.data : undefined;
}
