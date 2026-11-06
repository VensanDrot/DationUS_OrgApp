# Visual review evidence — November 6, 2026

## Scope and acceptance

This is an initial pass, not full route/state acceptance. The inventory covers 168 route entries (aliases and handoffs included), their discovered state-bearing components, and per-route acceptance gates. Source-discovered state markers require manual expansion; they are not proof that every possible runtime state has been enumerated.

Screenshots and capture manifests: /Users/vensandrot/.codex/visualizations/2026/09/05/01a06f38-bd0a-71b0-b096-9b7610e16196/design-review-2026-11-06

- Public web capture matrix: 30 cases, three websites, login/recovery/legal/invalid URLs, 320px Russian/light and 1280px English/dark. Invalid unauthenticated URLs can redirect to sign-in. Superadmin controls are English; Russian legal content does not establish localized Superadmin UI.
- Protected web capture matrix: 98 attempted cells, 49 base routes at 430px and 1280px. Staff-session worker routes redirect to dashboard and remain pending worker-role verification. Captures after navigation do not prove all loading/error states or interactions.
- Nested org capture matrix: 51 tab/base states across 15 route targets. Tabs were selected; forms, payments and business-data changes were not submitted.
- Inspected first-fold grids: org narrow base groups 0/6/12/18, customer narrow 0/6, Superadmin narrow 0/6/12; nested groups 42/48 (branch tabs, booking and intake). Remaining nested/desktop captures need detailed inspection. Public contact sheets were inspected; compact desktop grids do not certify small text or below-fold content.

## Fixes and verification

| Change | Evidence/status |
| --- | --- |
| Org logo uses isolated SVG image rather than duplicate inline gradient IDs | Narrow public screen recheck restored purple logo |
| Legal article long-word wrapping in all three websites | Russian narrow legal captures; no document overflow |
| Org narrow dashboard hierarchy and secondary booking shortcut | Screenshot exposed inline Button display overriding hidden; moved responsive visibility to wrappers; fixed-dashboard.png rechecked visually: one shortcut, no duplicate heading/button |
| Branch weekly schedule wraps day/ranges/actions instead of fixed-width clipping | fixed-hours.png visually inspected at 430px; end time and controls visible; no document overflow. Other widths and picker/copy dialogs still pending |
| Customer Upcoming active state includes /account/bookings alias | fixed-customer-nav.png visually inspected; rendered navigation tests |
| Customer Plans link uses button text styling | fixed-customer-nav.png visually inspected; no default visited-link appearance |
| Native register/recovery hide duplicate workspace stack header | App checks pass; post-fix native visual verification pending |

## Automated checks

- OrgApp npm run check: typecheck, lint, 611 tests passed.
- All three website builds passed after logo/legal edits. Customer final build passed after navigation/style changes. Org final rebuild including schedule/dashboard corrections passed. All four repositories pass git diff --check.
- Customer test:routes: 12 passed, including rendered active-tab and org-query preservation cases.
- No commits, staging or pushes performed.

## Next explicit state gates

- Auth on all surfaces: six-cell code, paste/autofill, invalid/expired code, resend cooldown, start-again, trust-offered/withdrawn, failed trust save, recovery, keyboard and focus, route exit during requests.
- Continue nested captures 0–41 and all below-fold sections; open each actual dialog/selector and test dismissal/focus without business writes.
- Branch hours: narrow 320px, desktop, dark theme, time picker, copy menu, multiple ranges, validation and read-only role.
- Repeat dashboard and shared components in es/ru, dark theme, tablet; normal text remains the current simulator setting.
- Protected detail/edit routes in customer and Superadmin, real restricted/worker roles, empty/populated/error/loading, pagination/filter and refresh/retry states remain open.
- Simulator: iPad remains behind native URL-open confirmation after relaunch; no tap automation is available in this session. iPhone last observed at login. Native protected screens and Android are not verified by this pass.

No route is marked fully accepted merely from a base screenshot. Preserve existing PARITY.md detailed acceptance gates alongside this cross-platform worklist.
