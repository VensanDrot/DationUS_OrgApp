import { useLocalSearchParams } from "expo-router";
import { OrganizationGate } from "../../../components/OrganizationGate";
import { CustomerEditor } from "../../../components/CustomerEditor";
export default function Page() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <OrganizationGate permissions={["VIEW_CUSTOMERS", "UPDATE_CUSTOMER"]}>
      <CustomerEditor id={id} />
    </OrganizationGate>
  );
}
