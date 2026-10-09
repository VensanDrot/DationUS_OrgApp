# DationUS_OrgApp

Dation Business for iOS and Android. React Native + Expo + TypeScript, aligned with the Dation Org website.

## Current status

**Native port in progress; not full feature parity.** Connected screens include staff login/challenge/registration/reset/legal acceptance, organization selection, dashboard summary, bookings and appointment creation, directory/detail views, classes, notifications, profile names, transactions, worker earnings and cash recording. Many administration and payment workflows remain unfinished; see the detailed parity checklist. Startup opens sign in directly, or the selected workspace/organization chooser for an existing session. Registration and password recovery are accessible from sign in. The old welcome and feature-preview routes redirect into this flow. No WebView is used.

The goal is full Org platform parity, including detailed administration, not only a staff checkout app. `docs/WEB_ROUTE_INVENTORY.json` captures every web route at the source revision. `docs/PARITY.md` tracks the remaining work.

## Run

Use Node 22.13+ and npm.

```sh
npm ci
cp .env.example .env.local
npm run web        # visual preview at localhost:5180
npm start          # development-client Metro server
npm run ios        # requires local Xcode and simulator/device
npm run android    # requires local Android toolchain/device
npm run check
npm run export     # bundle validation for all three platforms
```

Simulator Keychain errors (`required entitlement is not present`) indicate an incorrectly signed build. Rebuild with `npm run ios`; do not pass `CODE_SIGNING_ALLOWED=NO`. For a custom simulator-only Xcode build, use `CODE_SIGNING_ALLOWED=YES CODE_SIGN_IDENTITY=-`. Xcode generates the simulator application identifier and embeds it in the executable's `__TEXT,__entitlements` section; the normal `codesign` entitlement output can be empty for this simulator build. Do not hardcode a fake team ID in app configuration or apply simulator signing flags to physical-device/release builds. Reinstall the corrected build without uninstalling the app, then verify session restoration after a cold restart.

For a physical phone, set the public website/API URLs to the development computer's reachable LAN address. `localhost` on the phone refers to the phone. Production URLs must use HTTPS. Public Expo variables are bundled into the app: never add secrets.

EAS development/preview/production profiles are included. Link the project to the intended Expo account before `npx eas-cli@latest build --profile development --platform ios` (or Android). No cloud project, signing credentials, app-store record or paid build has been created. Bundle IDs `com.dationus.orgapp` are provisional until registered.

## Design and library reuse

- Exact light/dark semantic colors from Org `src/index.css`, Inter font, same SVG logo, Lucide icons, 12px buttons and bordered rounded cards.
- Shared React Query, Zustand, Axios, date-fns and TypeScript contracts. React/React Native versions follow Expo's compatibility matrix, not the web app's React pin.
- Expo Router replaces React Router. React Native accessibility primitives replace DOM/Radix components. Browser charts, calendar, drag/drop, uploads, CSV sharing and overlays require native implementations.
- No `node_modules` sharing or runtime imports from sibling repositories. Source copies are tracked and reviewable. Changes to tokens/contracts need parity review until a versioned shared package is extracted.

## Security boundary

The backend must include `/auth/native/login`, `/auth/native/verify-otp`, `/auth/native/refresh` and `/auth/native/logout`. These reuse existing staff authentication, challenges, rate limits and session revocation. They reject browser origins, cookies and fetch metadata; existing web cookie endpoints are unchanged. The app keeps access tokens in memory and refresh tokens in Expo SecureStore. Passwords are never persisted. The web preview deliberately cannot sign in through the native transport.

Tenant and branch authorization remain server-enforced. Native routes also gate permissions; changing accounts clears cached organization data. Booking creation and cash recording persist an idempotency key before submission and reuse it after uncertain failures. They do not automatically submit mutations offline. Cash recording records money already received; it does not charge a card.

For Android emulators use the host address (normally `10.0.2.2`) instead of `localhost`. Physical phones require a reachable LAN address. Never expose a development API publicly to make login work.

Tap to Pay is planned, not installed or enabled. It needs a compatible Stripe Terminal SDK/config plugin, native development builds, eligible devices/accounts, iOS entitlement approval, connected-account location mapping, audited backend payment endpoints and real-device testing. Never use a successful UI animation as payment confirmation.

## Xcode 27 / iOS 27

Expo 57 requires the `expo-build-properties` plugin with `ios.enableSceneSupport: true` (included in app.json). Without it iOS terminates the app at launch with “UIScene life cycle is required”. After pulling configuration changes, run `npx expo prebuild --platform ios` and `npm run ios` to rebuild the native app. Restarting Metro alone cannot update the installed app's native lifecycle.

## Phone notification setup

See [Setting up phone notifications](docs/PUSH_NOTIFICATIONS_SETUP.md) for the owner checklist, Apple/Firebase/Expo configuration, server deployment and device tests. Push is opt-in and remains disabled without configuration.
