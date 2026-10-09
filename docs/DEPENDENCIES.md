# Dependency readiness

## Final review — 2026-10-09

The online compatibility check identified newly published SDK 57 patches. Applied the supported Expo installer updates: Expo 57.0.27, Constants 57.0.21, Image Manipulator 57.0.21, Linking 57.0.12, Notifications 57.0.22 and Router 57.0.25. The lockfile records the resolved versions. `expo install --check` and all 21 Expo Doctor checks now pass. TypeScript, lint, 429 app tests, the 55-route inventory comparison and iOS/Android/web JavaScript exports pass after updating.

The production audit still reports four underlying advisories, now propagated to 31 package entries (19 high, 12 moderate). Registry checks still report braces 3.0.3 and node-forge 1.4.0 as the latest versions, both affected. No incompatible force-fix or advisory suppression was applied. Compatibility checks passing does not clear the security release gate.

Rebuild the development client before testing these native module patches. This review did not rebuild a native binary or verify physical-device behavior. Prior simulator build evidence applies to its earlier dependency set. Android native compilation, physical biometrics/photos/push and live-provider acceptance remain open.


The starter uses the stable Expo 57 package matrix. Expo Doctor and the iOS/Android/web Metro exports pass. Native Xcode/Gradle builds and physical-device behavior have not yet been verified. Stripe Terminal is deliberately not installed until its native SDK support is checked against this matrix.

The initial npm audit reports advisories in the Expo/Metro dependency graph: braces (pattern parsing), node-forge (certificate signature parsing), decode-uri-component (malformed input decoding), and uuid (buffer bounds). npm's suggested force-fix downgrades Expo/Router to incompatible old major versions; it must not be applied blindly. The currently published braces and node-forge versions are still flagged. Compatible automatic updates were applied; unresolved upstream advisories remain a release blocker requiring re-evaluation before distribution. No claim of a clean security audit is made. Keep the Metro server private and do not distribute this preview as a production app.

Recheck with `npm audit`, `npx expo install --check` and `npx expo-doctor`. Review patched transitive versions individually and validate full native builds rather than hiding advisory IDs or forcing incompatible versions.


Latest review rechecked the installed tree with `npm audit --json`: four underlying advisories propagate to 32 affected package entries (20 high, 12 moderate). Registry latest braces 3.0.3 and node-forge 1.4.0 are still affected. Router 57 currently uses query-string 7.1.3 / decode-uri-component 0.2.2; its patched decoder is a newer 0.x line, not a drop-in dependency-range update. The xcode toolchain uses uuid 7.0.3, whereas the advisory is fixed in 11.1.1+. No forced upgrade/downgrade or advisory suppression was applied. The release gate remains open; resolve using a supported Expo matrix or individually verified upstream patches, then rerun native builds and dependency audit.


Rechecked 2026-10-08: the four underlying app advisories and 32 propagated entries remain. The compatible security updates in the backend and websites do not resolve this app release gate. No app dependency versions changed in the GIF-preflight batch.
