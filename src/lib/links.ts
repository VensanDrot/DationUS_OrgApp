import { Linking } from "react-native";
// Explicitly configured; never send staff session credentials to a browser or accept a URL from route params.
export function orgWebsiteUrl(path = "/") {
  const base = process.env.EXPO_PUBLIC_ORG_WEB_URL;
  if (!base) throw new Error("Website address is not configured.");
  const url = new URL(base);
  if (url.protocol !== "https:" && (!__DEV__ || url.protocol !== "http:"))
    throw new Error("The website must use HTTPS.");
  if (url.username || url.password) throw new Error("Invalid website address.");
  if (!path.startsWith("/") || path.startsWith("//"))
    throw new Error("Invalid page.");
  return new URL(path, url.origin).toString();
}
export async function openOrgWebsite(path = "/") {
  await Linking.openURL(orgWebsiteUrl(path));
}
