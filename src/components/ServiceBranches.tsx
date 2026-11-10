import { isAxiosError } from "axios";
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { Image, View } from "react-native";
import { MapPin, AlertTriangle } from "lucide-react-native";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Card, Label, Muted, Button } from "./ui";
import { ErrorState } from "./PageElements";
import { LoadingState } from "./LoadingState";
import { FormSheet } from "./FormSheet";
import { SheetPresence } from "./SheetPresence";
import { api, errorText, useSession } from "../lib/session";
import { useOrganization, permits } from "../lib/organizations";
import { useT } from "../lib/i18n";
import { useTheme } from "../design/theme";
import { LocalValidationError } from "../lib/validationError";
import type { ServiceDetail } from "../types/service.types";
import type { BranchSummary } from "../types/branch.types";
import type { Paginated } from "../types/pagination.types";

type BranchRow = Pick<BranchSummary, "id" | "name" | "is_active"> & { logo_url?: string | null };
export type BranchLifecycleTarget = { branch: BranchRow; action: Action; attachment: { id: string; is_active: boolean } | null };
type Action = "assign" | "activate" | "deactivate" | "remove";
const titles: Record<Action, string> = {
  assign: "Assign service to branch?", activate: "Activate service?",
  deactivate: "Deactivate service?", remove: "Remove service from branch?",
};

