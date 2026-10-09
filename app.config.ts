import type { ConfigContext, ExpoConfig } from "expo/config";
export default ({ config }: ConfigContext): ExpoConfig => {
  const projectId = process.env.EXPO_PUBLIC_EAS_PROJECT_ID?.trim();
  if (projectId && !/^[a-f0-9-]{36}$/i.test(projectId))
    throw new Error("EXPO_PUBLIC_EAS_PROJECT_ID must be a UUID");
  return {
    ...config,
    name: config.name ?? "Dation Business",
    slug: config.slug ?? "dationus-org-app",
    extra: {
      ...config.extra,
      ...(projectId ? { eas: { ...config.extra?.eas, projectId } } : {}),
    },
    android: {
      ...config.android,
      ...(process.env.GOOGLE_SERVICES_JSON
        ? { googleServicesFile: process.env.GOOGLE_SERVICES_JSON }
        : {}),
    },
  };
};
