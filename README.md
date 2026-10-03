# DationUS_OrgApp

Dation Business for iOS and Android. React Native + Expo + TypeScript, aligned with the Dation Org website.

## Current status

**Initialized native foundation, not a completed port.** Runs a native welcome screen, searchable module navigation, module handoff pages, theme controls and English/Spanish/Russian localization. There is no simulated business data or working payment button. Authentication, live organization data and native business mutations are not connected yet. Links explicitly open the existing Org website in the browser; this is not a WebView wrapper.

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

For a physical phone, set the public website/API URLs to the development computer's reachable LAN address. `localhost` on the phone refers to the phone. Production URLs must use HTTPS. Public Expo variables are bundled into the app: never add secrets.

EAS development/preview/production profiles are included. Link the project to the intended Expo account before `npx eas-cli@latest build --profile development --platform ios` (or Android). No cloud project, signing credentials, app-store record or paid build has been created. Bundle IDs `com.dationus.orgapp` are provisional until registered.

## Design and library reuse

- Exact light/dark semantic colors from Org `src/index.css`, Inter font, same SVG logo, Lucide icons, 12px buttons and bordered rounded cards.
- Shared React Query, Zustand, Axios, date-fns and TypeScript contracts. React/React Native versions follow Expo's compatibility matrix, not the web app's React pin.
- Expo Router replaces React Router. React Native accessibility primitives replace DOM/Radix components. Browser charts, calendar, drag/drop, uploads, CSV sharing and overlays require native implementations.
- No `node_modules` sharing or runtime imports from sibling repositories. Source copies are tracked and reviewable. Changes to tokens/contracts need parity review until a versioned shared package is extracted.

## Security boundary

Native session support must be designed and tested before connecting login. The existing staff web flow uses an HTTP-only refresh cookie. Do not copy browser tokens, store passwords, fabricate session claims or disable CSRF/origin checks. Keep tenant/branch enforcement, legal acceptance, OTP/challenge and refresh-family revocation on the server. Use a reviewed native credential transport with OS-protected storage for persisted credentials.

Preview navigation shows the module catalog only, never business records. Its permission metadata is a porting reference, not an authorization mechanism. Authenticated navigation must enforce effective permissions and branch scope and clear cached data on account/workspace change.

Tap to Pay is planned, not installed or enabled. It needs a compatible Stripe Terminal SDK/config plugin, native development builds, eligible devices/accounts, iOS entitlement approval, connected-account location mapping, audited backend payment endpoints and real-device testing. Never use a successful UI animation as payment confirmation.
