import { isAxiosError } from "axios";
import { LoadingState } from "../../components/LoadingState";
import { router, useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { WorkerGate } from "../../components/WorkerGate";
import { Payments } from "../../components/Payments";
import { WorkerPaymentLink } from "../../components/WorkerPaymentLink";
import { useOrganization } from "../../lib/organizations";
import { Screen, Title, Label, Button } from "../../components/ui";
import { useT } from "../../lib/i18n";
import { fetchWorkerBookings } from "../../lib/workerBookings";
import { BackButton } from "../../components/ListControls";
import { errorText, useSession } from "../../lib/session";
export default function Page() {
  return (
    <WorkerGate>
      <Details />
    </WorkerGate>
  );
}
function Details() {
  const { id, date } = useLocalSearchParams<{ id: string; date: string }>();
  const worker = useOrganization((s) => s.workerOrganization)!;
  const t = useT();
  const userId = useSession((s) => s.user?.id);
  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(date ?? "");
  const q = useQuery({
    queryKey: ["worker", worker.id, userId, "bookings", date, worker.worker_id, { branches: worker.branches.map((branch) => branch.id).sort(), permissions: [...worker.permissions].sort() }],
    enabled: validDate,
    queryFn: ({ signal }) => fetchWorkerBookings(worker.id, { date }, signal),
  });
  const readStatus = isAxiosError(q.error) ? q.error.response?.status : undefined;
  const booking = [401, 403, 404].includes(readStatus ?? 0)
    ? undefined
    : q.data?.find((b) => b.id === id);
  const allowed = worker.permissions.some((p) =>
    ["RECORD_OWN_PAYMENT", "SEND_OWN_PAYMENT_LINK"].includes(p),
  );
  if (
    !allowed ||
    !validDate ||
    (q.isSuccess && (!booking || booking.worker_can_manage === false))
  )
    return (
      <Screen>
        <BackButton
          label={t("My day")}
          onPress={() =>
            router.canGoBack() ? router.back() : router.replace("/my-day")
          }
        />
        <Title>{t("Access denied")}</Title>
      </Screen>
    );
  if (!booking)
    return (
      <Screen>
        <BackButton
          label={t("My day")}
          onPress={() =>
            router.canGoBack() ? router.back() : router.replace("/my-day")
          }
        />
        {q.error ? (
          <Label accessibilityRole="alert">
            {errorText(q.error, t("Unable to load. Try again."))}
          </Label>
        ) : (
          <LoadingState />
        )}
        {q.error ? (
          <Button
            label={t("Retry")}
            onPress={() => {
              void q.refetch();
            }}
          />
        ) : null}
      </Screen>
    );
  return (
    <Payments
      worker
      onBack={() =>
        router.canGoBack() ? router.back() : router.replace("/my-day")
      }
      booking={booking}
      bookingRefreshing={q.isFetching}
      bookingError={
        q.isError
          ? errorText(q.error, t("Unable to load. Try again."))
          : undefined
      }
      onRefreshBooking={() => {
        void q.refetch();
      }}
      key={`${worker.id}-${worker.worker_id}-${userId}-${id}`}
      id={id}
      paymentLink={
        worker.permissions.includes("SEND_OWN_PAYMENT_LINK")
          ? (manualBusy, onLinkBusy, onCollectionBlocked) => (
              <WorkerPaymentLink
                booking={booking}
                bookingBlocked={manualBusy || q.isFetching || q.isError}
                onBusyChange={onLinkBusy}
                onCollectionBlockedChange={onCollectionBlocked}
              />
            )
          : undefined
      }
    />
  );
}