/** The service page manages availability; branch-specific settings live on the branch page. */
export function ServiceBranches({ service, loadError, retry }: { service: ServiceDetail; loadError?: string; retry?: () => void }) {
  const t = useT(), { colors } = useTheme();
  const org = useOrganization(s => s.organization)!, user = useSession(s => s.user)!;
  const [target, setTarget] = useState<BranchLifecycleTarget | null>(null);
  const canRead = permits(org, ["VIEW_BRANCHES"]);
  const q = useInfiniteQuery({
    queryKey: ["org", org.id, user.id, "service-branches", service.id, org.branch_scope],
    enabled: canRead,
    initialPageParam: 1,
    queryFn: async ({ signal, pageParam }) => (await api.get<Paginated<BranchSummary>>(
      `/orgs/${org.id}/branches`, { params: { page: pageParam, pageSize: 100 }, signal },
    )).data,
    getNextPageParam: (last, pages) => last.has_more ? pages.length + 1 : undefined,
  });
  const denied = canRead && isAxiosError(q.error) && [401, 403].includes(q.error.response?.status ?? 0);
  const readError = loadError || (canRead && q.error ? errorText(q.error, t("Unable to load. Try again.")) : undefined);
  const blocked = !!readError || (canRead && q.isFetching);
  const read = useRef(blocked);
  useLayoutEffect(() => { read.current = blocked; }, [blocked]);
  const validateRead = useCallback(() => {
    if (read.current) throw new LocalValidationError(t("Unable to load. Try again."));
  }, [t]);
  const recover = () => { retry?.(); void q.refetch(); };
  if (denied && target) setTarget(null);
  const rows: BranchRow[] = denied ? [] : canRead
    ? q.data?.pages.flatMap(p => p.items) ?? []
    : service.branch_services.map(b => b.branch);
  const canEdit = (branchId: string) => permits(org, ["UPDATE_SERVICE"])
    && (org.branch_scope === null || org.branch_scope.includes(branchId));
  const titlesByAction: Record<Action, string> = { assign: "Assign service", activate: "Activate", deactivate: "Deactivate", remove: "Remove" };
  return <>
    <Card title={t("Branches")} description={t("Control where this service is offered. Deactivation preserves setup; removal is permanent for this branch.")}>
      {canRead && q.isPending ? <LoadingState rows={4}/> : canRead && q.error && (!q.data || denied) ?
        <ErrorState message={errorText(q.error, t("Unable to load. Try again."))} onRetry={recover}/> : <>
        {!rows.length ? <Muted>{t("Create a branch before assigning services.")}</Muted> : null}
        {rows.map(branch => {
          const attachment = service.branch_services.find(b => b.branch_id === branch.id);
          const status = !attachment ? "Not added" : attachment.is_active ? "Active" : "Inactive";
          const duration = attachment?.duration_override_minutes ?? service.duration_minutes;
          const hours = Math.floor(duration / 60), minutes = duration % 60;
          const formatted = [hours ? `${hours} ${t("hr")}` : "", minutes || !hours ? `${minutes} ${t("min")}` : ""].filter(Boolean).join(" ");
          const actions: Action[] = !attachment ? ["assign"] : [attachment.is_active ? "deactivate" : "activate", "remove"];
          return <View key={branch.id} style={{ borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 12, gap: 12 }}>
            <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
              <View style={{ width: 40, height: 40, borderRadius: 12, overflow: "hidden", backgroundColor: colors["surface-soft"], alignItems: "center", justifyContent: "center" }}>
                {branch.logo_url ? <Image source={{uri: branch.logo_url}} style={{width:40,height:40}}/> : <MapPin size={16} color={colors["text-muted"]}/>}
              </View>
              <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
                <View style={{flexDirection:"row",flexWrap:"wrap",gap:8,alignItems:"center"}}>
                  <Label style={{fontWeight:"600",fontSize:14,flexShrink:1}}>{branch.name}</Label>
                  <Label style={{fontSize:10,textTransform:"uppercase",paddingHorizontal:6,paddingVertical:2,borderRadius:6,color:attachment?.is_active?colors.success:colors["text-muted"],backgroundColor:attachment?.is_active?`${colors.success}18`:colors["surface-soft"]}}>{t(status)}</Label>
                </View>
                <Muted style={{fontSize:12}}>{attachment ? t("{{duration}} at this branch", { duration: formatted }) : t("Service is not offered here")}</Muted>
              </View>
            </View>
            {canEdit(branch.id) ? <View style={{flexDirection:"row",flexWrap:"wrap",gap:8,justifyContent:"flex-end"}}>
              {actions.map(action => <Button key={action} label={t(action === "assign" ? "Add" : titlesByAction[action])} disabled={blocked}
                variant={action === "deactivate" || (action === "remove" && attachment?.is_active) ? "danger" : action === "remove" ? "secondary" : "primary"}
                onPress={() => !blocked && setTarget({branch,action,attachment:attachment ? {id:attachment.id,is_active:attachment.is_active} : null})}/>) }
            </View> : null}
          </View>;
        })}
        {readError ? <ErrorState message={readError} onRetry={recover}/> : null}
        {q.hasNextPage ? <Button variant="outline" label={t("Load more")} loading={q.isFetchingNextPage} onPress={() => void q.fetchNextPage()}/> : null}
      </>}
    </Card>
    <SheetPresence>{target && !denied ? (
      // This element-building helper passes validateRead to event handlers only.
      // eslint-disable-next-line react-hooks/refs
      renderBranchLifecycle({ service, target, org, userId: user.id, t, colors, onClose: () => setTarget(null), loadError: readError, readPending: blocked, retry: recover, validateRead })
    ) : null}</SheetPresence>
  </>;
}

