import { useLocalSearchParams } from "expo-router";
import { IntakeForms } from "../../components/IntakeForms";
export default function Page() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <IntakeForms serviceId={id} />;
}
