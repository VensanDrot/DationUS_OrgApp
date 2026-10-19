import { incomingAppLink } from "../lib/appLink";
export function redirectSystemPath({path}: {path: string; initial: boolean}) {
  return incomingAppLink(path, process.env.EXPO_PUBLIC_APP_LINK_ORIGIN);
}
