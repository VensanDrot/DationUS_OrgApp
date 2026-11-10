import { ToastHost } from "../components/ToastHost";
import { useToast } from "../lib/toast";
import { PushNotificationsBridge } from "../components/PushNotifications";
import { restorePendingInvite } from "../lib/pendingInvite";
import { RealtimeBridge } from "../components/RealtimeBridge";
import { bindNativeQueryFocus } from "../lib/queryFocus";
import { UnsavedChangesDialog } from "../components/UnsavedChangesDialog";
import { WorkspaceHeader } from "../components/WorkspaceHeader";
import { useEffect, useRef, useState } from "react";
import {
  discardRestoredSession,
  restoreSession,
  useSession,
} from "../lib/session";
import { useOrganization } from "../lib/organizations";
import { Button, Label } from "../components/ui";
import { router, Stack, useRootNavigationState } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SafeAreaProvider } from "react-native-safe-area-context";
import {
  useFonts,
  Inter_400Regular,
  Inter_400Regular_Italic,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from "@expo-google-fonts/inter";
import { ActivityIndicator, View } from "react-native";
import { useTheme, fonts } from "../design/theme";
import { useT } from "../lib/i18n";
const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 30000 },
    mutations: { retry: false },
  },
});
let previousUserId = useSession.getState().user?.id;
useSession.subscribe((state) => {
  const nextId = state.user?.id;
  if (previousUserId && nextId !== previousUserId) {
    queryClient.clear();
    useToast.getState().dismiss();
    useOrganization.getState().select(null);
  }
  previousUserId = nextId;
});
export default function RootLayout() {
  useEffect(bindNativeQueryFocus, []);
  const { colors, dark } = useTheme();
  const t = useT();
  const ready = useSession((s) => s.ready);
  const [bootstrapReady, setBootstrapReady] = useState(false);
  const [sessionError, setSessionError] = useState(false);
  const attempt = useRef(0);
  const recoveryFlight = useRef(false);
  const returnToLogin = useRef(false);
  const [leaving, setLeaving] = useState(false);
  const [recoveryError, setRecoveryError] = useState(false);
  const navigation = useRootNavigationState();
  useEffect(() => {
    if (
      returnToLogin.current &&
      navigation?.key &&
      !sessionError &&
      bootstrapReady
    ) {
      router.replace("/login");
      returnToLogin.current = false;
    }
  }, [navigation?.key, sessionError, bootstrapReady]);
  const retrySession = () => {
    if (recoveryFlight.current) return;
    const current = ++attempt.current;
    setSessionError(false);
    setRecoveryError(false);
    void Promise.all([restoreSession(), restorePendingInvite()])
      .then(() => {
        if (current === attempt.current) setBootstrapReady(true);
      })
      .catch(() => {
        if (current === attempt.current) setSessionError(true);
      });
  };
  useEffect(() => {
    let active = true;
    const current = ++attempt.current;
    void Promise.all([restoreSession(), restorePendingInvite()])
      .then(() => {
        if (active && current === attempt.current) setBootstrapReady(true);
      })
      .catch(() => {
        if (active && current === attempt.current) setSessionError(true);
      });
    return () => {
      active = false;
    };
  }, []);
  const backToSignIn = async () => {
    if (recoveryFlight.current) return;
    recoveryFlight.current = true;
    ++attempt.current;
    setLeaving(true);
    setRecoveryError(false);
    try {
      await discardRestoredSession();
      queryClient.clear();
      useToast.getState().dismiss();
      useOrganization.getState().select(null);
      returnToLogin.current = true;
      setBootstrapReady(true);
      setSessionError(false);
    } catch {
      setRecoveryError(true);
    } finally {
      recoveryFlight.current = false;
      setLeaving(false);
    }
  };
  const [loaded, error] = useFonts({
    Inter_400Regular,
  Inter_400Regular_Italic,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });
  if (!sessionError && ((!loaded && !error) || !ready || !bootstrapReady))
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.page,
          justifyContent: "center",
        }}
      >
        <ActivityIndicator color={colors.brand} />
      </View>
    );
  if (sessionError)
    return (
      <View
        style={{
          flex: 1,
          padding: 30,
          justifyContent: "center",
          gap: 20,
          backgroundColor: colors.page,
        }}
      >
        <Label>
          {t(
            "Unable to restore your session. Check your connection and try again.",
          )}
        </Label>
        {recoveryError ? (
          <Label accessibilityRole="alert">
            {t(
              "Unable to clear this device's saved sign-in. Please try again.",
            )}
          </Label>
        ) : null}
        <Button label={t("Retry")} disabled={leaving} onPress={retrySession} />
        <Button
          variant="outline"
          label={t("Back to sign in")}
          loading={leaving}
          onPress={() => void backToSignIn()}
        />
      </View>
    );
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <RealtimeBridge />
        <PushNotificationsBridge />
        <StatusBar style={dark ? "light" : "dark"} />
        <Stack
          initialRouteName="index"
          screenOptions={{
            animation: "none",
            header: ({ options }) => (
              <WorkspaceHeader title={options.title ?? "Dation"} />
            ),
            headerStyle: { backgroundColor: colors.surface },
            headerTintColor: colors.text,
            headerTitleStyle: { fontFamily: fonts.semibold },
            contentStyle: { backgroundColor: colors.page },
          }}
        >
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="profile/setup" options={{ headerShown: false }} />
          <Stack.Screen name="pay/[token]" options={{ headerShown: false }} />
          <Stack.Screen
            name="save-card/[token]"
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="customer-invite/[token]"
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="invite/[token]"
            options={{ title: t("Invitation"), headerShown: false }}
          />
          <Stack.Screen
            name="worker-payment/[id]"
            options={{ title: t("Payments") }}
          />
          <Stack.Screen name="my-day" options={{ title: t("My day") }} />
          <Stack.Screen
            name="my-bookings/new"
            options={{ title: t("New booking") }}
          />
          <Stack.Screen
            name="my-calendar"
            options={{ title: t("My calendar") }}
          />
          <Stack.Screen name="dashboard" options={{ title: t("Dashboard") }} />
          <Stack.Screen
            name="categories"
            options={{ title: t("Categories") }}
          />
          <Stack.Screen name="docs" options={{ title: t("Documentation") }} />
          <Stack.Screen
            name="service/new"
            options={{ title: t("New service") }}
          />
          <Stack.Screen
            name="class-program/new"
            options={{ title: t("New class program") }}
          />
          <Stack.Screen
            name="service/edit/[id]"
            options={{ title: t("Edit service") }}
          />
          <Stack.Screen name="services" options={{ title: t("Services") }} />
          <Stack.Screen
            name="customer/new"
            options={{ title: t("Add customer") }}
          />
          <Stack.Screen
            name="customer/edit/[id]"
            options={{ title: t("Edit customer") }}
          />
          <Stack.Screen name="customers" options={{ title: t("Customers") }} />
          <Stack.Screen
            name="branch/new"
            options={{ title: t("New branch") }}
          />
          <Stack.Screen
            name="branch/edit/[id]"
            options={{ title: t("Edit branch") }}
          />
          <Stack.Screen name="branches" options={{ title: t("Branches") }} />
          <Stack.Screen name="workers" options={{ title: t("Team") }} />
          <Stack.Screen name="team/index" options={{ title: t("Team") }} />
          <Stack.Screen
            name="team/invite"
            options={{ title: t("Invite person") }}
          />
          <Stack.Screen
            name="team/[kind]/[id]"
            options={{ title: t("Team") }}
          />
          <Stack.Screen name="classes" options={{ title: t("Classes") }} />
          <Stack.Screen
            name="class/[id]"
            options={{ title: t("Class details") }}
          />
          <Stack.Screen
            name="profile"
            options={{ title: t("Account settings") }}
          />
          <Stack.Screen
            name="notifications"
            options={{ title: t("Notifications") }}
          />
          <Stack.Screen
            name="transactions"
            options={{ title: t("Transactions") }}
          />
          <Stack.Screen
            name="worker-earnings"
            options={{ title: t("Worker earnings") }}
          />
          <Stack.Screen
            name="booking/new"
            options={{ title: t("New booking") }}
          />
          <Stack.Screen
            name="booking/payments/[id]"
            options={{ title: t("Payments") }}
          />
          <Stack.Screen
            name="photos/[kind]/[id]"
            options={{ title: t("Manage photos") }}
          />
          <Stack.Screen
            name="record/[kind]/[id]"
            options={{ title: t("Details") }}
          />
          <Stack.Screen
            name="forgot-password"
            options={{ title: t("Reset password"), headerShown: false }}
          />
          <Stack.Screen
            name="register"
            options={{ title: t("Create account"), headerShown: false }}
          />
          <Stack.Screen
            name="legal/[document]"
            options={{ title: t("Legal") }}
          />
          <Stack.Screen
            name="login"
            options={{ title: t("Sign in"), headerShown: false }}
          />
          <Stack.Screen
            name="organizations"
            options={{ title: t("Workspace") }}
          />
          <Stack.Screen
            name="action-inbox"
            options={{ title: t("Needs attention") }}
          />
          <Stack.Screen
            name="waitlist/index"
            options={{ title: t("Waitlist") }}
          />
          <Stack.Screen
            name="waitlist/new"
            options={{ title: t("Add to waitlist") }}
          />
          <Stack.Screen
            name="day-closures"
            options={{ title: t("Day closures") }}
          />
          <Stack.Screen
            name="booking-recovery"
            options={{ title: t("Cancellation recovery") }}
          />
          <Stack.Screen
            name="recovery-report"
            options={{ title: t("Recovery report") }}
          />
          <Stack.Screen
            name="customer-follow-up/index"
            options={{ title: t("Customer follow-up") }}
          />
          <Stack.Screen
            name="customer-follow-up/settings"
            options={{ title: t("Rebooking reminders") }}
          />
          <Stack.Screen
            name="intake-forms/index"
            options={{ title: t("Pre-visit questions") }}
          />
          <Stack.Screen
            name="intake-forms/[id]"
            options={{ title: t("Pre-visit questions") }}
          />
          <Stack.Screen
            name="enrollment/[id]"
            options={{ title: t("Enrollment") }}
          />
          <Stack.Screen
            name="team/roles"
            options={{ title: t("Roles & permissions") }}
          />
          <Stack.Screen
            name="organization-settings"
            options={{ title: t("Organization settings") }}
          />
          <Stack.Screen
            name="create-organization"
            options={{ title: t("Create organization") }}
          />
          <Stack.Screen name="home" options={{ title: t("Workspace") }} />
          <Stack.Screen name="bookings" options={{ title: t("Bookings") }} />
          <Stack.Screen
            name="booking/[id]"
            options={{ title: t("Booking details") }}
          />
          <Stack.Screen
            name="legal-acceptance"
            options={{ title: t("Review updated terms") }}
          />
          <Stack.Screen name="+not-found" options={{ title: t("Page not found") }} />
          <Stack.Screen name="open" options={{ title: t("Open in Dation") }} />
          <Stack.Screen name="workspace" options={{ headerShown: false }} />
          <Stack.Screen name="module/[id]" options={{ headerShown: false }} />
          <Stack.Screen name="appearance" options={{ headerShown: false }} />
        </Stack>
        <UnsavedChangesDialog />
        <ToastHost />
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
