# Dependency readiness

The starter uses the stable Expo 57 package matrix. Expo Doctor and the iOS/Android/web Metro exports pass. Native Xcode/Gradle builds and physical-device behavior have not yet been verified. Stripe Terminal is deliberately not installed until its native SDK support is checked against this matrix.

The initial npm audit reports advisories in the Expo/Metro dependency graph: braces (pattern parsing), node-forge (certificate signature parsing), decode-uri-component (malformed input decoding), and uuid (buffer bounds). npm's suggested force-fix downgrades Expo/Router to incompatible old major versions; it must not be applied blindly. The currently published braces and node-forge versions are still flagged. Compatible automatic updates were applied; unresolved upstream advisories remain a release blocker requiring re-evaluation before distribution. No claim of a clean security audit is made. Keep the Metro server private and do not distribute this preview as a production app.

Recheck with `npm audit`, `npx expo install --check` and `npx expo-doctor`. Review patched transitive versions individually and validate full native builds rather than hiding advisory IDs or forcing incompatible versions.
