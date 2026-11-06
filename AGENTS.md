This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

## Dation design and product rules

The Org website is the reference: ../DationUS_OrgPlatform/src/index.css and src/components/ui. Preserve exact semantic colors, Inter, the original logo, and Lucide icon language. Reuse pure TypeScript libraries/contracts, not DOM components. The goal is full feature parity; update docs/PARITY.md and the route inventory as native screens land. Never label a preview or browser handoff as a completed native feature. Keep preview data separate from authenticated data. Do not introduce auth bypasses or simulate payment success. All payment and scheduling rules remain backend-authoritative. No production app-store submission, signing setup, or Terminal enablement without explicit authorization.

## Verification-code UI

- Every OTP flow uses a dedicated verification step or a product-styled dialog, never a code field appended to the credentials form. Hide credential inputs during verification and provide an explicit Back/Start again action.
- Use the shared six-cell OTP component for sign-in, registration, password recovery and email changes. Support full-code paste/autofill, numeric entry, keyboard/screen-reader access, pending/error states, normal and large text, and light/dark themes. A single accessible native input may drive six visual cells for reliable autofill.
- Trust-device consent is optional and unchecked initially and after restart. Do not change authentication, expiry, throttling or enumeration protections for presentation. Never use browser-native alerts for these flows.
