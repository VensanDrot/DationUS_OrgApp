import type { Href } from "expo-router";
// Only known internal destinations may be opened from server-provided action URLs.
export function actionDestination(href: string): Href | null {
  if (
    !href.startsWith("/") ||
    href.startsWith("//") ||
    /[\\\u0000-\u001f\u007f]/.test(href)
  )
    return null;
  let url: URL;
  try {
    url = new URL(href, "https://internal.invalid");
  } catch {
    return null;
  }
  if (url.origin !== "https://internal.invalid") return null;
  const parts = url.pathname.split("/").filter(Boolean);
  if (
    (parts[0] === "invite" || parts[0] === "customer-invite") &&
    parts.length === 2 &&
    /^[A-Za-z0-9_-]{20,256}$/.test(parts[1])
  )
    return {
      pathname:
        parts[0] === "invite" ? "/invite/[token]" : "/customer-invite/[token]",
      params: { token: parts[1] },
    };
  if (parts[0] === "bookings" && parts.length === 2)
    return { pathname: "/booking/[id]", params: { id: parts[1] } };
  if (parts[0] === "customers" && parts.length === 2)
    return {
      pathname: "/record/[kind]/[id]",
      params: { kind: "customers", id: parts[1] },
    };
  if (url.pathname === "/classes") {
    const enrollment = url.searchParams.get("enrollment"),
      session = url.searchParams.get("session");
    if (enrollment)
      return { pathname: "/enrollment/[id]", params: { id: enrollment } };
    if (session) return { pathname: "/class/[id]", params: { id: session } };
    return "/classes";
  }
  if (url.pathname === "/day-closures" || url.pathname === "/booking-recovery")
    return {
      pathname: url.pathname,
      params: { closure: url.searchParams.get("closure") ?? "" },
    } as Href;
  if (
    ["/team", "/waitlist", "/customer-follow-up", "/transactions"].includes(
      url.pathname,
    )
  )
    return url.pathname as Href;
  return null;
}
