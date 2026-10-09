export type BackTarget = { href: string; label: string };
/** Safe parents also work when a screen was opened via replace or a deep link. */
export function workspaceBackTarget(
  path: string,
  worker = false,
  signedIn = true,
): BackTarget | null {
  const home = {
    href: worker ? "/my-day" : "/home",
    label: worker ? "My day" : "Workspace",
  };
  if (
    [
      "/",
      "/home",
      "/workspace",
      "/dashboard",
      "/my-day",
      "/login",
      "/legal-acceptance",
    ].includes(path)
  )
    return null;
  if (!signedIn) return { href: "/login", label: "Sign in" };
  if (
    path.startsWith("/worker-payment/") ||
    path.startsWith("/my-bookings/") ||
    path === "/my-calendar"
  )
    return { href: "/my-day", label: "My day" };
  const photos = path.match(
    /^\/photos\/(services|branches|workers|categories)\/([^/]+)$/,
  );
  if (photos)
    return photos[1] === "categories"
      ? { href: "/categories", label: "Categories" }
      : photos[1] === "workers"
        ? { href: `/team/worker/${photos[2]}`, label: "Worker profile" }
        : {
            href: `/record/${photos[1]}/${photos[2]}`,
            label:
              photos[1] === "services" ? "Service details" : "Branch details",
          };
  const payment = path.match(/^\/booking\/payments\/([^/]+)$/);
  if (payment)
    return { href: `/booking/${payment[1]}`, label: "Booking details" };
  if (path.startsWith("/booking/"))
    return { href: "/bookings", label: "Bookings" };
  const serviceEdit = path.match(/^\/service\/edit\/([^/]+)$/);
  if (serviceEdit)
    return {
      href: `/record/services/${serviceEdit[1]}`,
      label: "Service details",
    };
  const edit = path.match(/^\/(customer|branch)\/edit\/([^/]+)$/);
  if (edit)
    return {
      href: `/record/${edit[1] === "customer" ? "customers" : "branches"}/${edit[2]}`,
      label: edit[1] === "customer" ? "Customer" : "Branch",
    };
  const record = path.match(
    /^\/record\/(customers|branches|services|workers)\/[^/]+$/,
  );
  if (record)
    return {
      href: record[1] === "workers" ? "/team" : `/${record[1]}`,
      label: {
        customers: "Customers",
        branches: "Branches",
        services: "Services",
        workers: "Team",
      }[record[1]]!,
    };
  if (path.startsWith("/customer/"))
    return { href: "/customers", label: "Customers" };
  if (path.startsWith("/branch/"))
    return { href: "/branches", label: "Branches" };
  if (path.startsWith("/service/"))
    return { href: "/services", label: "Services" };
  if (path.startsWith("/class-program/"))
    return { href: "/classes?view=programs", label: "Classes" };
  if (path.startsWith("/class/") || path.startsWith("/enrollment/"))
    return { href: "/classes", label: "Classes" };
  if (path.startsWith("/team/")) return { href: "/team", label: "Team" };
  if (path.startsWith("/intake-forms/"))
    return { href: "/intake-forms", label: "Pre-visit questions" };
  if (path.startsWith("/waitlist/"))
    return { href: "/waitlist", label: "Waitlist" };
  if (path.startsWith("/customer-follow-up/"))
    return { href: "/customer-follow-up", label: "Customer follow-up" };
  if (path.startsWith("/legal/"))
    return { href: "/profile", label: "Account settings" };
  return home;
}
