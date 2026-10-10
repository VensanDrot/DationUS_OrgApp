import { api, useSession } from "../session";
import {
  useOrganization,
  type Organization,
  type WorkerOrganization,
} from "../organizations";
export async function refreshTeamAccess() {
  const userId = useSession.getState().user?.id;
  if (!userId) return;
  const { data } = await api.get<{
    orgs: Organization[];
    worker_orgs: WorkerOrganization[];
  }>("/orgs/me");
  if (useSession.getState().user?.id === userId)
    useOrganization.getState().setAccess(data.orgs, data.worker_orgs);
}
