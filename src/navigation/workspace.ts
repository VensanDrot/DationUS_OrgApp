import { permits, type Organization } from "../lib/organizations";

// Only connected native destinations belong in the user-facing navigation.
export const workspaceGroups = [
  {
    label: "Overview",
    items: [
      {
        path: "/dashboard",
        label: "Dashboard",
        icon: "dashboard",
        permissions: ["VIEW_BOOKINGS"],
      },
      {
        path: "/action-inbox",
        label: "Needs attention",
        icon: "inbox",
        permissions: ["VIEW_BOOKINGS"],
      },
    ],
  },
  {
    label: "Scheduling",
    items: [
      {
        path: "/bookings",
        label: "Bookings",
        icon: "calendar",
        permissions: ["VIEW_BOOKINGS"],
      },
      {
        path: "/classes",
        label: "Classes",
        icon: "classes",
        permissions: ["VIEW_BOOKINGS"],
      },
      {
        path: "/waitlist",
        label: "Waitlist",
        icon: "classes",
        permissions: ["VIEW_BOOKINGS"],
      },
      {
        path: "/day-closures",
        label: "Day closures",
        icon: "closure",
        permissions: ["VIEW_BOOKINGS"],
      },
      {
        path: "/booking-recovery",
        label: "Cancellation recovery",
        icon: "calendar",
        permissions: ["VIEW_BOOKINGS"],
      },
    ],
  },
  {
    label: "Business",
    items: [
      {
        path: "/branches",
        label: "Branches",
        icon: "branch",
        permissions: ["VIEW_BRANCHES"],
      },
      {
        path: "/services",
        label: "Services",
        icon: "service",
        permissions: ["VIEW_SERVICES"],
      },
      {
        path: "/categories",
        label: "Categories",
        icon: "tags",
        permissions: ["VIEW_SERVICES"],
        organizationWide: true,
      },
      {
        path: "/intake-forms",
        label: "Pre-visit questions",
        icon: "intake",
        permissions: ["MANAGE_INTAKE"],
        organizationWide: true,
      },
    ],
  },
  {
    label: "People",
    items: [
      {
        path: "/customers",
        label: "Customers",
        icon: "customer",
        permissions: ["VIEW_CUSTOMERS"],
      },
      {
        path: "/customer-follow-up",
        label: "Customer follow-up",
        icon: "calendar",
        permissions: ["VIEW_CUSTOMERS", "VIEW_BOOKINGS"],
      },
      {
        path: "/team",
        label: "Team",
        icon: "team",
        permissions: ["VIEW_WORKERS"],
      },
      {
        path: "/team/roles",
        label: "Roles & permissions",
        icon: "shield",
        permissions: ["VIEW_ROLES"],
      },
    ],
  },
  {
    label: "Payments & reports",
    items: [
      {
        path: "/transactions",
        label: "Transactions",
        icon: "receipt",
        permissions: ["VIEW_BILLING"],
      },
      {
        path: "/recovery-report",
        label: "Recovery report",
        icon: "chart",
        permissions: ["VIEW_BILLING", "VIEW_BOOKINGS"],
      },
      {
        path: "/worker-earnings",
        label: "Worker earnings",
        icon: "chart",
        permissions: ["VIEW_BILLING", "VIEW_BOOKINGS"],
      },
    ],
  },
  {
    label: "Help",
    items: [
      { path: "/docs", label: "Documentation", icon: "help", permissions: [] },
    ],
  },
] as const;
export function visibleWorkspaceGroups(org: Organization) {
  return workspaceGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) =>
        permits(
          org,
          [...item.permissions],
          "organizationWide" in item && item.organizationWide,
        ),
      ),
    }))
    .filter((group) => group.items.length);
}
export function workspaceLanding(org: Organization) {
  return (
    visibleWorkspaceGroups(org).find((g) => g.label !== "Help")?.items[0]
      ?.path ?? "/profile"
  );
}
