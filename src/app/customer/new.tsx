import { OrganizationGate } from "../../components/OrganizationGate";
import { CustomerEditor } from "../../components/CustomerEditor";
export default function Page() {
  return (
    <OrganizationGate permissions={["VIEW_CUSTOMERS", "CREATE_CUSTOMER"]}>
      <CustomerEditor />
    </OrganizationGate>
  );
}
