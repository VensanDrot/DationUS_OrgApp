# Dependency readiness

Physical-device update (2026-10-09): Apple Personal Team development signing and the iPhone Debug build/install now succeed. This local build omits push entitlements because Personal Team provisioning does not support them. Device launch now succeeds after developer-profile trust. The iPhone also passes an unauthenticated API health check after correcting its local development URL; the user has confirmed successful sign-in on the physical iPhone. Other physical feature acceptance remains pending. See PARITY.md; physical feature acceptance and the remaining dependency advisories remain open. Earlier signing-blocker notes below are historical.

## Validated decoder compatibility patch — 2026-10-10

The scoped query-string override now installs the official security-fixed decode-uri-component 0.5.0. A postinstall script changes query-string 7.1.3's decoder import to its ESM default export. It verifies both dependency versions, the exact original source hash and the decoder export before writing, and is idempotent. Unexpected upstream source/version changes fail installation for review. Install scripts must run; do not use `npm ci --ignore-scripts`. Node must meet the package engine requirement (22.13+). No vulnerable version is relabeled and no advisory is suppressed.

Production audit: **two underlying advisories / 19 high affected entries**, zero moderate or critical entries. The decoder advisory GHSA-vcc3-ghjq-m6fr is cleared; braces and node-forge remain unresolved. This is not a clean audit or release approval.

Validation: a fresh temporary checkout installed from the lockfile with `npm ci`, passed TypeScript/lint and the existing suite, Expo dependency compatibility, and iOS/Android/web exports. Seven focused regressions cover real query parsing, Unicode/repeated parameters, URL fragments, malformed-input timeout, patch idempotency, source/version drift, and Expo Router's actual navigation parser. This verifies JavaScript installation/bundling and parser behavior, not physical-device acceptance. The current tests total 464. CI already runs the postinstall during npm ci and includes these tests via npm run check.

Remove the postinstall script, scoped override and patch-specific tests together when a supported Expo Router dependency update includes the fixed decoder without this bridge. Revalidate URL parsing and platform exports at that point. Historical counts and signing notes below describe earlier snapshots.

## Native rebuild and targeted security follow-up — 2026-10-09

Added a narrowly scoped `xcode -> uuid: 11.1.1` override. The installed Xcode project library uses only the CommonJS `v4()` API, which this patched UUID version preserves. Verified actual project parse/write/parse, 10,000 generated identifiers, and added a CI regression for identifier format, uniqueness and collision retry. The override does not replace UUID elsewhere in the dependency graph.

The latest production audit now reports **three underlying advisories / 22 affected entries (19 high, 3 moderate), no critical entries**. UUID is cleared. Remaining: braces, node-forge and decode-uri-component. Registry latest braces 3.0.3 and node-forge 1.4.0 remain affected. The patched decoder 0.5.0 is ESM-only while Router's query-string 7.1.3 calls it through CommonJS; it is not a safe drop-in override. No incompatible downgrade, force-fix or advisory suppression was applied.

TypeScript, lint, **433 tests**, Expo compatibility and all three platform JavaScript exports pass. Refreshed generated CocoaPods dependencies and rebuilt the iOS Debug simulator app successfully with the patched native dependencies. Installed and launched it; session restoration and customer navigation work. Physical-device and Android native verification remain open. The connected iPhone has Developer Mode enabled, but Xcode currently has no signed-in Apple account / valid development signing identity. This is a development installation prerequisite, not a reason to disable signing checks.

Security and native/provider acceptance remain release gates. Historical audit counts below describe earlier dependency trees.

## Earlier compatible patch review — 2026-10-09

The online compatibility check identified newly published SDK 57 patches. Applied the supported Expo installer updates: Expo 57.0.27, Constants 57.0.21, Image Manipulator 57.0.21, Linking 57.0.12, Notifications 57.0.22 and Router 57.0.25. The lockfile records the resolved versions. `expo install --check` and all 21 Expo Doctor checks now pass. TypeScript, lint, 429 app tests, the 55-route inventory comparison and iOS/Android/web JavaScript exports pass after updating.

The production audit still reports four underlying advisories, now propagated to 31 package entries (19 high, 12 moderate). Registry checks still report braces 3.0.3 and node-forge 1.4.0 as the latest versions, both affected. No incompatible force-fix or advisory suppression was applied. Compatibility checks passing does not clear the security release gate.

Rebuild the development client before testing these native module patches. This review did not rebuild a native binary or verify physical-device behavior. Prior simulator build evidence applies to its earlier dependency set. Android native compilation, physical biometrics/photos/push and live-provider acceptance remain open.


The starter uses the stable Expo 57 package matrix. Expo Doctor and the iOS/Android/web Metro exports pass. Native Xcode/Gradle builds and physical-device behavior have not yet been verified. Stripe Terminal is deliberately not installed until its native SDK support is checked against this matrix.

The initial npm audit reports advisories in the Expo/Metro dependency graph: braces (pattern parsing), node-forge (certificate signature parsing), decode-uri-component (malformed input decoding), and uuid (buffer bounds). npm's suggested force-fix downgrades Expo/Router to incompatible old major versions; it must not be applied blindly. The currently published braces and node-forge versions are still flagged. Compatible automatic updates were applied; unresolved upstream advisories remain a release blocker requiring re-evaluation before distribution. No claim of a clean security audit is made. Keep the Metro server private and do not distribute this preview as a production app.

Recheck with `npm audit`, `npx expo install --check` and `npx expo-doctor`. Review patched transitive versions individually and validate full native builds rather than hiding advisory IDs or forcing incompatible versions.


Latest review rechecked the installed tree with `npm audit --json`: four underlying advisories propagate to 32 affected package entries (20 high, 12 moderate). Registry latest braces 3.0.3 and node-forge 1.4.0 are still affected. Router 57 currently uses query-string 7.1.3 / decode-uri-component 0.2.2; its patched decoder is a newer 0.x line, not a drop-in dependency-range update. The xcode toolchain uses uuid 7.0.3, whereas the advisory is fixed in 11.1.1+. No forced upgrade/downgrade or advisory suppression was applied. The release gate remains open; resolve using a supported Expo matrix or individually verified upstream patches, then rerun native builds and dependency audit.


Rechecked 2026-10-08: the four underlying app advisories and 32 propagated entries remain. The compatible security updates in the backend and websites do not resolve this app release gate. No app dependency versions changed in the GIF-preflight batch.