/** Shared confirmation UI and stale-state safeguards for both entry points. */
export function renderBranchLifecycle({ service, target, org, userId, t, colors, onClose, loadError, retry, readPending, validateRead }: {
  service: ServiceDetail;
  target: BranchLifecycleTarget;
  org: NonNullable<ReturnType<typeof useOrganization.getState>["organization"]>;
  userId: string;
  t: ReturnType<typeof useT>;
  colors: ReturnType<typeof useTheme>["colors"];
  onClose: () => void;
  loadError?: string;
  retry?: () => void;
  readPending?: boolean;
  validateRead?: () => void;
}) {
  const titlesByAction: Record<Action, string> = { assign: "Assign service", activate: "Activate", deactivate: "Deactivate", remove: "Remove" };
  return <FormSheet
      disabled={!!loadError || readPending}
      key={`${target.branch.id}:${target.action}`} title={service.booking_type === "CLASS" && target.action !== "remove" ? ({ assign: "Assign class program to branch?", activate: "Activate class program?", deactivate: "Deactivate class program?" } as const)[target.action] : titles[target.action]} submitLabel={titlesByAction[target.action]}
      requireConfirmation={false} cancelLabel={target.action === "deactivate" ? "Keep active" : "Cancel"}
      submitVariant={target.action === "remove" || target.action === "deactivate" ? "danger" : "primary"}
      description={`${service.name} · ${target.branch.name}`}
      summary={loadError ? <ErrorState message={loadError} onRetry={() => retry?.()} /> : target.action === "deactivate" ? <View style={{ flexDirection: "row", gap: 12, borderWidth: 1, borderColor: colors.warning, backgroundColor: colors["warning-subtle"], padding: 12, borderRadius: 8 }}>
        <AlertTriangle size={16} color={colors.warning} />
        <Muted style={{ flex: 1, fontSize: 14 }}>{t("The service will stop being bookable. Its branch, worker, price, and override setup is preserved so it can be restored later.")}</Muted>
      </View> : target.action === "assign" || target.action === "remove" ? <Muted>{t(target.action === "assign" ? "This adds the service to the branch using inherited organization defaults. Branch-specific workers, prices, and overrides can be configured afterward." : "The service will be removed from this branch, along with its branch-scoped worker assignments. Existing bookings and audit history are kept.")}</Muted> : undefined}
      permissions={["UPDATE_SERVICE"]} onClose={onClose}
      fields={target.action === "deactivate" || target.action === "remove" ? [{ key:"reason",label:"Reason",required:true,maxLength:500,multiline:true }] : target.action === "activate" ? [{ key:"activation_mode",label:"When reactivating",type:"service-activation",activationBranch:true,initial:"RESTORE",options:[{value:"RESTORE",label:"Restore previous setup"},{value:"START_FRESH",label:"Start fresh"}] }] : []}
      write={async values => {
        if (loadError) throw new LocalValidationError(loadError);
        const authorize = () => {
          validateRead?.();
          const current = useOrganization.getState();
          if (useSession.getState().user?.id !== userId || current.mode !== "management" || current.organization?.id !== org.id
            || !permits(current.organization,["UPDATE_SERVICE"]) || (current.organization.branch_scope !== null && !current.organization.branch_scope.includes(target.branch.id)))
            throw new LocalValidationError(t("Access denied"));
        };
        authorize();
        const url = `/orgs/${org.id}/services/${service.id}`;
        const latest = (await api.get<ServiceDetail>(url).catch(error => {
          // Only the preflight read failed, before any lifecycle mutation.
          throw new LocalValidationError(errorText(error, t("Unable to load. Try again.")));
        })).data;
        authorize();
        // Preserve what was reviewed when the dialog opened, even if the page refetches.
        const before = target.attachment;
        const now = latest.branch_services.find(b => b.branch_id === target.branch.id);
        if ((before?.id ?? null) !== (now?.id ?? null) || before?.is_active !== now?.is_active)
          throw new LocalValidationError(t("This service changed. Reopen it before saving."));
        const reason = String(values.reason ?? "").trim();
        if ((target.action === "remove" || target.action === "deactivate") && !reason)
          throw new LocalValidationError(t("Reason is required."));
        if (target.action === "assign") return api.post(`${url}/branches`,{branch_id:target.branch.id,confirmation:true});
        if (target.action === "remove") return api.delete(`${url}/branches/${target.branch.id}`,{data:{reason}});
        if (target.action === "activate" && values.activation_mode !== "RESTORE" && values.activation_mode !== "START_FRESH")
          throw new LocalValidationError(t("Choose a valid option."));
        return api.patch(`${url}/branches/${target.branch.id}`,target.action === "deactivate" ? {is_active:false,reason} : {is_active:true,activation_mode:values.activation_mode});
      }}
    />;
}
