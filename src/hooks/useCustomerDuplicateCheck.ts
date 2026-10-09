import { useEffect, useState } from "react";
import { useQueries } from "@tanstack/react-query";
import { api, useSession } from "../lib/session";
import { permits, useOrganization } from "../lib/organizations";
import { customerSearchTerms, type CustomerDraft } from "../lib/customerForm";
import type { CustomerSearchResult } from "../types/customer.types";
export function useCustomerDuplicateCheck(
  draft: CustomerDraft,
  enabled: boolean,
) {
  const org = useOrganization((s) => s.organization),
    actor = useSession((s) => s.user?.id);
  const terms = JSON.stringify(customerSearchTerms(draft));
  const [settled, setSettled] = useState(terms);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(terms), 350);
    return () => clearTimeout(timer);
  }, [terms]);
  const active: string[] = JSON.parse(settled);
  const allowed = enabled && !!org && permits(org, ["VIEW_CUSTOMERS"]);
  const results = useQueries({
    queries: active.map((q) => ({
      queryKey: ["org", org?.id, actor, "customer-search", q],
      enabled: !!org && !!actor && allowed,
      staleTime: 30_000,
      queryFn: async ({ signal }: { signal: AbortSignal }) =>
        (
          await api.get<CustomerSearchResult[]>(
            `/orgs/${org!.id}/customers/search`,
            { params: { q }, signal },
          )
        ).data,
    })),
  });
  // Never show suggestions for an earlier input or an organization without access.
  const matches = new Map<string, CustomerSearchResult>();
  if (allowed && settled === terms)
    for (const result of results)
      for (const row of result.data ?? []) matches.set(row.id, row);
  return {
    matches: [...matches.values()].slice(0, 5),
    checking: allowed && results.some((r) => r.isFetching),
  };
}
