import { Redirect } from "expo-router";
import { Fragment, type PropsWithChildren } from "react";
import { useSession } from "../lib/session";
import { useOrganization } from "../lib/organizations";
export function WorkerGate({ children }: PropsWithChildren) {
  const user = useSession((s) => s.user);
  const { mode, workerOrganization } = useOrganization();
  if (!user) return <Redirect href="/login" />;
  if (user.legal?.acceptance_required)
    return <Redirect href="/legal-acceptance" />;
  if (mode !== "worker" || !workerOrganization)
    return <Redirect href="/organizations" />;
  return (
    <Fragment
      key={`${user.id}:${workerOrganization.id}:${workerOrganization.worker_id}`}
    >
      {children}
    </Fragment>
  );
}
