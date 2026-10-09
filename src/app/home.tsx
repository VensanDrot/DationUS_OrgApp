import { Redirect } from "expo-router";
import { useSession } from "../lib/session";
import { useOrganization } from "../lib/organizations";
import { workspaceLanding } from "../navigation/workspace";
export default function Home() {
  const user = useSession((s) => s.user);
  const org = useOrganization((s) => s.organization);
  const mode = useOrganization((s) => s.mode);
  const worker = useOrganization((s) => s.workerOrganization);
  if (!user) return <Redirect href="/login" />;
  if (user.legal?.acceptance_required)
    return <Redirect href="/legal-acceptance" />;
  if (mode === "worker" && worker) return <Redirect href="/my-day" />;
  if (!org) return <Redirect href="/organizations" />;
  return <Redirect href={workspaceLanding(org)} />;
}
