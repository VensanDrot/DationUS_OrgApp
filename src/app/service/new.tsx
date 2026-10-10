import { OrganizationGate } from "../../components/OrganizationGate";
import { ServiceCreate } from "../../components/ServiceCreate";
export default function Page() {
  return (
    <OrganizationGate permissions={["VIEW_SERVICES", "CREATE_SERVICE"]}>
      <ServiceCreate program={false} />
    </OrganizationGate>
  );
}
