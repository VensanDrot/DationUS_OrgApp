import type { Href } from "expo-router";
import { actionDestination } from "./actionDestination";
import {
  permits,
  type Organization,
  type WorkerOrganization,
} from "./organizations";
import type { AppNotification } from "../types/notification.types";
type Access = {
  organization: Organization | null;
  organizations: Organization[];
  workerOrganizations: WorkerOrganization[];
};
type Target =
  | {
      destination: Href | null;
      organization?: Organization;
      worker?: WorkerOrganization;
      error?: undefined;
    }
  | {
      error: string;
      destination?: undefined;
      organization?: never;
      worker?: never;
    };
export function notificationDestination(
  item: AppNotification,
  access: Access,
): Target {
  const destination = item.action_url
    ? actionDestination(item.action_url)
    : null;
  if (item.action_url && !destination)
    return {
      error:
        "This action is not available in the app yet. Open the organization website to continue.",
    };
  // Invitations precede membership. Their token screens enforce their own access checks.
  if (
    destination &&
    typeof destination === "object" &&
    ["/invite/[token]", "/customer-invite/[token]"].includes(
      destination.pathname,
    )
  )
    return { destination };
  const organization = item.organization
    ? access.organizations.find((o) => o.id === item.organization!.id)
    : (access.organization ?? undefined);
  if (item.type === "STAFF_BOOKING_UPDATED" && destination && item.action_url &&
      new URL(item.action_url, "https://internal.invalid").searchParams.has("enrollment") &&
      (!organization || !permits(organization, ["VIEW_BOOKINGS", "VIEW_BILLING"]))) {
    return { error: "Your role does not have access to this page." };
  }
  if (item.type === "STAFF_BOOKING_UPDATED" && destination && item.organization &&
      (!organization || !permits(organization, ["VIEW_BOOKINGS"]))) {
    const worker = access.workerOrganizations.find(o => o.id === item.organization!.id);
    if (worker && !new URL(item.action_url!, "https://internal.invalid").searchParams.has("enrollment")) {
      const date = new URL(item.action_url!, "https://internal.invalid").searchParams.get("date") ?? "";
      return { worker, destination: {pathname:"/my-calendar", params: {date}} };
    }
    return { error: "You do not have access to this organization." };
  }
  if (destination === "/team") {
    if (organization)
      return {
        organization,
        destination: permits(organization, ["VIEW_WORKERS"])
          ? "/team"
          : "/workspace",
      };
    const worker = item.organization
      ? access.workerOrganizations.find((o) => o.id === item.organization!.id)
      : undefined;
    if (worker) return { worker, destination: "/my-day" };
    // Access can have been removed by the very event being opened.
    return { destination: "/" };
  }
  if (destination && item.organization && !organization)
    return { error: "You do not have access to this organization." };
  return {
    destination,
    ...(destination && item.organization && organization
      ? { organization }
      : {}),
  };
}
