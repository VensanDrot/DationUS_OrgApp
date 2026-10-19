import type { Href } from "expo-router";
export type AppLinkTarget = { destination: Href; permissions: string[]; organization: string | null; worker: boolean };
const id = "[a-fA-F0-9]{8}-[a-fA-F0-9]{4}-[a-fA-F0-9]{4}-[a-fA-F0-9]{4}-[a-fA-F0-9]{12}";
export function appLinkTarget(path: unknown): AppLinkTarget | null {
  if (typeof path !== "string" || path.length > 2048 || !path.startsWith("/") || path.startsWith("//") || /[\\\u0000-\u001f\u007f]/.test(path)) return null;
  try {
    const url = new URL(path,"https://internal.invalid");
    if (url.origin !== "https://internal.invalid" || url.hash || /%2f|%5c|%00/i.test(url.pathname)) return null;
    const organization = url.searchParams.get("org") || url.searchParams.get("organization");
    if (organization && !/^[a-zA-Z0-9_-]{1,128}$/.test(organization)) return null;
    const result = (destination: Href, permissions: string[], worker=false): AppLinkTarget => ({destination,permissions,organization,worker});
    const branchEdit = new RegExp(`^/branches/(${id})/edit$`).exec(url.pathname);
    if (branchEdit) return result({pathname:"/branch/edit/[id]",params:{id:branchEdit[1]}},["VIEW_BRANCHES","UPDATE_BRANCH"]);
    const teamEdit = new RegExp(`^/team/(members|workers)/(${id})/edit$`).exec(url.pathname);
    if(teamEdit) return result({pathname:teamEdit[1]==="members"?"/team/staff/[id]":"/team/worker/[id]",params:{id:teamEdit[2]}},["VIEW_WORKERS"]);
    const program = new RegExp(`^/classes/programs/(${id})$`).exec(url.pathname);
    if(program) return result({pathname:"/record/[kind]/[id]",params:{kind:"services",id:program[1]}},["VIEW_SERVICES"]);
    const intake = new RegExp(`^/intake-forms/(${id})$`).exec(url.pathname);
    if(intake) return result({pathname:"/intake-forms/[id]",params:{id:intake[1]}},["VIEW_SERVICES"]);
    const booking = new RegExp(`^/bookings/(${id})(/payments)?$`).exec(url.pathname);
    if (booking) return result({pathname:booking[2]?"/booking/payments/[id]":"/booking/[id]",params:{id:booking[1]}},booking[2]?["VIEW_BOOKINGS","VIEW_BILLING"]:["VIEW_BOOKINGS"]);
    const record = new RegExp(`^/(customers|branches|services)/(${id})$`).exec(url.pathname);
    if (record) return result({pathname:"/record/[kind]/[id]",params:{kind:record[1],id:record[2]}},[{customers:"VIEW_CUSTOMERS",branches:"VIEW_BRANCHES",services:"VIEW_SERVICES"}[record[1]]!]);
    if (url.pathname === "/classes") {
      const enrollment = url.searchParams.get("enrollment"), session = url.searchParams.get("session");
      if (enrollment || session) {
        const value=enrollment||session!;
        if (!new RegExp(`^${id}$`).test(value)) return null;
        return result({pathname:enrollment?"/enrollment/[id]":"/class/[id]",params:{id:value}},enrollment?["VIEW_BOOKINGS","VIEW_BILLING"]:["VIEW_BOOKINGS"]);
      }
    }
    if (url.pathname === "/bookings" && url.searchParams.has("rebook")) {
      const rebook = url.searchParams.get("rebook")!;
      if (!new RegExp(`^${id}$`).test(rebook)) return null;
      return result({pathname:"/booking/new",params:{rebook}},["VIEW_BOOKINGS","CREATE_BOOKING"]);
    }
    const routes: Record<string,[Href,string[]]> = {
      "/branches/new":["/branch/new",["VIEW_BRANCHES","CREATE_BRANCH"]],
      "/services/new":["/service/new",["VIEW_SERVICES","CREATE_SERVICE"]],
      "/services/categories":["/categories",["VIEW_SERVICES"]],
      "/classes/programs/new":["/class-program/new",["VIEW_SERVICES","CREATE_SERVICE"]],
      "/team/invite":["/team/invite",["VIEW_WORKERS","INVITE_WORKER"]],
      "/team/roles":["/team/roles",["VIEW_ROLES"]],
      "/workers":["/team",["VIEW_WORKERS"]],
      "/categories":["/categories",["VIEW_SERVICES"]],
      "/intake-forms":["/intake-forms",["VIEW_SERVICES"]],
      "/waitlist":["/waitlist",["VIEW_BOOKINGS"]],
      "/waitlist/new":["/waitlist/new",["VIEW_BOOKINGS"]],
      "/day-closures":["/day-closures",["VIEW_BOOKINGS"]],
      "/booking-recovery":["/booking-recovery",["VIEW_BOOKINGS"]],
      "/customer-follow-up":["/customer-follow-up",["VIEW_CUSTOMERS"]],
      "/customer-follow-up/settings":["/customer-follow-up/settings",["VIEW_CUSTOMERS"]],
      "/transactions":["/transactions",["VIEW_BILLING"]],
      "/recovery-report":["/recovery-report",["VIEW_BOOKINGS","VIEW_BILLING"]],
      "/worker-earnings":["/worker-earnings",["VIEW_BOOKINGS","VIEW_BILLING"]],
      "/docs":["/docs",[]],
      "/my-bookings/new":["/my-bookings/new",[]],
      "/dashboard":[ "/dashboard",[]], "/bookings":["/bookings",["VIEW_BOOKINGS"]],
      "/classes":["/classes",["VIEW_BOOKINGS"]], "/customers":["/customers",["VIEW_CUSTOMERS"]],
      "/branches":["/branches",["VIEW_BRANCHES"]], "/services":["/services",["VIEW_SERVICES"]],
      "/team":["/team",["VIEW_WORKERS"]], "/notifications":["/notifications",[]],
      "/action-inbox":["/action-inbox",["VIEW_BOOKINGS"]], "/my-day":["/my-day",[]], "/my-calendar":["/my-calendar",[]],
    };
    const route=routes[url.pathname];
    if (!route) return null;
    const date = url.searchParams.get("date");
    const worker = url.pathname === "/my-day" || url.pathname === "/my-calendar" || url.pathname === "/my-bookings/new";
    if (worker && url.pathname !== "/my-bookings/new" && date && /^\d{4}-\d{2}-\d{2}$/.test(date) && new Date(date).toISOString().slice(0,10) === date)
      return result({pathname:"/my-calendar",params:{date}},[],true);
    return result(route[0],route[1],worker);
  } catch { return null; }
}
export function appLinkReturn(value: unknown): Href | null {
  if (typeof value !== "string" || !value.startsWith("/open?")) return null;
  try { const path=new URL(value,"https://internal.invalid").searchParams.get("path");
    return appLinkTarget(path) ? {pathname:"/open",params:{path:path!}} as Href : null;
  } catch {return null;}
}
export function incomingAppLink(path: string, origin: string | undefined): string {
  if (!/^https?:/i.test(path)) return path;
  try {
    const url = new URL(path);
    if (!origin || url.origin !== new URL(origin).origin || url.protocol !== "https:" || url.username || url.password) return "/+not-found";
    if (/^\/(invite|customer-invite)\/[A-Za-z0-9_-]{20,256}$/.test(url.pathname)) return url.pathname;
    const target = url.pathname + url.search;
    return appLinkTarget(target) ? "/open?" + new URLSearchParams({path:target}) : "/+not-found";
  } catch {return "/+not-found";}
}
