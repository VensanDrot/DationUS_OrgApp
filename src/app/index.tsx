import { Redirect } from "expo-router";
import { useSession } from "../lib/session";
import { useOrganization } from "../lib/organizations";

export default function Entry() {
  const { ready, user } = useSession();
  const organization = useOrganization((state) => state.organization);
  const worker = useOrganization((s) => s.workerOrganization);
  if (!ready) return null;
  if (!user) return <Redirect href="/login" />;
  if (user.legal?.acceptance_required)
    return <Redirect href="/legal-acceptance" />;
  return (
    <Redirect href={organization || worker ? "/home" : "/organizations"} />
  );
}
