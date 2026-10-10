import { OrganizationGate } from "../components/OrganizationGate";
import { Directory, directoryConfig } from "../components/Directory";
export default function Page() {
  return (
    <OrganizationGate permissions={[directoryConfig.branches.permission]}>
      <Directory kind="branches" />
    </OrganizationGate>
  );
}
