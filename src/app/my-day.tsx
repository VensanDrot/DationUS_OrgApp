import { WorkerGate } from "../components/WorkerGate";
import { WorkerAppointments } from "../components/WorkerAppointments";
import { useOrganization } from "../lib/organizations";
export default function MyDay() {
  const org = useOrganization((s) => s.workerOrganization);
  return (
    <WorkerGate>
      <WorkerAppointments key={org?.worker_id} />
    </WorkerGate>
  );
}
