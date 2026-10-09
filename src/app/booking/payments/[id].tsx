import { LoadingState } from "../../../components/LoadingState";
import { router, useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { OrganizationGate } from "../../../components/OrganizationGate";
import { ManagementPaymentRequests } from "../../../components/bookings/ManagementPaymentRequests";
import { Payments } from "../../../components/Payments";
import { BackButton } from "../../../components/ListControls";
import { Screen } from "../../../components/ui";
import { ErrorState } from "../../../components/PageElements";
import { useOrganization } from "../../../lib/organizations";
import { api, errorText, useSession } from "../../../lib/session";
import { useT } from "../../../lib/i18n";
import type { BookingDetail } from "../../../types/booking.types";
export default function Page() {
  const { id, action, principal } = useLocalSearchParams<{
    id: string;
    action?: string;
    principal?: string;
  }>();
  const orgId = useOrganization((s) => s.organization?.id);
  const userId = useSession((s) => s.user?.id);
  return (
    <OrganizationGate permissions={["VIEW_BOOKINGS", "VIEW_BILLING"]}>
      <Details key={`${orgId}:${userId}:${id}`} id={id} action={action} principal={principal} />
    </OrganizationGate>
  );
}
function Details({ id, action, principal }: { id: string; action?: string; principal?: string }) {
  const org = useOrganization((s) => s.organization)!;
  const user = useSession((s) => s.user)!;
  const t = useT();
  const query = useQuery({
    queryKey: ["org", org.id, user.id, "booking", id],
    queryFn: async ({ signal }) =>
      (
        await api.get<BookingDetail>(
          `/orgs/${org.id}/bookings/${encodeURIComponent(id)}`,
          { signal },
        )
      ).data,
  });
  if (query.isError && !query.data)
    return (
      <Screen>
        <BackButton
          label={t("Booking details")}
          onPress={() =>
            router.canGoBack()
              ? router.back()
              : router.replace({ pathname: "/booking/[id]", params: { id } })
          }
        />
        <ErrorState
          message={errorText(query.error, t("Unable to load. Try again."))}
          onRetry={() => {
            void query.refetch();
          }}
        />
      </Screen>
    );
  if (!query.data)
    return (
      <Screen>
        <BackButton
          label={t("Booking details")}
          onPress={() =>
            router.canGoBack()
              ? router.back()
              : router.replace({ pathname: "/booking/[id]", params: { id } })
          }
        />
        <LoadingState />
      </Screen>
    );
  return (
    <Payments
      id={id}
      initialAction={action}
      onBack={() =>
        router.canGoBack()
          ? router.back()
          : router.replace({ pathname: "/booking/[id]", params: { id } })
      }
      paymentLink={(cashBusy, onLinkBusy, onCollectionBlocked) => (
        <ManagementPaymentRequests
          initialPrincipal={principal}
          booking={query.data!}
          bookingBlocked={cashBusy || query.isFetching || query.isError}
          onBusyChange={onLinkBusy}
          onCollectionBlockedChange={onCollectionBlocked}
        />
      )}
      booking={query.data}
      bookingRefreshing={query.isFetching}
      bookingError={
        query.isError
          ? errorText(query.error, t("Unable to load. Try again."))
          : undefined
      }
      onRefreshBooking={() => {
        void query.refetch();
      }}
    />
  );
}
