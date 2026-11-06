import type { ConfigContext, ExpoConfig } from "expo/config";
export default ({ config }: ConfigContext): ExpoConfig => {
  const projectId = process.env.EXPO_PUBLIC_EAS_PROJECT_ID?.trim();
  if (projectId && !/^[a-f0-9-]{36}$/i.test(projectId))
    throw new Error("EXPO_PUBLIC_EAS_PROJECT_ID must be a UUID");
  // Opt-in only after the association files are hosted on this exact HTTPS origin.
  const linkOrigin = process.env.EXPO_PUBLIC_APP_LINK_ORIGIN?.trim();
  let linkHost: string | undefined;
  if (linkOrigin) {
    const url = new URL(linkOrigin);
    if (url.protocol !== "https:" || url.username || url.password || url.port ||
        url.pathname !== "/" || url.search || url.hash ||
        !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(url.hostname))
      throw new Error("EXPO_PUBLIC_APP_LINK_ORIGIN must be a public HTTPS origin");
    linkHost = url.hostname;
  }
  return {
    ...config,
    name: config.name ?? "Dation Business",
    slug: config.slug ?? "dationus-org-app",
    extra: {
      ...config.extra,
      ...(projectId ? { eas: { ...config.extra?.eas, projectId } } : {}),
    },
    ios: {
      ...config.ios,
      ...(linkHost ? { associatedDomains: [...new Set([...(config.ios?.associatedDomains ?? []), `applinks:${linkHost}`])] } : {}),
    },
    android: {
      ...config.android,
      ...(linkHost ? { intentFilters: [...(config.android?.intentFilters ?? []), {
        action: "VIEW", autoVerify: true, category: ["BROWSABLE", "DEFAULT"],
        data: [
          ...["/invite/", "/bookings/", "/customers/", "/branches/", "/services/", "/classes/", "/team/", "/intake-forms/", "/waitlist/", "/customer-follow-up/"].map(pathPrefix=>({scheme:"https",host:linkHost,pathPrefix})),
          ...["/bookings", "/customers", "/branches", "/services", "/classes", "/team", "/notifications", "/action-inbox", "/dashboard", "/my-day", "/my-calendar", "/my-bookings/new", "/workers", "/categories", "/intake-forms", "/waitlist", "/day-closures", "/booking-recovery", "/customer-follow-up", "/transactions", "/recovery-report", "/worker-earnings", "/docs"].map(path=>({scheme:"https",host:linkHost,path})),
        ],
      }] } : {}),
      ...(process.env.GOOGLE_SERVICES_JSON
        ? { googleServicesFile: process.env.GOOGLE_SERVICES_JSON }
        : {}),
    },
  };
};
