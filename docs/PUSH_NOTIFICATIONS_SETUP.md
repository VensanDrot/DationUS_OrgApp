# Setting up phone notifications for Dation

This guide is for you as the app owner. Phone notifications are optional alerts on an iPhone, iPad or Android device when Dation is closed. The notification bell inside Dation already works separately. You can keep using the app without setting up phone alerts.

**Current status:** the app and backend are prepared, but real phone delivery is not enabled or verified. Apple, Google and Expo credentials still need to be configured, followed by a new app build and device testing. No production account, signing certificate or cloud project was created for you.

## What has been prepared

Account settings has a **Phone notifications** section. Once configured, the user can enable alerts, decline the permission request, retry registration, open device settings, or turn alerts off. There is no surprise permission prompt at sign-in.

The server registers each device against the signed-in account and session, with up to 20 registered sign-ins per account. The delivery worker checks the session again, retries temporary failures, checks provider receipts and removes invalid device tokens. Logging out prevents further sends for that session; a notification already handed to Apple or Google can still arrive.

Lock-screen text says only that there is a new Dation notification, in English, Spanish or Russian. Customer names, appointment details and payment amounts are omitted. Tapping opens the authenticated notification inbox, with a check that it belongs to the current account. It does not follow arbitrary links sent in a notification.

This first version sends **new, unread, saved staff inbox events**, such as invitation acceptance/decline and staff access changes. It does not yet generate push alerts for every booking change, pending invitation represented only as a virtual inbox item, or dynamic Needs attention item. Those event types need a separate recipient and deduplication design. Booking creation does not depend on push.

## The three accounts you need

| Account | Purpose | What you need to do |
| --- | --- | --- |
| Expo | Builds the app and relays pushes | Create or sign in to the business-owned Expo account and create a project for Dation Business. |
| Apple Developer | Authorizes iOS builds and Apple push delivery | Use the team that will publish the app. Paid membership is required for the credentials in this workflow. |
| Firebase | Supplies Android push configuration through Firebase Cloud Messaging, or FCM | Create a Firebase project and add the Dation Android app. |

