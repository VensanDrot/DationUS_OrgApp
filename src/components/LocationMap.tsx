import { useState } from "react";
import { View, Linking } from "react-native";
import { WebView } from "react-native-webview";
import { Button, Muted } from "./ui";
import { useT } from "../lib/i18n";
export function LocationMap({ address }: { address: string }) {
  return <MapContent key={address} address={address} />;
}
function MapContent({ address }: { address: string }) {
  const t = useT();
  const [failed, setFailed] = useState(false);
  const uri = `https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`;
  return (
    <View style={{ height: 224 }}>
      {failed ? (
        <View style={{ flex: 1, justifyContent: "center", gap: 12 }}>
          <Muted>{t("Unable to load the map.")}</Muted>
          <Button
            variant="outline"
            label={t("Retry")}
            onPress={() => setFailed(false)}
          />
        </View>
      ) : (
        <WebView
          key={uri}
          source={{
            html: `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body,iframe{margin:0;width:100%;height:100%;border:0;overflow:hidden}</style></head><body><iframe title="Map" src="${uri.replaceAll("&", "&amp;")}" referrerpolicy="no-referrer-when-downgrade"></iframe></body></html>`,
          }}
          style={{ flex: 1 }}
          accessibilityLabel={`${t("Location preview")}: ${address}`}
          onError={() => setFailed(true)}
          onHttpError={() => setFailed(true)}
          originWhitelist={["https://*"]}
          sharedCookiesEnabled={false}
          thirdPartyCookiesEnabled={false}
          javaScriptCanOpenWindowsAutomatically={false}
          setSupportMultipleWindows
          onOpenWindow={(event) => {
            const target = event.nativeEvent.targetUrl;
            if (/^https:\/\//.test(target))
              void Linking.openURL(target).catch(() => setFailed(true));
          }}
          onShouldStartLoadWithRequest={(request) => {
            if (
              !request.isTopFrame ||
              request.url === uri ||
              request.url === "about:blank"
            )
              return true;
            if (/^https:\/\/(?:www\.)?google\.[^/]+\/maps/.test(request.url))
              return true;
            if (/^https:\/\//.test(request.url))
              void Linking.openURL(request.url).catch(() => setFailed(true));
            return false;
          }}
        />
      )}
    </View>
  );
}
