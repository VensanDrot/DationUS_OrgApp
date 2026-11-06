# Verified organization app links

Native HTTPS link support is implemented but disabled until a real HTTPS host and signing identities exist. There is no production deployment yet. Custom development links and existing browser fallbacks continue to work.

## Configure once the host exists

1. Set `EXPO_PUBLIC_APP_LINK_ORIGIN=https://YOUR_ORG_HOST` in the app build environment. Only a bare HTTPS origin is accepted. Build and install new native binaries; Metro refresh cannot change associated domains or Android intent filters.
2. In the Org website environment, set `APP_LINKS_APPLE_APP_ID` to the signed application's actual application identifier (Apple prefix plus `com.dationus.orgapp`). Set `APP_LINKS_ANDROID_SHA256` to the actual signing certificate fingerprint, or comma-separated fingerprints for the intended signing configurations. Do not use example fingerprints. Play app signing and local signing can differ.
3. Run `npm run generate:app-links` in the Org website repository. It validates all identities before writing `public/.well-known/apple-app-site-association` and `public/.well-known/assetlinks.json`.
4. Serve both files at the root of the configured HTTPS host, without redirects or authentication, using `application/json`. The included `_headers` entries apply only to hosts supporting that file format; configure equivalent headers elsewhere.
5. On newly installed iOS and Android builds, test invitations, booking/detail/edit links, class/enrollment links and report URLs with the app closed and open, signed in and signed out. Confirm expired/revoked tokens still fail and unsupported links stay in the browser. Check Android domain verification and Apple's association fetch status.

Supported paths include invitations, bookings and booking payments, customers, branch/service records and forms, classes/enrollments/programs, team/member/worker editors, waitlist, closures, recovery, customer follow-up, transactions, earnings, intake forms, documentation and worker calendars. The parser explicitly maps website paths to native screens. Business links ask for an accessible workspace, retain the intended destination through sign-in/legal acceptance, and fetch access again after the unsaved-changes prompt before switching. Account/target changes and duplicate taps invalidate pending navigation. Destination APIs and screen permission gates remain authoritative.

Customer `/pay/*` and `/save-card/*` links remain in the browser; claiming them would loop through the organization app’s browser handoff. Customer invitations retain their existing handoff screen. Unsupported paths are rejected. Top-level Android paths are exact, with prefixes only for supported child routes.

The app config and generated association files have automated validation. Hosting, OS association verification and signed-device acceptance remain pending; no domain, signing credentials or external account was created by this work.

Customer invitation URLs remain browser-owned and must not be claimed in Android intent filters or Apple's association file. The native notification translator may still route to the handoff screen. Updating Android claims requires rebuilding the app; Apple association updates require publishing the generated file. A single eligible workspace opens automatically with the same fresh permission check. Rebooking URLs preserve their source booking and require Create booking access.