APNs means Apple's push service; FCM means Google's. You do not need to build either service yourself. Expo connects to them. The official [Expo setup guide](https://docs.expo.dev/push-notifications/push-notifications-setup/) explains the platform credential requirements.

## Step 1 Connect the Expo project

1. Sign in at [Expo](https://expo.dev/) and create/select the Dation Business project under the account that should own it.
2. Copy its **Project ID**, a UUID. This is an identifier, not a password.
3. In the mobile repository, add it to your local `.env.local`:

   ```dotenv
   EXPO_PUBLIC_EAS_PROJECT_ID=YOUR_PROJECT_ID
   ```

4. Put the same value in the EAS build environment. `app.config.ts` places it in `extra.eas.projectId`. Keep development and production projects, tokens and API environments consistent.
5. Sign in to the build tool from the app folder:

   ```sh
   cd /Users/vensandrot/Documents/repositories/DationUS_OrgApp
   npx eas-cli@latest login
   ```

The project identifier links generated push tokens to this Expo project. See [Expo project ID configuration](https://docs.expo.dev/push-notifications/push-notifications-setup/#configure-projectid).

## Step 2 Set up iPhone and iPad delivery

Use your Apple Developer team when configuring the iOS build. The current bundle identifier is `com.dationus.orgapp`. Register the test device when requested. During the development-build credential flow, allow EAS to configure push notifications and create/select an Apple Push Notifications key. Keep the key in the credential manager, not in Git or chat. See [Expo iOS credential instructions](https://docs.expo.dev/push-notifications/push-notifications-setup/#get-credentials-for-development-builds).

This step requires your Apple account access. It has deliberately not been performed automatically.

## Step 3 Set up Android delivery

1. In Firebase, add an Android app with package name **`com.dationus.orgapp`**.
2. Download its **google-services.json** configuration file. Keep the local file outside tracked source, or use the ignored filename at the app root.
3. Set `GOOGLE_SERVICES_JSON` to its path. For EAS, provide a **file environment variable** with this name; `app.config.ts` uses its supplied path.
4. Follow the Firebase/Google Cloud steps to create the FCM V1 service-account credentials and upload them to EAS for this Android app. The service-account JSON is a server credential; it is different from google-services.json and must never be bundled into the app.

Follow the [official FCM V1 walkthrough](https://docs.expo.dev/push-notifications/fcm-credentials/) for the current console screens and required permissions.

## Step 4 Configure the server

These are developer/deployment steps. You can hand this section to whoever runs the backend.

1. Apply migrations, including `20261008000800_staff_push`, using the normal deployment process. This migration adds device and delivery tables; it does not alter bookings or worker permissions.
2. Enable Expo's enhanced push security and create the server access token described in [Expo push security](https://docs.expo.dev/push-notifications/sending-notifications/#additional-security).
3. Configure these variables on the **API and background-worker environment**, using the deployment secret store for the token:

   ```dotenv
   STAFF_PUSH_ENABLED=true
   EXPO_PUSH_PROJECT_ID=THE_SAME_PROJECT_ID_AS_THE_APP
   EXPO_PUSH_ACCESS_TOKEN=SERVER_SECRET_FROM_EXPO
   ```

4. Restart the API and background workers. The `staff-push` job must be enabled and healthy. If any required setting is missing, the feature stays unavailable.
5. Ensure the server can reach `https://exp.host` over HTTPS.

**Never put EXPO_PUSH_ACCESS_TOKEN, an Apple private key, or a Firebase service-account key in EXPO_PUBLIC variables.** Those public variables are included in the app. The API's authenticated `/notifications/push/config` endpoint returns only availability and project ID, never the access token.

## Step 5 Build and install the app

New native notification code requires a new binary. Restarting Metro alone is insufficient. Configure the build environment's real HTTPS API address and Org website address, then build when you are ready:

```sh
npx eas-cli@latest build --profile development --platform ios
npx eas-cli@latest build --profile development --platform android
```

Install on your test devices, start the development server and sign in. For a phone accessing a local API, use the computer's reachable LAN address rather than `localhost`; production builds require HTTPS. Use a development build, not Expo Go, for this acceptance pass. See the [Expo notifications reference](https://docs.expo.dev/versions/v57.0.0/sdk/notifications/).

## Step 6 Prove delivery before enabling it for everyone

1. Open **Account settings → Phone notifications → Enable phone notifications**. Accept the device prompt. The app should show **Enabled on this device** only after server registration succeeds.
2. With disposable test accounts, cause a supported staff inbox event, for example acceptance of an invitation issued by the signed-in test account. Keep the receiving app in the background. Do not use real customer data for the test.
3. Check the phone alert, tap it and confirm that the correct inbox opens. Repeat with the app fully closed, then while it is open. Foreground delivery refreshes data without a duplicate system banner.
4. Deny permission and test the settings/retry path. Turn off alerts in the app and confirm that new events stop. Also test disabling alerts in the phone's system settings and reopening the app.
5. Log out, create another supported event for the old account and verify no new send occurs for its revoked session. Sign in as a different test account and confirm old notification taps cannot open the new account's records.
6. Repeat on iPhone, iPad and Android, with each supported language. Check offline recovery and revoked sessions.

Push is a convenience, not a guaranteed delivery mechanism. The in-app inbox remains the source of truth. An Expo receipt confirms provider handoff, not that someone saw the alert; an uncertain network response can occasionally result in a duplicate delivery. See [Expo delivery guarantees](https://docs.expo.dev/push-notifications/sending-notifications/#delivery-guarantees).

## If something does not work

| Symptom | Check |
| --- | --- |
| Setup is not complete | App project ID, API project ID, enabled flag and server access token. |
| App asks for a rebuild | Install a new native build containing expo-notifications. |
| Permission was denied | Open device settings from Account settings, allow notifications and retry. |
| Enabled but no alert | Confirm the event is a supported saved staff notification, newer than registration, unread, and less than 24 hours old. Then inspect worker health and delivery state. |
| Android gets nothing | Correct Firebase package/project, google-services configuration and uploaded FCM V1 service-account key. |
| iOS gets nothing | Correct Apple team, bundle identifier, push key and provisioning in the installed build. |
| Worker reports failures | Check Expo credentials and outbound HTTPS. Failed delivery rows need review; do not repeatedly send tests to real users. |

The worker examines batches every 15 seconds, checks receipts after 15 minutes, and stops retrying sends after eight failures. Delivery rows are retained for seven days; device tokens with no registration refresh for 30 days are removed. Only alerts created after opt-in are eligible, with a 24-hour catch-up window. Already-read items are skipped before sending. Disabling the feature stops new work; pushes already with the provider cannot be recalled.

## Worker bookings are a separate feature

Walk-in and phone booking creation exists on **both the Org website and the native app**, under **My day / My calendar → New booking**.

It is enabled by default for workers. Explicitly disabled worker settings remain disabled. If a manager previously disabled it, they can re-enable it:

1. Switch to **Management**.
2. Open **Team → Workers**, select the worker and open **Worker access**.
3. Enable **Create own bookings** and save. This requires organization-wide worker-management access and permission to create bookings.
4. Return to **My work → My day** and refresh. The website also refreshes access periodically.

This allows bookings only for that worker's assigned branches and services, using backend-checked availability. Starting a visit, recording payments and sending payment links are separate permissions. Creating a booking does not charge the customer. Workers with no stored override automatically receive the default after refreshing access; no database permission rows need to be changed.
