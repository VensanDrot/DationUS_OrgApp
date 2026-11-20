import { useEffect, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Check } from "lucide-react-native";
import { api, errorText, useSession } from "../lib/session";
import { useOrganization, permits } from "../lib/organizations";
import { useT } from "../lib/i18n";
import { useTheme } from "../design/theme";
import type { WorkerSummary } from "../types/team.types";
import type { Paginated } from "../types/pagination.types";
import { Button, Label, Muted } from "./ui";
import { SearchBar } from "./ListControls";
import { UserAvatar } from "./UserAvatar";
import { LoadingState } from "./LoadingState";
import { ErrorState } from "./PageElements";

export function BranchWorkerPicker({ branchId, value, onChange, disabled, onManageTeam }: {
  branchId: string;
  value: WorkerSummary | null;
  onChange: (worker: WorkerSummary) => void;
  disabled: boolean;
  onManageTeam?: () => void;
}) {
  const t = useT(), { colors } = useTheme();
  const org = useOrganization(s => s.organization)!;
  const userId = useSession(s => s.user?.id);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setQuery(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);
  const workers = useInfiniteQuery({
    queryKey: ["org", org.id, userId, "branch-worker-picker", branchId, query],
    initialPageParam: 1,
    enabled: permits(org, ["VIEW_WORKERS"]),
    queryFn: async ({ pageParam, signal }) => (await api.get<Paginated<WorkerSummary>>(
      `/orgs/${org.id}/workers`, { signal, params: { page: pageParam, pageSize: 20, search: query, status: "active" } },
    )).data,
    getNextPageParam: last => last.has_more ? last.page + 1 : undefined,
  });
  const activeWorkers = workers.data?.pages.flatMap(page => page.items) ?? [];
  const available = activeWorkers.filter(worker => !worker.branches.some(branch => branch.id === branchId));
  return <>
    <SearchBar value={search} onChange={setSearch} onSearch={() => setQuery(search.trim())}
      autoSearch label={t("Search by name or profession…")} />
    {workers.isPending ? <LoadingState /> : workers.isError ? <ErrorState
      message={errorText(workers.error, t("Workers couldn't be loaded"))}
      onRetry={() => void workers.refetch()} /> : <>
      {!available.length && !workers.hasNextPage ? <View style={{ paddingVertical: 20, gap: 6 }}>
        <Label>{t(query ? "No matches" : activeWorkers.length ? "Everyone's already here" : "No active workers yet")}</Label>
        <Muted>{query ? t('Nothing matches "{{query}}".', { query }) : t(activeWorkers.length ? "All active workers are already assigned to this branch." : "Open Team to add or activate a worker, then return here to assign them.")}</Muted>
        {!query && onManageTeam && permits(org, ["VIEW_WORKERS"]) ? <Button label={t("Open Team")} variant="outline" disabled={disabled} onPress={onManageTeam} /> : null}
      </View> : null}
      <ScrollView nestedScrollEnabled style={{ maxHeight: 280 }} contentContainerStyle={{ gap: 4 }}>
      {available.map(worker => {
        const selected = worker.id === value?.id;
        return <Pressable key={worker.id} disabled={disabled}
          accessibilityRole="radio" accessibilityState={{ checked: selected, disabled }}
          accessibilityLabel={`${worker.user.first_name} ${worker.user.last_name}`}
          onPress={() => { if (!disabled) onChange(worker); }}
          style={{ flexDirection: "row", alignItems: "center", gap: 12, padding: 10,
            borderRadius: 12, borderWidth: 1, borderColor: selected ? colors.border : "transparent",
            backgroundColor: selected ? colors["surface-muted"] : "transparent" }}>
          <UserAvatar user={{ ...worker.user, avatar_url: worker.avatar_url }} size={36} square />
          <View style={{ flex: 1, gap: 3 }}><Label>{worker.user.first_name} {worker.user.last_name}</Label>
            <Muted>{worker.profession || t("No profession")}</Muted></View>
          {selected ? <Check size={18} color={colors.brand} /> : null}
        </Pressable>;
      })}
      {workers.hasNextPage ? <Button label={t("Load more")} variant="ghost" loading={workers.isFetchingNextPage}
        disabled={workers.isFetchingNextPage} onPress={() => void workers.fetchNextPage()} /> : null}
      </ScrollView>
    </>}
    {available.length || value ? <Muted>{t(value ? "1 selected" : "Pick a worker to continue")}</Muted> : null}
  </>;
}
