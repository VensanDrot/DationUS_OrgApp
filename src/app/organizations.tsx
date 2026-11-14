import { LoadingState } from "../components/LoadingState";
import { useEffect } from "react";
import { Redirect, router } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { Screen, Button } from "../components/ui";
import { EmptyState, ErrorState } from "../components/PageElements";
import { api, useSession, errorText } from "../lib/session";
import {
  useOrganization,
  type Organization,
  type WorkerOrganization,
} from "../lib/organizations";
import { useT } from "../lib/i18n";
export default function Organizations() {
  const t = useT();
  const user = useSession((s) => s.user);
  const access = useOrganization();
  const query = useQuery({
    queryKey: ["organizations", user?.id],
    queryFn: async ({ signal }) =>
      (
        await api.get<{
          orgs: Organization[];
          worker_orgs: WorkerOrganization[];
        }>("/orgs/me", { signal })
      ).data,
    enabled: !!user && !user.legal?.acceptance_required,
  });
  useEffect(() => {
    if (query.error || !query.data || !user || user.legal?.acceptance_required) return;
    const state = useOrganization.getState();
    state.setAccess(query.data.orgs, query.data.worker_orgs);
    state.openAvailable();
  }, [query.data, query.error, user]);
  if (!user) return <Redirect href="/login" />;
  if (user.legal?.acceptance_required)
    return <Redirect href="/legal-acceptance" />;
  const selected =
    access.mode === "worker" ? access.workerOrganization : access.organization;
  if (
    !query.error &&
    query.data &&
    selected &&
    (access.mode === "worker" ? query.data.worker_orgs : query.data.orgs).some(
      (o) => o.id === selected.id,
    )
  )
    return <Redirect href="/home" />;
  return (
    <Screen>
      {query.error ? (
        <ErrorState
          message={errorText(query.error, t("Unable to load. Try again."))}
          onRetry={() => {
            void query.refetch();
          }}
        />
      ) : query.isPending ||
        query.data?.orgs.length ||
        query.data?.worker_orgs.length ? (
        <LoadingState />
      ) : (
        <EmptyState title={t("You do not have an organization yet.")}>
          <Button
            label={t("Create organization")}
            onPress={() => router.push("/create-organization")}
          />
        </EmptyState>
      )}
    </Screen>
  );
}
