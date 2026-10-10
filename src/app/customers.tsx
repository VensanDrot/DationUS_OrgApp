import { OrganizationGate } from "../components/OrganizationGate";
import { Directory, directoryConfig } from "../components/Directory";
export default function Page() {
  return (
    <OrganizationGate permissions={[directoryConfig.customers.permission]}>
      <Directory kind="customers" />
    </OrganizationGate>
  );
}
