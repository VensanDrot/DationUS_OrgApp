import { useLocalSearchParams } from "expo-router";
import { OrganizationGate } from "../../../components/OrganizationGate";
import { ServiceWorkspace } from "../../../components/ServiceWorkspace";
export default function Page() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <OrganizationGate
      permissions={["VIEW_SERVICES", "UPDATE_SERVICE"]}
      organizationWide
    >
      <ServiceWorkspace id={id} />
    </OrganizationGate>
  );
}
