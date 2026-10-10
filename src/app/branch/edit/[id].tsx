import { useLocalSearchParams } from "expo-router";
import { OrganizationGate } from "../../../components/OrganizationGate";
import { BranchEditor } from "../../../components/BranchEditor";
export default function Page() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <OrganizationGate permissions={["VIEW_BRANCHES", "UPDATE_BRANCH"]}>
      <BranchEditor id={id} />
    </OrganizationGate>
  );
}
