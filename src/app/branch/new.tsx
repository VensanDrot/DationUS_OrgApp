import { OrganizationGate } from "../../components/OrganizationGate";
import { BranchEditor } from "../../components/BranchEditor";
export default function Page() {
  return (
    <OrganizationGate
      permissions={["VIEW_BRANCHES", "CREATE_BRANCH"]}
      organizationWide
    >
      <BranchEditor />
    </OrganizationGate>
  );
}
