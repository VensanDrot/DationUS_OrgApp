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

## Organization website + native app: authentication batch (after commits)

Started the organization-only review. Evidence directory: `/Users/vensandrot/.codex/visualizations/2026/09/05/01a06f38-bd0a-71b0-b096-9b7610e16196/org-app-auth-pass`.

- Website: captured login, registration, password-request and login OTP preview in en/es/ru at 320px/light and 1280px/dark (24 captures). All document overflow measurements passed. Directly inspected narrow English OTP/registration, Spanish recovery, Russian OTP/registration/recovery and Russian desktop login; remaining captures require detailed inspection.
- OTP screenshots use intercepted 428 responses and synthetic credentials, not real sign-in/email acceptance. No account or booking was created.
- Fixed recovery CTA label/arrow clipping at narrow translated widths: multiline label, automatic height and nonshrinking arrow. Spanish/Russian 320px recovery recaptured and inspected.
- iPhone: base login, registration and password-request viewed through actual simulator screenshots at normal Dynamic Type (`large`, the default category). Registration/recovery no longer show the duplicated workspace header. Added localized step indicator and stage icon to native recovery; first stage verified after hot reload.
- iPad: still blocked on native “Open in Dation Business” confirmation. No native tap/text automation tool is available; interactive code entry, keyboard, recovery success/failure, tablet and native es/ru verification remain open.
- Checks: native 619 tests; native TypeScript and changed-file lint pass after correcting the icon declaration order; org 17 auth tests and TypeScript pass. No commits.

### Expanded state worklist for this batch

| Flow | Applicable states | Current evidence |
| --- | --- | --- |
| Login | empty/valid/invalid credentials, visibility toggle, busy, duplicate submit, OTP offered/withdrawn, code error/expired, optional trust, failed trust save, restart, route exit | Base visuals + web synthetic OTP; interaction tests exist, runtime state matrix still open |
| Recovery | email, code, new password, mismatch, success, cooldown, request error, uncertain response, route exit | First-stage visual comparison and CTA correction; later stages not visually accepted |
| Registration | legal loading/error/current consent, validation, pending, code, resend, alternate email, expired proof | Base visual comparison only |

Next: exercise the website recovery/OTP error states and keyboard focus; complete native interaction access, then organization selection and navigation. No full route acceptance gate is closed from screenshots alone.

## Recovery state continuation

- Website: 30 additional mocked recovery states (code entry, failed verification, new password, mismatch, success), across en/es/ru and 320px light/1280px dark. No document overflow; mismatched passwords produced zero reset requests and corrected passwords exactly one. Error mocks use the backend `error` envelope; generic synthetic error copy is not evidence of server localization. Directly inspected Russian narrow verification-error/success and Spanish narrow password/mismatch captures. Remaining captures need detailed inspection.
- Native: fixed recovery responses mutating state after unmount, for request, verification and reset success/error paths. Seven component regressions cover these and duplicate submission/retry. All 626 native tests passed; final TypeScript, changed-file lint and seven focused tests passed after layout grouping.
- Grouped native recovery icon/step/title/help text into a coherent header instead of separate 32px gaps; corrected stage icons to match web. Final iPhone first-stage screenshot inspected at normal text size. Later native stages remain interaction-blocked (no native tap/text tool); not marked visually accepted.
- Evidence and capture runner are in the same org-app-auth-pass directory. No real password, email, booking or account change; no commits.

## Native input restored; recovery and mobile navigation

- Installed local Maestro 2.12.1 via its official Homebrew tap. Use `JAVA_HOME=/opt/homebrew/opt/openjdk/libexec/openjdk.jdk/Contents/Home MAESTRO_CLI_NO_ANALYTICS=1 MAESTRO_CLI_ANALYSIS_NOTIFICATION_DISABLED=true maestro --device 05CC2EE6-BE22-4D47-8D43-A0E9A686B4C9 test <flow.yaml>`. No repository dependency changes. The iOS XCUITest driver now performs actual taps and text entry; direct Device Hub/macOS Accessibility windows remain unavailable. Simulator screenshots alone are no longer the only native verification path.
- Native input verified in the email field. Spanish recovery: entered six digits, submitted to the local API for a nonexistent QA address, inspected its actual localized invalid-code response, restarted successfully. No real account password was changed. Russian recovery checked in light/dark; dark OTP error screen inspected with all six cells, actions and translated error visible. Error styling corrected to semantic danger color. Later password/success stages still require a real isolated recovery proof; not claimed verified.
- Initial automation failures were harness limitations: absolute screenshot paths unsupported, generic hideKeyboard could not dismiss this keyboard, and the Language selector must change to Idioma after Spanish selection. Continued using native selectors and relative screenshot names. The final Russian run's broad error assertion was not meaningful; actual error confirmation comes from direct screenshot inspection.
- Restored English/light and the sign-in screen. Dynamic Type remains `large` (normal default), never increased. iPad runtime/control and authenticated native pages remain open.
- Website mobile drawer: added modal semantics, included search/input controls in the focus loop, restored opener focus on close, and stabilized the close callback. Real browser assertions pass at 320px for 38 Tab presses staying inside, search access, Escape dismissal, opener focus, and no desktop modal role at 1280px. Navigation/notification screenshots inspected after animations settle, with no horizontal overflow.
- TypeScript passed in both repositories, native changed-file lint and seven recovery regression tests passed. Full native suite last run was 626/626 before this color-only change. No commits.

## Authenticated pages and successful native recovery (2026-11-06)

- Real simulator taps/text now work through Maestro. Signed into the dedicated local restricted QA account; inspected populated Branches and Services. Opened the intake deep link and confirmed organization-wide access is required, matching the website's denial for the same account. Native provides a Back to workspace action. Normal Dynamic Type remains `large`.
- Completed actual password recovery for that QA account: request, six-digit verification, new password, success screen, then successful sign-in with the new password. The real local backend handled these requests; email delivery was redirected to a private local sink, so this does not verify external email delivery. The existing private QA credential record was updated. No customer bookings/payments changed.
- Expo's virtual environment retained `.env.local` despite shell overrides. A temporary `.env.development.local` selected a localhost-only QA API for the recovery run; it was removed afterwards, QA API/Metro stopped, and the normal Metro on 8081 restored. No persistent app configuration change.
- App: fixed navigation search excluding Organization settings when a query is present, including translated matches and the settings-only no-results case. Permission checks remain in place; 10 header tests pass. Authorized settings-search runtime verification remains open because this QA account lacks that permission.
- Website: fixed narrow phone-editor action clipping; made selected horizontal tabs scroll into view and support Arrow/Home/End keys; translated dashboard Operations/Team/change descriptions into en/es/ru. Reviewed authenticated dashboard tabs, range controls and profile/phone/security states at narrow/desktop widths. The owner browser session expired before post-fix Spanish/Russian dashboard captures; those and remaining settings tabs are not marked complete.
- Final combined checks: app 628/628 tests and TypeScript; org website 200/200 tests and TypeScript; changed native files lint clean; both diff checks pass. No commits. This closes the native recovery-success interaction blocker, not the full route/state checklist.

## Parallel services, branches and account-settings pass (2026-11-06)

Evidence: `org-parallel-pages-pass` in the visualization directory alongside the prior auth pass. Three parallel reviewers plus one simulator controller; no business writes or commits.

- Website account settings: Profile/Phones/Security captured in en/es/ru at 320/430/768/1280, light/dark (72 base captures, plus final top/bottom and unsaved-phone captures). No document overflow. Directly inspected narrow Spanish profile, Russian security/phone draft and English dark email-request dialog. Verified email-dialog focus trapping/Escape, password-reveal keyboard access and tab Arrow/Home/End. Fixed untranslated settings copy, profile-card spacing, accessible labels and shared session-confirmation dialog. Session-revocation interaction was omitted after automatic review rejected opening its confirmation; component tests verify that opening and mutation remain separate. No sessions revoked. Populated phones/trusted devices, mutation/recovery and screen-reader coverage remain open.
- Website service detail overview/branches verified at 390/1440; branch details/policies/hours/services/reviews at 390. Restricted QA exposed service-branch mutation controls despite lacking UPDATE_SERVICE; fixed per-branch visibility plus handler guards, and added four tests wired into CI. Converted service/branch delete overlays to shared Dialog and localized no-results/removal/disabled-service text. Owner-only delete/editor dialogs not runtime-verified.
- Native: branch list inactive/search-empty states and documentation base inspected at normal text size. One search-to-detail script falsely reported a tap while remaining in the text field; not accepted as detail evidence. The first deep link used a website-shaped route and returned404; corrected native route is /branch/edit/:id.
- Runtime found native branch edit alias required UPDATE_BRANCH while website allowed read-only VIEW_BRANCHES. Corrected gate to match existing native record route; existing editor still disables writes by permissions. Retested actual simulator: branch Details, Services, Reviews(empty), Hours(list) and Policies/booking read-only screens opened and were visually compared with website. Also corrected the workspace header from Edit branch to Branch and verified the final label in the simulator. Calendar mode, nested service editors, tablet and translated native branch matrix remain open.
- Native source fixes: inactive add-on availability scopes now show Service disabled; directory permission loss shows Access denied and suppresses cached rows/actions. Regression tests cover these; runtime inactive-picker and permission-revocation transitions remain pending. Native service-branch mutations already correctly guard permissions.
- Final checks: app632/632 tests, TypeScript and full lint; org206/206 tests, TypeScript/production build; localization51 checks and diff-check pass. Build reports existing chunk/dynamic-import warnings. Owner dashboard translated visuals remain blocked on owner reauthentication. No complete route acceptance is claimed from these partial states.

## Owner dashboard, role history and settings continuation (2026-11-06)

- Owner website initially confirmed. Three reviewers used copied browser contexts for independent locales; concurrent refresh-token rotation may have invalidated the copied session. No logout was submitted. Stopped session copying and requested fresh sign-in. Future parallel browser work must share the original context or use independently authenticated accounts; do not reuse copied refresh credentials concurrently.
- Dashboard: captured28 authenticated tab/viewport/locale states (56 top/bottom images): en/es all three tabs at320/430/768/1280, ru all three at320 plus Operations430. Directly inspected Operations translation and Team controls. Fixed remaining Team preset/date/empty copy, missing date labels, singular appointment counts, and custom-range deep links without dates (now use recent30days instead of disabling analytics and showing zero). Four new executable tests wired into CI. Captures precede final Team fixes; final browser Team/custom-range recheck, dark mode and remaining Russian widths remain open.
- App owner sign-in confirmed later by real simulator screenshot. Inspected dashboard Operations/Team controls, populated Team list, Roles directory, and Organization settings General/Contact/Social/Policies/Booking/Payments/Translations base views in English/light, normal text. Early screenshots caught skeleton/previous-screen transitions; only settled captures count. Nested dialogs, full scroll content, translated matrix and tablet remain open. Role system-history explanation inspected. Text selectors failed to target the visible custom role; a coordinate tap based on a current screenshot succeeded. Inspected populated QA Parity Reviewer audit batches, permission changes, actor, reason and date/time in the simulator; no role changes submitted.
- Native booking settings briefly claimed Connect Stripe while status was pending, despite a connected account. Added LoadingState until status resolves, with regression for pending/connected/disconnected/error+retry. Final source/type/lint checks pass; final runtime loading transition not yet accepted.
- Role audit: website errors now offer Retry; website audit copy/search/empty states localized; both app/web dates use selected locale. Tests cover retry-to-populated, localized templates and Russian dates. Added web test to CI. Runtime failure/retry remains pending.
- Organization settings: narrow language-change and tax-registration confirmation footers now stack/wrap. Six isolated previews using actual Dialog/Button/catalog text pass at320 in en/es/ru. These are explicitly component previews, not authenticated end-to-end settings verification.
- Checks: app633 tests, full lint and TypeScript; website211 tests, TypeScript/build, localization50 plus recovery1; diff checks clean. No commits or business writes. Evidence in `org-owner-pages-pass` visualization directory.

## Settings draft recovery and native picker visibility (2026-11-06)

- QA browser9334 remained signed out; the user's regular browser Dashboard is a different session. Requested QA-window sign-in and did not clone sessions. Website changes below are source/component-tested, not authenticated runtime acceptance.
- Website Contact/Social/Policies/Booking defaults: duplicate-submit locks, disabled pending controls, retained dirty guards, preserved validation-error drafts. Booking drafts survive same-organization prop refresh, clean refreshes/org changes synchronize, and obsolete slug availability results cannot override the latest input.
- Root review caught a response-contract error before completion: settings PATCH returns only id/slug/updated_at. Corrected all four reviewed form success handlers to merge existing settings + submitted values + response metadata, and corrected the hook response type. Do not describe this as a full canonical settings response. General/Payments independently GET full settings; Translations ignores the body. Nineteen regressions include four actual partial-response cases; CI runs both new files. Account-switch/in-flight acceptance remains outside this runtime pass. No live form save.
- Native Stripe Tax: added sandbox/empty-registration guidance and required address markers; disabled related controls during requests; reset stale End registration errors before a new context. Three component regressions cover these. Live tax mutations/error injection remain unverified; no registrations changed.
- Native language picker initially reproduced a blank body with header still visible. First PageMotion cleanup reset was insufficient after modal dismissal. Removed page-wide opacity animation, retained small translation and cleanup reset; nine motion tests include interruption without navigation cleanup. Post-fix actual simulator picker, Spanish draft warning and Cancel were inspected. Warning removed after Cancel; no PATCH or regeneration submitted. Page remained visible through the final interaction.
- Earlier selector/driver stalls and blank screenshots are not counted as accepted states. App relaunch recovered owner session; later coordinate taps were based on current screenshots. Normal Dynamic Type stayed large(default).
- Native final full suite639/639; TypeScript and lint pass. Website final suite230/230 and production build pass (existing chunk/dynamic-import warnings). No commits, payment actions, invitations or business writes. Safe screenshots in org-settings-recovery-pass.

## Bookings filters and creation dialogs (2026-11-06)

- Native owner session: inspected populated booking list, expanded/collapsed filters, date picker and Done dismissal at normal Dynamic Type. Invalid-range deep link showed the validation alert; collapsing Filters kept it visible. Clearing the date parameters restored the populated list. No booking writes.
- Native New booking: inspected empty form, populated customer picker with search/pagination, Close dismissed the picker. The driver reported Cancel completed, but the resulting screenshot still shows New booking, so cancellation navigation is not accepted as verified. No customer selected or booking submitted. Screenshots under Maestro runs 2026-11-06_210848, 210957, 211045 and the subsequent booking-close run; safe copies in org-bookings-pass.
- Fixed app and website list-range errors being hidden inside collapsed filters. Native Add booking now requires an active branch. Website dates have associated labels and the persistent error offers a Filters action.
- Website creation now has a synchronous duplicate-submit guard and blocks Cancel/Escape during booking and payment-request submission. Same-ID rebooking refresh preserves the draft and creation key. Added five mocked behavioral regressions and wired them into CI. These are not live booking/payment acceptance tests. Partial success followed by payment-request failure/retry remains unaudited in this pass.
- QA website browser remained signed out. Website source/component comparisons and build passed; authenticated post-fix browser visuals are still pending. No session cloning.
- Final checks: native641/641 tests, TypeScript and lint; website235/235 tests and production build. Existing build chunk/dynamic-import warnings remain. No commits. This is a bounded booking-state pass, not completion of the full route/state checklist.

## Booking cancellation, customer drafts and partial success (2026-11-06)

- Resolved prior uncertain Cancel result: settled simulator screenshot showed Bookings. Repeated Add booking → Cancel with an explicit wait for Add booking passed. The prior screenshot was pre-transition, not evidence of a navigation defect.
- Native New customer: inspected settled empty sheet, typed a local unsaved first name, opened discard confirmation, chose Keep editing and verified the text remained. Then discarded and cancelled the empty booking form, with a settled Add booking assertion. No customer/booking/payment writes. First retry missed Close because the keyboard and hot reload moved the modal; corrected coordinates from a fresh screenshot. Driver taps alone are not acceptance evidence.
- Added contact requirement guidance and explicit Cancel to native quick-create. Fixed late customer responses selecting a record after management-mode or CREATE_CUSTOMER permission loss; existing user/org checks remain. Five new regressions cover validation/success and stale context transitions.
- Website source review found partial-success retry could loop: booking creation replay is idempotent, but payment-request creation rejects an existing OPEN/PROCESSING request. After known booking success and subsequent request error, the UI now retains the booking, explains that it is saved, and offers View booking to inspect payment requests. No automatic retry or assertion that a lost response means failure. Same-org refresh preserves recovery; org changes clear it and suppress prior in-flight responses. Cache refresh failure after confirmed success does not claim payment failure. Covered with mocked regressions, not live payments.
- Remaining quick-create difference: website supports duplicate-match selection and optional invitation; native quick-create does not. Fresh authenticated website visual checks remain blocked by QA browser9334 at login. No sessions copied.
- Normal text size retained. No commits. Simulator evidence in org-bookings-pass; runs212844,212937,213024 include navigation, keep-editing and discard states. Latest settled customer screenshot is customer-dialog-settled.png.
- Final validation after frozen edits: native646/646 tests, TypeScript and lint; website240/240 tests, localization/recovery checks and production build. Existing chunk/dynamic-import warnings remain.

## Customer quick-create parity and clipping (2026-11-06)

- User reauthenticated QA browser9334. Used the original context only. Authenticated website booking invalid-range alert, Filters recovery action and restored populated list verified at390px, closing the prior browser verification blocker for those states.
- Actual quick-create browser check found Appointment section overflow clipping the customer panel. Removed that clipping, rounded the header independently, and made expanded creation flow normally. Follow-up found panel z-index overlapping the sticky dialog header; creation now z-auto/search z10. Final390/1280 captures show reachable actions and no document horizontal overflow. Directly inspected390. Web invitation starts unchecked/disabled without email; adding email enables it without checking; removing email disables. No POST submitted.
- Native BookingCustomerSheet now supports backend409 matches, existing-customer selection, explicit Create anyway and optional invitation (unchecked/email-required). Uses shared validation, pending/uncertain guards and stale-context/unmount checks; local draft discard remains guarded. Full CustomerEditor also corrected to pass force as query parameter, matching backend (body-only flag was ineffective). No duplicate bypass or invitation sent during runtime testing.
- Web CustomerPicker gains synchronous pending lock, disabled pending inputs, guarded outside dismissal, stale-context/session/unmount suppression, and search-only reconciliation after ambiguous create errors. Added lifecycle regressions to CI. Recovery guidance translated en/es/ru.
- Native settled blank sheet visually inspected, including disabled unchecked invitation, contact hint, outline Cancel and disabled Add customer. Text-label automation initially failed to focus email (no text entered); corrected coordinate run tracked separately. Tests cover duplicates/force/uncertainty, but live duplicate selection and creation response recovery remain unverified.
- No commits or business writes. Normal text size retained. Evidence in org-customer-quick-create-pass.
- Corrected native coordinate run passed: email entered, enabled invitation guidance visible, Keep editing retained email, Discard then Cancel returned to Bookings. No submit. Final655/655 app tests, TypeScript and lint pass; website255/255 tests, localization/recovery and build pass. A missing BookingCustomerSheet mock in recovery-locale was fixed before the final full run. Existing website build-size/dynamic-import warnings remain.

## Customer recovery and enrollment safeguards (2026-11-06)

- Authenticated website customer quick-create tested at390/1280 with intercepted409/500/transport responses. All customer POSTs were intercepted (10 per run); zero backend writes. Verified duplicate selection, force-query payload, pending outside-click protection and uncertain replay blocking. Fixed contradictory 'create anyway' guidance after uncertainty and retained uncertainty message during search. These are simulated response/UI checks, not real customer creation acceptance. Root inspected narrow force/uncertain and search captures.
- Native name-only customer draft: initial keyboard-obscured automation did not actually submit; after Enter dismissed the keyboard, Add customer displayed the local missing-contact error while retaining the draft. Error was visually too similar to helper copy; shared ActionFeedback now uses danger text/border/subtle background with alert semantics. Light/dark component regressions pass; post-style native error screenshot remains pending. Discarded the draft and returned to Bookings, then opened populated Classes → Enrollments. No writes or invitation emails.
- Website enrollment payment/refund/status dialogs now synchronously block duplicate submissions/pending dismissal, freeze controls, and suppress obsolete workspace/session/unmount callbacks. Nine isolated regressions cover these; no live payment/refund submitted. Record payment dialog visually inspected at390 and Cancel dismissed it; actual pending-response native/web end-to-end acceptance remains open.
- Course deadline validation matches backend scheduled-series boundary: finite future deadline, no later than first scheduled class. Actual website blank/past edits show invalid state and disable Enroll customer; restored original valid date. Existing fixture had no available complete series, so this proves invalid/error presentation, not successful enrollment eligibility. Both clients now explicitly name visit packs in no-enrollment guidance (en/es/ru), covered by native copy tests.
- Final app661/661 tests, TypeScript/lint pass; website265/265 tests and build pass. Existing localization callback fixture required enrollmentGate mock after extraction; final localization rerun recorded separately. No commits. Normal text size retained. Safe evidence in org-customer-recovery-and-classes-pass; mock screenshots explicitly named final-mock-*.
- Final website localization50/50 plus recovery1/1 passed after the fixture update.

## Enrollment recovery and action eligibility (2026-11-06)

- Native normal-text iPhone17: opened the populated membership payment dialog, inspected full content, unchecked confirmation and disabled submit, then Cancel dismissed it. Opened Pause enrollment, inspected explanatory copy/reason/unchecked confirmation, then Keep enrollment dismissed it. Final frozen-code Maestro assertions passed. An earlier Cancel attempt was interrupted by hot reload returning to Dashboard; it is not counted as verification. No payments, refunds or status changes submitted.
- Native recovered enrollment payments/refunds now clear only six exact post-replay 422 validation codes for the matching operation-key endpoint, allowing correction after a lost validation response. Unknown/status/endpoint/key mismatches retain the original request. Backend replay order inspected directly; regression tests include recovered requests and correction with a new key only after definitive rejection.
- Refund retries display settlement status like initial submission. Renew is offered only for ACTIVE/PAST_DUE memberships; visit packs enforce full remaining balance and show en/es/ru guidance. Uncertain status forms can close while idle, but remain unable to submit. Tests cover these contracts; native fault-injected refund/status runtime checks remain open.
- Final native check: 680/680 tests, TypeScript and lint pass. Safe screenshots in org-enrollment-recovery-pass. Normal text size retained; no commits.
- Website enrollment recovery now persists original payment/refund payloads and operation keys per signed-in user, rejects edited replacement attempts while unresolved, restores the original refund transaction, and keeps recovery actions reachable after a refreshed zero balance. Replay sends saved pack amounts instead of recomputing against changed credits. Known post-replay rejection codes release correction; recovered permission/unknown errors retain the attempt. Legacy unscoped recovery entries are conservatively blocked for ledger reconciliation rather than displayed to another user.
- Browser at390/1280: intercepted delayed422,500 and connection-loss responses for payment/refund/status. Verified pending Escape protection, preserved draft, frozen uncertain payment/refund inputs, exact-key retry and close/reopen recovery. All business requests intercepted; no actual ledger writes or Stripe calls. Root inspected unobscured narrow refund/status recovery and desktop422 payment screenshots. Native failure injection and real settlement acceptance remain unverified.
- Frozen-code website checks:271/271 script tests, localization50/50 plus recovery1/1, TypeScript/production build pass. Existing chunk-size/ineffective-dynamic-import build warnings remain. No commits.
- Final browser pass after HMR settled: all six390/1280 payment/refund/status scenarios passed;16 intercepted writes,0 live writes. Root inspected final desktop refund and narrow status screenshots. Status-only recovery text corrected and localization50+1 rerun passed. Mock handlers and synthetic QA storage removed; authenticated enrollment list restored. Status uncertainty suppression lasts only while the page remains mounted; payment/refund recovery persists across reload. No claim of completed real settlement or full parity.

## Role history and guarded editing (2026-11-06)

- Website role audit: injected500 read failures then removed interception and retried genuine authenticated GET at390/1280, returning two existing QA batches. Found real desktop clipping of actor/reason in a five-column panel; changed to responsive cards with full-width changes and labelled reason. Final geometry checks and root-inspected desktop screenshot show the reason fully visible. No role writes. Runtime English/light only; translated/theme/tablet matrix remains open.
- Native iPhone17 normal text: selected QA Parity Reviewer, inspected both populated audit batches including actor/reasons, then Configure → Retire opened the reason-required confirmation; Cancel dismissed it without submission. Initial text-search scrolling missed the partially visible role; coordinate tap from a fresh screenshot succeeded. Only settled captures count.
- Native role create/update/retire/restore use shared organization-wide action guards with exact operation permissions, duplicate-submit lock, current context checks and uncertain-write blocking. Correctable validation retains the draft; refreshed role state is checked before dispatch.25 focused write tests cover role states, permission/account/org/mode changes and response outcomes. Native network fault injection remains unverified; no role mutations submitted.
- Corrected fragmented '1 Permissions' copy in summary/confirmation with complete en/es/ru singular/plural templates. Six additional copy regressions; confirmation screenshot predates this final text-only fix. Final native701/701 tests, TypeScript and lint pass. No commits; normal text size retained.
- Website role editor now guards dispatch by organization/session/draft and exact operation permission, synchronously blocks duplicate writes, prevents pending dismissal/navigation, freezes inputs, and suppresses obsolete callbacks before/after refresh. Ambiguous failures retain a page/dialog warning and block further writes. Check saved role compares a fresh server read to the submitted state; it never automatically replays an uncertain create. Confirmation and subsequent recovery preserve en/es/ru copy. Unit tests cover stale reconciliation failures as well as submission paths. This is a page-lifetime guard, not durable cross-reload idempotency.
- Final browser retirement check390: delayed422 froze reason/Cancel and blocked Escape;422 retained editable reason;500 displayed uncertainty, blocked retirement replay and permitted Cancel after completion. Final run intercepted two DELETEs; none reached backend. Root inspected final uncertainty screenshot. An earlier run was interrupted by HMR/exit animation and was repeated; final settled run accepted. Routes removed and live authenticated Roles page restored. No actual retirement or permission changes.
- Final checks: native701/701 tests plus typecheck/lint; website287/287 scripts, localization50/50+recovery1/1, production build and final TypeScript pass. Existing build warnings remain. Role network failure in native, actual role-write success, and remaining language/theme/tablet states are still open. Evidence saved under org-role-recovery-pass. No commits.


## Waitlist read recovery and native write guards (2026-11-06)

- Website: list read failures now use the existing localized error panel with retry; shared workflow pickers offer a non-submit retry that preserves selection. New tests run through the existing CI pagination script.
- App: create/remove/link use permission and current-workspace checks, synchronous duplicate-submit prevention, and uncertain-outcome replay blocking. Create fields lock while pending/uncertain; draft navigation is guarded. Calendar dates and the inclusive 90-day window are validated with English/Spanish/Russian guidance. WorkflowPicker forwards an optional disabled flag.
- Runtime: restored stopped local API3000, Metro8081 and QA browser9334. Initial native captures used an older in-memory bundle and are NOT evidence of the new guards. Reloaded the current bundle, asserted its new90-day guidance, and verified the unsaved-draft warning without saving. Normal text size unchanged. Website390/1280 list and picker synthetic500 states recovered through genuine GETs; status filtering and create layout checked with no horizontal overflow. No business mutations submitted.
- Checks:713 app tests, app typecheck/full lint;289 website tests, localization50+1, website build.
- Evidence: /Users/vensandrot/.codex/visualizations/2026/09/05/01a06f38-bd0a-71b0-b096-9b7610e16196/org-waitlist-pass/.
- Open: populated waitlist remove/link and successful create remain runtime-unverified because the live list is empty; new write guards are unit-tested, not runtime fault-injected. Website write/dirty-state coverage and the broader theme/language/tablet matrix remain open. This does not close the overall route gate. No commits.


## Waitlist populated actions and website save recovery (2026-11-07)

- Fixed native competing row actions: Remove and Mark booked now share one pending/uncertain action controller. Fixed last-page recovery after the total shrinks, using only successful settled list data. Class-session date must remain inside the edited waitlist window, matching website validation.
- Website create/remove/link now share a synchronous write guard, freeze pending controls, reject stale user/workspace/permission results (including revoke then restore), retain editable drafts after validation errors, and block repeat writes after uncertain results. Added custom unsaved-draft navigation dialog and localized en/es/ru recovery/date copy. Recovery-offer and reschedule mutations were outside this change. Uncertainty is page-lifetime protection, not durable idempotency across reloads.
- Real local QA verification: created one request through the current iPhone17 simulator for existing Enrollment QA, DEMO — Playground, DEMO — Signature haircut, Nov8 2026, with automatic offers off and no preferred worker. Save navigated to the populated list. The same row and times rendered on the website. Native matching-booking selector correctly showed No results found; Mark booked stayed disabled without selection. Removed only this QA request through the simulator and confirmed both clients returned to an empty Waiting list. The cancelled QA history row remains. No booking/payment or customer record was modified; no offer was requested.
- Website fault checks at390/1280: synthetic populated row, delayed422 and500 PATCH responses,4 fully intercepted writes and0 live business writes. Verified shared pending lock, editable validation recovery, uncertain result lock, and no horizontal overflow. Separate real read-only branch selection verified settled custom dirty-navigation dialog. Routes removed and browser restored to live waitlist. Early harness failures (document interception/error shape) were corrected and not counted as evidence.
- Checks:719 native tests; full typecheck; full lint before the final class-date-only fix plus targeted lint afterwards.305 website tests, localization50+1, production build; diff checks clean. New class-window guard is regression-tested, not a saved-class runtime test.
- Evidence: /Users/vensandrot/.codex/visualizations/2026/09/05/01a06f38-bd0a-71b0-b096-9b7610e16196/org-waitlist-actions-pass/. Normal text size unchanged. No commits.
- Still open: successful matching-booking link with a real matching booking; native interrupted-write states and multi-page recovery runtime; broader language/theme/tablet/access matrix. Overall route gates remain open.


## Dashboard visual completion — 2026-11-07

See [VISUAL-POLISH.md](VISUAL-POLISH.md) for the final state matrix and screenshot paths. Organization website checked at 390/1280px and native app on iPhone portrait, normal text, light/dark, English. All three tabs and 16 help dialogs inspected. Website upcoming row alignment and uneven Team panel stretching corrected. Native conditional currency/upcoming layouts verified with an isolated, temporary synthetic visual preview; actions/network disabled, no business records changed. Preview removed afterwards. This closes the stated dashboard visual scope only; tablet, Android and other-language extensions remain outside that sign-off. Nothing committed.


## Shared pagination alignment — 2026-11-07

DetailedPagination now measures available row width and keeps first/previous/next on one non-wrapping row, using a compact current/total indicator on narrow layouts. Numbered buttons remain on wider layouts; jump-to-page and page-size controls sit separately. Existing 44-point navigation targets retained. Verified on the real Customers list in iPhone simulator at normal text size (1–20 of48, page1/3); screenshot: /Users/vensandrot/.codex/visualizations/2026/09/05/01a06f38-bd0a-71b0-b096-9b7610e16196/pagination-normal.png. Typecheck, full lint and3 pagination recovery tests pass. No business writes or commits.


## Directory pagination fetch continuity — 2026-11-07

Customers, services/programs, branches and workers now retain the last successful page together with rows, total and has-more metadata during page requests and transient failures. Account/organization/permission/filter/page-size scope changes and401/403 clear retained data. Failed destination can be retried using Next again or the error retry action. Simulator verified Customers page1→2 with48total (21–40,2/3); delayed/failure/scope behavior covered in hook regressions. Typecheck, full lint and all731 app tests pass. Other independent paginated screens are not claimed covered by this directory change. No commits.


## Cross-platform pagination — 2026-11-07

See [PAGINATION.md](PAGINATION.md) for the consumer inventory and verification limits. All four platforms now keep navigation arrows on one row and retain confirmed pagination metadata until successful requests settle. Covered nested panels and selectors, failed-destination retries, account/filter/access boundaries, empty history recovery and outgoing translation editor locking. iPhone shared-hook delayed/failure checks and real Customers navigation passed at normal text size; all three websites shared controls verified at narrow/wide widths. No business writes or commits.


## Customers visual polish — 2026-11-07

See [VISUAL-POLISH.md](VISUAL-POLISH.md), Customers active pass. Expanded phone name space, increased remove-icon contrast/touch targets, moved website removal to shared focus-managed Dialog, and made contact values full-width above labels/actions. Website list/account/guest/search-empty/create/remove states inspected at 390/1280 light/dark; current native contact fields/list/removal Sheet checked light/dark after restarting stopped Metro. No customer writes. App 738 tests, typecheck/lint; website build and324tests pass. Keyboard/duplicate/error matrix remains open, so no additional whole-page sign-off.


## Customers — keyboard, duplicate and error follow-up (2026-11-07)

Fixed: duplicate-dismissal consent now belongs to the current name/contact identity on both clients, so changing identity restores suggestions. Website duplicate lookup no longer displays stale search results during debounce or when disabled; server conflicts clear after identity edits. Website full customer editor locks duplicate submissions and edits during a save, blocks retry after transport/5xx ambiguity, and offers a customer-list check. Errors are announced and name fields have accessible labels. Recovery copy is translated in en/es/ru. Native validation errors moved above the fixed action footer after a simulator capture showed the original message partially clipped underneath it.

Verified this pass:
- Website at 390px/light: live duplicate dismissal/reappearance, server 409 duplicate, 422 validation with preserved draft, 500 ambiguous-save recovery with disabled resubmit and working Search customers. All three POSTs intercepted locally; no customer or invitation created. Captures `web-live-duplicate`, `web-server-duplicate`, `web-validation-error`, `web-uncertain-save`.
- iPhone17 normal text (`large` system default): name and phone entry, visible software keyboard, drag-to-dismiss, populated read-only duplicate suggestions, invalid phone rejection before the footer change, and missing-contact validation with the corrected footer fully visible after the change. Captures `native-keyboard-visible`, `native-duplicates-keyboard-dismissed`, `native-validation-footer-fixed`.
- Automation caveat: Maestro's hideKeyboard and some semantic taps were unreliable; filenames/flow completion alone were not accepted as proof. Several captures labelled duplicate/error actually showed a keyboard and are excluded. Screenshots above were inspected directly.

Validation: app TypeScript, editor lint and 739/739 tests pass; website build, localization checks and 21/21 customer picker/panel regressions pass. New tests cover duplicate dismissal identity, stale lookup results, duplicate-submit prevention, ambiguous outcomes and definite validation retry.

Still open: native server 409/5xx/transport-failure visuals, end-to-end duplicate dismissal/reappearance in simulator (covered by component regression), phone/email keyboard transitions and keyboard-only traversal of the website create panel; new error states at tablet/desktop/dark sizes. This does not sign off the complete Customers route or detail tabs. No commits; no business records changed.


## Customers — modal keyboard and native failure checks (2026-11-07)

Implemented: website full customer panel now uses the existing Radix dialog primitive, retaining its side-panel layout while trapping focus, hiding the background from assistive technology, supporting Escape, using dynamic viewport height, and respecting reduced motion. Escape/outside dismissal and the close button remain blocked during a pending save. Native known-duplicate responses no longer add a contradictory generic failure message. Native ambiguous-save guidance and Check customers now occupy the fixed footer; save/retry controls are removed during uncertainty.

Verified:
- Website 390/1280, light/dark: 28 Tab presses stayed inside the customer dialog in each combination; Escape closed while idle. Live duplicate reset, 409 confirmation, 422 editable recovery, 500 uncertainty and no horizontal overflow passed in all four combinations (12 intercepted POSTs, zero real writes). A separate delayed-422 check confirmed Escape is blocked while saving, then works after validation recovery (one intercepted POST).
- iPhone17, normal text/light: actual populated duplicate response, clear duplicate explanation after the change, forced duplicate attempt returning synthetic500, and a second sequence of duplicate then connection loss. The latter recorded exactly two intercepted calls. The form was frozen with a visible uncertainty footer and Check customers. Phone keypad was also visually confirmed; screenshots were inspected directly.
- Native fault injection was temporary, development-only and before API dispatch. No customer POST reached the backend. The probe import/call/file were removed, source scanned for leftovers, and the app terminated/relaunched to clear all runtime overrides and QA drafts. No records or invitations created. Browser interceptors removed and light theme restored.

Checks: app TypeScript, editor lint and740/740 tests pass after probe removal; website TypeScript/build and22/22 customer regression tests pass. Existing build chunk warnings remain. Evidence in the Customers visual-polish directory: `web-*-390/1280-light/dark`, `native-server-409-clean`, `native-server-500-recovery`, `native-network-recovery`, `native-phone-keyboard`.

Still open: native live-suggestion dismissal/reappearance end-to-end (component regression passes), email keyboard transition, dark/tablet native failure states, and customer detail tabs. Customers stays In progress; these checks do not sign off every route/state or constitute live server failure acceptance. Normal text retained. Nothing committed.


## Customers — detail contact readability (2026-11-07)

Fixed a visually confirmed Contacts issue in both clients: long addresses now wrap and retain their full value, with the label and Account/Business badge on a separate metadata row. Website shared contacts previously overflowed their inner grid even though the page itself reported no horizontal overflow. Contact-list grid items now have min-width zero and addresses allow word breaking. Native addresses are no longer limited to one line. No data or permission behavior changed.

Verified on the existing QA Parity Shared contacts record:
- Website: all four detail tabs captured at 390/1280 in light/dark. Additional DOM bounds and text-clipping checks for business/shared email addresses pass at 320/390/768/1280. Contact and account/bookings captures inspected.
- iPhone17: details/light, contacts/light and dark, account/empty saved cards/dark inspected on the current bundle.
- iPad13: details/light in Russian; current-bundle contacts, account/empty cards and populated bookings/dark in Russian inspected. Initial tablet contact capture was stale and excluded; the app was restarted from Metro before final captures.
- Both simulators retain normal content size (`large` system default). Light theme restored after checking. No customer, invitation or payment writes.

Checks: native TypeScript and full lint pass; website build passes (existing chunk warnings). No new unit tests for this presentation-only change; previous suite counts are not represented as reruns.

Evidence: customers-detail-polish directory alongside prior visual evidence; native-phone-* and native-ipad-* plus web tab/width/theme captures.

Still open: customer editing and account dialogs in this detail pass; native phone bookings visual pass, email keyboard transition, live suggestion dismissal/reappearance, tablet/dark failure states and broader permission/data variants. Review the Bookings add-action visibility and pagination presentation between clients before signing that tab off. Customers remains In progress. Nothing committed.


## Customers — booking count and saved-card confirmation (2026-11-07)

Fixed: native customer booking history now passes its retained response total and page size to detailed pagination, uses 20 rows like the website, and keeps the single-page count visible. Enrollment history retains its existing page size. Website Open booking control now has a 44px touch target and accessible name. Website saved-card rows wrap actions underneath identity on small screens rather than squeezing four items into one line.

Verified: iPhone normal-text/light populated booking tab shows Showing 1–1 of 1 and 1/1 on one navigation row. Edit mode opens and Cancel returns without saving. Existing QA saved-card record: native removal confirmation inspected and cancelled, including default-card explanation, acknowledgment checkbox, disabled initial submit and visible booking-only card. Website removal dialog verified at390/1280 in light/dark:12 Tab presses remain inside each dialog, Cancel closes it, zero writes. Initial animation-frame screenshots excluded; final captures wait for settling. No card removal/default mutation, payment or message sent.

Checks:9 related-booking/transaction regressions pass (including new total/single-page regression), native typecheck/full lint and website build pass. No full-suite rerun claimed. Evidence: customers-detail-polish/web-card-remove-*, web-saved-cards-* and native-phone-bookings-pagination/remove-confirmation/cancelled-removal.

Remaining: card-save QR/request states, pending/error confirmation states, dirty customer-edit recovery, email keyboard transitions, tablet/dark native failure variants. App has an additional permission-gated Add booking shortcut; website currently provides per-appointment Next visit/Book again only. This pass preserves that functionality difference rather than removing the shortcut. Customers remains In progress. Normal text retained, no commits.


## Customers — draft refresh and pending removal recovery (2026-11-07)

Fixed website behavior: an open customer edit draft is no longer overwritten when the same customer's query refreshes. Ending edit mode synchronizes current data; changing customer/organization scope resets the old draft. First name, last name and notes now have explicit accessible names. Saved-card removal cannot dismiss through Escape/Close/Cancel while pending; Cancel is disabled and the confirmation remains available after failure.

Verification:
- Browser390/light: intercepted a removal DELETE and held it pending. Escape and Close left the dialog open, Cancel was disabled; after synthetic422, Cancel enabled and closed normally. Exactly one intercepted DELETE; no card removed.
- Browser390/light: entered an unsaved name, aged browser-only Date.now by six minutes to exceed the configured five-minute query cache, reconnected and observed a real GET refetch with synthetic changed server data. The draft survived; Cancel/reopen loaded the updated response. Clock restored, interceptors removed, page reloaded from real data, zero writes. Initial reconnect without stale cache was not counted as verification.
- iPhone: opened existing customer edit mode, switched to Contacts and focused Email1. Screenshot confirms full-width field and visible fixed Cancel/Save footer; software keyboard did not appear, so email keyboard transition remains unverified. Cancel returned without saving. Native code unchanged in this pass; normal text/light retained.

Checks:26/26 customer picker/panel/detail regressions pass; website build/typecheck pass and diff whitespace check clean. Four new regression cases cover draft refresh, ending edits, customer switch and pending removal dismissal. No backend/native-suite rerun claimed.

Evidence: web-card-remove-failure.png, web-edit-survives-refresh.png and native-contact-editor-focused-no-software-keyboard.png in customers-detail-polish. Still open: card-save QR/request states, native pending/error confirmation matrix, dirty-navigation warning parity, email software keyboard transition and tablet/dark failure states. Customers remains In progress. Nothing committed.


## Customers — dirty navigation and card-link feedback (2026-11-07)

Fixed website customer-detail navigation: leaving an edited customer now uses the existing styled unsaved-changes confirmation; changing detail tabs preserves the draft. Navigation during a pending save stays on the page with saving feedback. Copying a card-save link now catches clipboard failures and shows a localized error toast (en/es/ru).

Verified website at390/light: Details → Contacts → Details retains the draft; Back prompts, Keep editing retains it, and Discard and leave returns to Customers. No writes. At390/1280, a synthetic nonfunctional card-save URL exercised the QR dialog and rejected clipboard write; the error toast appeared and the dialog remained open. Interceptors were removed and real data restored. This is UI preview verification, not a real card-save request or payment test.

Verified iPhone17 at normal text/light: tapping the visible first-name input opened the software keyboard and changed an unsaved draft. Back → Keep editing preserved the entered name; Back → Discard changes returned to the previous saved-card customer page. No Save was submitted. Keyboard dismissal before navigation used the development runtime; the email keyboard transition remains open.

Checks:28/28 customer regressions, localization scripts and website build/typecheck pass; existing build warnings remain. Added regressions for dirty/path navigation and failed clipboard feedback. Native source unchanged in this pass.

Evidence: customers-detail-polish/web-unsaved-customer.png, web-card-qr-390.png, web-card-qr-1280.png, native-name-keyboard-draft.png, native-unsaved-confirmation.png, native-retained-draft.png, native-discarded-return.png.

Remaining: native QR/request states, expired/revoked card-save links, native pending/error matrix, email keyboard transition and tablet/dark failure variants. Customers remains In progress. Nothing committed.


## Customers — card-save expiry and cancellation (2026-11-07)

Fixed website QR dialog to derive the current request from refreshed data, hide QR/copy/open controls when not OPEN or expired, and show translated inactive feedback (en/es/ru). Expired OPEN requests no longer advertise an active link. Copy and open actions also check expiry at click time. Website and native now poll every five seconds while the QR dialog is open; existing faster PROCESSING polling is retained. No server/payment logic changed.

Verified with synthetic nonfunctional links and no business writes: website390/light expired an open dialog and separately changed its request to CANCELLED; both removed sharing controls and retained a readable inactive state. iPhone17 normal-text/light opened the QR through an intercepted read-only preflight (mutations blocked), inspected layout, changed the fixture to CANCELLED, and verified the inactive message plus absent Share link. Closed the sheet, removed interceptor and restarted the app to clear preview cache. Browser interception removed and real page reloaded. Native expiry is covered by the existing regression, not a fresh runtime expiry check.

Checks:29 website customer regressions, website localization/build,14 native customer-presentation regressions, native typecheck/lint all pass. New tests cover refreshed/expired QR eligibility and native polling start/stop. Existing build warnings remain. Evidence: web-qr-expiry.png, web-qr-cancelled.png, native-qr-open.png, native-qr-inactive.png in customers-detail-polish.

Remaining: tablet/dark card-request states, native request failure/pending matrix and email keyboard transition. Real card-save completion and delivery were not exercised by these previews. Customers remains In progress. Normal text retained; no commits.


## Customers — tablet QR and read recovery (2026-11-07)

Visually verified Russian iPad13 dark-theme QR layout at normal text and compared with website1024px dark QR dialog. Found and fixed native OPEN card-save request showing payment-oriented “Awaiting payment”: card-save requests now map OPEN to the existing localized Active badge, preserving Expired behavior and leaving payment statuses unchanged. Confirmed corrected badge on tablet/Russian and phone/English.

Native phone synthetic card-request GET failure shows error/Try again; replacing the intercepted failure with an OPEN preview and pressing Try again restores the card-save controls. Website intercepted creation422 shows failure feedback. All mutations were intercepted; no business records, payment requests or messages created. Temporary interceptors removed, both native processes restarted to discard preview cache, tablet restored to light. Browser restored to real responses.

Checks:14/14 customer-presentation tests, native typecheck and lint pass; regression now asserts card-save Active wording while existing expiry assertions remain. Website source unchanged this pass. Evidence: ipad-dark-qr, ipad-dark-active-link, phone-card-read-error, phone-card-read-recovered, web-tablet-dark-qr and web-card-create-error in customers-detail-polish.

Still open: email software-keyboard transition, native post-submission interruption and pending/error variants (the GET failure here is not proof of post-submission recovery), tablet error states. Customers remains In progress. Normal text retained; nothing committed.


## Customers — email keyboard and ambiguous card-save response (2026-11-07)

Verified iPhone normal-text/light email keyboard after refocusing the visible field: @ and period keys present and address field remains visible. Initial focused screenshot had no software keyboard and is excluded. Temporary character was discarded via Cancel; no customer save. Footer accessibility while keyboard is open is not signed off by this capture.

Intercepted native card-save POST with a delayed network failure, then returned a synthetic existing OPEN link on subsequent GET. Uncertain state disabled request/email controls and offered Refresh. Direct tap on the visible Refresh button loaded the existing link and sharing controls. Exactly one intercepted submission; zero server mutations. Semantic Refresh tap was ineffective, and the first run was disrupted by hot reload; final direct-tap capture is the accepted recovery evidence. This validates UI handling, not a real committed backend write with dropped response.

Improved native card-save recovery copy: specific instructions now explain checking existing links and reopening the customer if none appears, instead of generic “close this form.” Added optional recoveryMessage to ActionFeedback without changing its default text or mutation rules. English/Spanish/Russian translations included.14 customer presentation tests, native typecheck and lint pass.

Evidence: email-refocus.png, uncertain-card-save.png, card-save-recovery-copy.png, recovered-after-interruption.png in customers-detail-polish. Interceptors removed and app restarted to clear preview cache. Normal text retained, nothing committed. Remaining: tablet failure variants, keyboard footer/dismissal ergonomics, real post-commit network-loss acceptance and broader customer permission/data states. Customers stays In progress.


## Customers — keyboard footer fixed and tablet error layout (2026-11-07)

Confirmed settled iPhone email keyboard obscured the fixed Cancel/Save footer. Screen now measures its window-relative top below the application shell and supplies that offset to KeyboardAvoidingView. No fixed header-size assumption. Verified on current bundle: both buttons visible above the email keyboard, Cancel reachable, keyboard dismissed and original contact restored with no save. Initial restart opened the development launcher, so that failed navigation flow is excluded; final connected-bundle run passed. Normal text retained.

Russian iPad13 dark-mode synthetic card-request read error and retry control inspected: text/buttons fit without clipping. Interceptor removed, light restored and app restarted to clear error cache. This is visual error verification, not a real server outage or tablet retry acceptance.

Checks:742/742 app tests, TypeScript and lint pass after the shared layout change; whitespace check clean. Website source unchanged. Evidence: keyboard-footer-before.png, keyboard-footer-fixed.png, keyboard-footer-cancelled.png, ipad-dark-read-error.png in customers-detail-polish.

Still open: broader native form/keyboard checks outside Customers, tablet retry/interruption variants and real post-commit network-loss acceptance. Customers remains In progress. No business writes or commits.


## Customers — standalone form footer and tablet retry (2026-11-07)

Verified standalone Add customer with the iPhone software keyboard at normal text size. Cancel and Add customer remain above the keyboard. Polished the footer to use the available row width, with secondary Cancel left and primary Add customer right. Cancel opens the unsaved-change confirmation; no customer was submitted.

Verified Russian iPad light-theme card-request recovery: synthetic GET failure → Retry → synthetic OPEN link and sharing controls. Layout fits without clipping. All mutation requests were blocked during this preview; interceptor removed and app restarted afterwards. This proves client retry presentation, not real post-commit network-loss recovery.

Evidence: new-customer-keyboard-footer.png, new-customer-discard-confirmation.png, ipad-card-request-retry.png in customers-detail-polish. Website source unchanged in this pass. Customers remains In progress: broader form keyboard checks, tablet interruption variants and real post-commit response-loss acceptance remain. No commits.


## Customers — tablet interrupted creation and website recovery parity (2026-11-07)

Verified Russian iPad normal-text/light card-save creation with a delayed intercepted transport failure followed by a synthetic existing OPEN link. Refresh recovers sharing controls. Removed stale native creation feedback once an active link is present; the underlying uncertain-write lock remains. No backend request was submitted. Preview interceptor removed and app restarted.

Website now shows translated inline recovery instructions and Refresh after network/408/5xx creation failures. Duplicate submissions are synchronously locked, uncertain creation cannot be replayed, and late results after unmount/session changes are ignored. Read loading/failure prevents creation; definitive validation failure remains retryable. A recovered active link replaces the warning. Verified in QA browser with one intercepted POST and zero backend writes.

At 1024px the website saved-card rows truncated card last-four digits. Identity now has a minimum readable width and actions/badges wrap; inspected final screenshot. Empty account panels no longer stretch to match the tallest card. Evidence: web-card-interruption.png, web-card-interruption-recovered.png, ipad-interrupted-card-request.png, ipad-recovered-card-request.png.

Checks: website customer regressions 36/36, localization and build pass; native customer presentation 14/14, TypeScript and lint pass. Customers remains In progress: real committed-write response-loss acceptance and broader permission/data variants are not proven by interception. Normal text preserved, no business writes, no commits.


## Customers checkpoint and Bookings visual pass started (2026-11-07)

Reconciled route status rows: Customer detail and native edit were incorrectly still marked Queued despite prior evidence. No additional route marked visually done. Generic native record route counts as one in-progress route; only its customer variant has this evidence.

Added the existing Clear search affordance to native directories. Verified iPhone Customers: unmatched search → no-results message → Clear search → populated list. Normal text/light. Rechecked website saved-card identities at 390/1280 light/dark: last four digits readable and no horizontal overflow. First browser locator used CSS-capitalized text and timed out; corrected case-insensitive locator passed, failed run excluded. App TypeScript and lint pass.

Visual and reliability acceptance are separate: real committed-write response loss, email delivery, and broader authorization variants remain reliability work, not new visual page blockers. Existing visual gaps remain explicit: native duplicate-suggestion dismissal/reappearance, final dark create-error captures, and remaining invitation/permission presentation variants. Tablet/Android extensions remain separately scoped. Do not infer all states passed from the historical entries.

Started Bookings: matched populated list on website390/iPhone; inspected native expanded filters and status dialog with all six statuses and reachable Done/Close; website status popup and action menu inspected at390. No booking mutation submitted. Initial native flow sought “Reset filters” instead of “Clear” and timed out; subsequent bottom-filter/status flow passed. One website filter capture was taken during sidebar resize animation and is excluded. Next: date/branch/worker/service controls, filter reset and empty results, management dialog native, calendar, dark theme and desktop lower layouts. Bookings remains In progress.

Evidence: customers-detail-polish/web-card-identity-{390,1280}-{light,dark}.png; customers-visual-polish/customer-empty-clear-action.png and customer-cleared-search.png; bookings-visual-polish initial list/filter/status/action captures. Normal text unchanged. No business writes or commits.


## Bookings — status reset, management dialog and calendar (2026-11-07)

Verified Confirmed status selection and Clear restoring All statuses on website390 and iPhone normal-text/light. Native management dialog inspected with reschedule, no-show, cancellation and next-visit actions visible; Close worked, no action submitted. Initial native attempt failed because the status control was offscreen; corrected scrolling run passed. Initial website selector used a button role for an option; corrected observed text locator passed. Failed runs excluded.

Calendar controls and initial empty Nov7 worker grid inspected in native light and website390/1280 light/dark. Website worker names were truncated after one line (e.g. Vensan D…); changed to two-line wrapping with full title, matching native. Final captures show Vensan Drot and Ava Morgan readable. Website viewport overflow checks pass; intended horizontal timeline scrolling is retained. Website build/typecheck pass. Native source unchanged this pass.

Remaining Bookings visual checklist: date and branch/worker/service selector interaction; filtered no-results/reset; populated calendar booking and class cards; native dark list/calendar/dialog states; desktop list lower sections and action dialogs. Lifecycle/payment reliability remains a separate gate. No new page sign-off claimed. Evidence in bookings-visual-polish; normal text and light theme restored, no business writes or commits.


## Bookings — selector and populated website calendar contrast (2026-11-07)

Verified website branch/worker selection for DEMO — Playground / Demo Maya on October 14 and the populated QA roster class card in light and dark themes. Fixed pale text on pale calendar cards in light mode: all five card tones now use dark foregrounds in light mode and retain pale foregrounds in dark mode; cancellation/no-show tone follows the same rule. Build passes.

Native dark date picker and Done interaction, branch selection, worker selector and selected-worker grid checked at normal text size. Accepted screenshots show readable controls. A semantic branch tap initially missed an offscreen option; visible-coordinate selection succeeded. Later horizontal gesture automation opened the status selector instead of reaching the class card, so native populated-card verification remains open; no claim of success from that run. Light theme restored, text size unchanged. No booking mutations or commits.

Evidence: bookings-visual-polish/booking-class-contrast-{light,dark}.png, bookings-dark-date-picker.png, bookings-dark-demo-workers.png. Remaining: native populated class/appointment cards, service selector, filtered empty/reset states, dark list/management states and desktop lower action dialogs. Bookings remains In progress.


## Bookings — populated cards, class navigation and reschedule comparison (2026-11-07)

Verified populated iPhone calendar cards at normal text/light: October 14 QA roster class (3 attendees, 60 min) and September 27 Demo Reese haircut (45 min). Appointment card opens the correct detail page; class detail and its three attendees separately verified through its deep link. The complete class-card-to-detail native tap remains unproven: an earlier repeated horizontal-scroll run overshot and was excluded.

Fixed a website navigation defect: class cards discarded their session ID and opened generic /classes. They now open /classes?session=<id>; verified the actual card opens the exact QA class roster, matching the native destination. Website class dialog inspected at desktop and 390px; appointment Details, Reschedule (no available times) and Payment tabs inspected, including $45 remaining and no saved-card guarantee. Native management sheet and settled no-times reschedule sheet inspected; controls readable and disabled save present. Transition-frame captures are excluded. No save, status change, charge or refund submitted.

Website build passes; native TypeScript and lint pass. No native source changes this pass. Normal text/light retained; nothing committed. Evidence in bookings-visual-polish. Remaining: native reschedule lacks the website week-availability strip (workflow parity gap), successful slot selection and selector variants, native dark dialog/list checks, and full class-card tap acceptance. Booking page remains In progress; no blanket sign-off.


## Bookings — native reschedule week availability (2026-11-07)

Added Monday–Sunday worker-specific availability strip with previous/next week navigation. Calendar-day arithmetic is timezone/DST independent; query keys include account, organization, booking, branch, service, worker and day, and forward cancellation signals. Failed summaries show a distinct error and Retry rather than masquerading as no availability. Changing day clears the selected time/conflict. The selected-day request now matches the website staff reschedule behavior by ignoring the advance booking window; backend still authorizes and validates writes.

Verified iPhone at normal text: September 21–27 availability matches website (Mon–Sat available, Sunday unavailable), Monday selection, next week Sep28 and previous week Sep21, available time options, selected 8AM then Tuesday clears time and disables Save. No save submitted. First exact 8AM text locator missed localized whitespace; visible-coordinate retry passed. Russian dark-theme inspection found the seventh day clipped; replaced intrinsic horizontal sizing with equal-width wrapping cells, then verified all seven days visible. English/light restored.

Checks: new date-boundary, query-scope, navigation and error/retry regressions; native TypeScript, lint and 746 tests pass. This closes the missing week-strip gap. Still separate: broader booking dialogs, permissions, tablet/Android and actual reschedule write/recovery acceptance. No commits. Evidence: bookings-visual-polish/week-*.png (exclude intermediate Russian clipped captures).


## Bookings — cancellation and no-show previews (2026-11-07)

Compared Demo Reese booking 01a0d10e-28c9-7089-a538-de812be8d2bc on the website at 390px and iPhone 17 at normal text. Verified cancellation preview, business-decision default, native initiator picker and staff-override required fields, no-show preview, waiver requiring a reason with disabled confirmation, and abandoning unsaved reschedule/override drafts. Native waiver inspected in dark theme; light restored afterwards. No cancellation, no-show, fee collection, refund or reschedule was submitted.

Fixed native cancellation explanations: show the existing localized no-automatic-charge notice and cancellation tier/refund percentage (or no-tier message). Hide inapplicable deposit detail rows when no deposit was paid, keeping fees/totals visible and bringing safe exit controls on screen. Website zero-additional-fee copy now only claims a retained deposit covered the fee when a retained deposit actually exists; otherwise says no additional fee is due.

Validation: app typecheck, lint and 746 tests pass; website build, 10 booking-dialog tests and localization checks pass. Evidence: bookings-visual-polish/booking-{cancel-final,override-final,waive-dark-settled,web-cancel,web-noshow,web-waive,discard-now}.png. Excluded transient animation captures. No commits.

Still open: populated cancellation tiers/deposits and enrollment-credit variants, no-show policy-source explanation parity, runtime preview failure/retry and actual write/recovery acceptance, tablet/Android checks, and other Bookings dialogs. Bookings remains In progress.


## Bookings — preview failures and retry recovery (2026-11-07)

Verified read-only cancellation and no-show preview failures for Demo Reese on iPhone 17 and the organization website at 390px, normal text/light. Injected a temporary 503 only for this booking's preview GET requests; all interceptors removed after testing. Both native flows showed Retry, hid stale fee totals after the fix, recovered the real policy on Retry, and closed without changing the booking. Both web flows recovered in-dialog after Retry. No booking status, charge, refund or scheduling write submitted.

Fixed website cancellation/no-show error panels to offer Retry with pending feedback and alert semantics. Fixed native previews retaining cached policy totals after refresh failure: totals and dependent waiver control now remain hidden until a successful preview, with confirmation disabled. Added two website retry regressions and two native stale-data/recovery regressions. App typecheck, lint and 748 tests pass; website build, 12 booking-dialog tests and localization checks pass.

Evidence: bookings-visual-polish/preview-*.png, native-preview-recovered.png and native-noshow-recovered.png. The initial browser injection reused fresh cached data and did not exercise a failure; the successful reruns reloaded the page before intercepting and are the recorded evidence.

This closes cancellation/no-show preview read failure/retry checks for iPhone and narrow web. Remaining: populated tier/deposit/enrollment variants, no-show source explanation, other booking dialogs, tablet/Android, actual submission failure/recovery and restricted-role runtime checks. Bookings remains In progress. Normal text/light retained; nothing committed.


## Bookings — Add extras empty and recovery states (2026-11-07)

Compared the Demo Reese appointment's Add extras dialog on 390px org web and iPhone 17, English/light, normal text. This fixture has no available extras. Native now identifies the customer/service, explains the empty state, provides a loading skeleton and in-dialog Retry, labels the multiline reason as required, hides unselected zero totals and irrelevant override controls, and provides Cancel. Options and confirmation are disabled while fetching; edit controls are locked while a write is busy/uncertain. Existing backend rules and submission payload remain unchanged.

Added website extras Retry with pending feedback. Found and fixed website submission of cached choices during a failed/ongoing refresh: both button and submit handler now block it. Verified temporary 503 extras GET failure followed by Retry to the real empty response in browser and simulator; all interceptors removed. No extras or payments saved. Final native empty layout verified after hiding irrelevant overrides. Earlier error capture predates that last layout-only adjustment; error/recovery behavior was verified before it.

Checks: app typecheck/lint and 751 tests pass; website build, 13 booking-dialog tests and localization checks pass. Added native loading/empty/error tests and website stale-choice submission regression. Evidence: bookings-visual-polish/extras-*.png.

Remaining: populated extras descriptions/selection/price summaries, server-driven conflict and closing overrides (native still offers proactive override options once selected), write recovery, tablet/Android and remaining Bookings dialogs. Loading is unit-checked, not separately visually captured. Normal text/light preserved. No commits.


## Bookings — populated extras and server-triggered overrides (2026-11-07)

Compared populated Add extras on the organization website at 390px and iPhone 17, English/light with normal text retained. Native now shows extra descriptions, added duration and total appointment duration, and added price. Closing/customer-overlap overrides are offered only after the corresponding server rejection, matching the website; the warning explains the override and changes the action to Add with override. Selection changes reset override flags and confirmation. Reopening starts a fresh draft. Recognized override warnings no longer duplicate the generic failure banner.

Verification used clearly labelled temporary response fixtures because the real booking has no available extras. Intercepted writes returned closing and customer-conflict 409 responses locally; no extras, booking changes or payments were persisted. Website and simulator both displayed the populated totals and override warnings. Native submission regression checks initial false override flags, subsequent server-triggered flags, descriptions, duration totals and selection reset. App typecheck, lint and all 752 tests pass. Website source was unchanged in this pass.

Both browser and native interceptors were removed. Simulator then reopened the real empty state, verified fixture choices were absent, and closed via Cancel. Keyboard automation required a runtime Keyboard.dismiss call; this does not verify the user keyboard-dismiss workflow. Evidence: bookings-visual-polish/extras-final-{closing,conflict}.png and extras-web-{selected,closing,conflict}.png.

This supersedes the previous populated-extras/proactive-override gap. Remaining: real backend successful extras save and override acceptance/recovery, keyboard interaction, tablet/Android, populated cancellation tier/deposit/enrollment variants and other Bookings states. Bookings remains In progress. Nothing committed.


## Customers and Bookings — parallel polish (2026-11-08)

Two agents compared customer invitation and no-show preview source against the website while the parent owned browser/simulator verification. Native invitation now has Send invitation and Cancel actions, multiline Message and an email-specific keyboard without autocapitalization/autocorrection. Website already provides Send invitation for eligible contacts, so no website source change was needed. Native no-show preview now shows the translated policy source and original paid deposit, keeps the original policy fee visible when waived, and explains a deposit-covered fee. Backend payment/status rules unchanged.

Closed native duplicate-suggestion dismissal/reappearance runtime gap: typed Demo, dismissed the matching-customer panel, changed input to Demo R, observed suggestions again, then cancelled and discarded the draft. No customer created. Initial automation tapped a label rather than the second input and later missed an offscreen dismiss button; corrected runs are the acceptance evidence, not those failed attempts.

Website populated no-show preview verified at 390/1280 light/dark using temporary GET response fixtures: $20 deposit, $15 retained fee, $5 refundable, $0 additional; selecting Waive fee preserved the policy amount and described the full $20 as refundable. No status/payment submission. Opening-animation screenshot excluded and recaptured after settling. Routes restored and page reloaded after interception; light mode restored.

App full check passes: typecheck, lint, 755 tests. Tests added for invitation field/actions and no-show policy/waiver context. Website source unchanged this pass. Native invitation and populated no-show final visual checks remain OPEN: both simulators returned to Sign in before these checks, and owner sign-in was requested. No native preview interceptor was installed. Normal text unchanged.

Created ui_update.md as the ongoing improvement log. Evidence: customers-bookings-parallel-polish/. Customers and Bookings remain In progress; no additional page signed off. Still open: native updated dialogs, dark create-error/invitation/permission variants, other listed Bookings states and separate real-write recovery acceptance. Nothing committed.


## Customers/Bookings — resumed native dialog acceptance (2026-11-08)

Owner session restored. Verified invitation dialog on iPhone normal text/light: readable email/message fields, Send invitation and Cancel, focused email text entry, and cancellation/discard without sending. The initial automation used Email instead of Email address and was excluded; observed input coordinates succeeded. The software keyboard was not visible (hardware input); keyboard configuration is test-covered but software-keyboard layout remains open.

Verified populated no-show policy/source/deposit and waiver on iPhone light and dark with temporary read-only preview responses. $20 paid, $15 retained, $5 refundable, no additional collection; waived state shows $20 refund due, zero retained/credit/customer cost, required reason and disabled confirmation without a reason. Original $15 policy remains visible. Compared with the website fixture verified in the previous pass. No no-show or refund submitted.

Found and fixed remaining presentation difference: native now uses Credit toward fee with a negative credit, Additional fee to collect and Total no-show cost, matching website labels. Zero credit is normalized to positive zero. Existing en/es/ru entries reused, payment calculations untouched. Final dark layout inspected after label change; light populated captures precede that wording/sign adjustment.

Removed both native interceptors, restored light and reopened the real preview: No additional fee is due, synthetic branch-service source absent; closed safely. A dark rerun initially encountered the prior unsaved-waiver confirmation; corrected run explicitly discarded it and completed. Evidence under customers-bookings-parallel-polish (dark-final-* and light-*).

No new whole-page sign-off: remaining native invitation software keyboard, dark customer errors/permission variants, populated cancellation/enrollment cases, real write recovery and other listed route states. No commits.


## Bookings — cancellation deposits and enrollment outcomes (2026-11-08)

Compared website 390px and iPhone normal text/light using temporary read-only preview responses: populated cancellation tier and deposit split, original-cycle credit return, and separate course refund obligation/no reuse. Native cancellation now labels Credit toward fee as a deduction and Additional fee to collect consistently with web. Zero credits stay positive zero on both cancellation and no-show website previews. Native enrollment explanations now use the full existing translated website copy for all four credit outcomes.

Runtime captured populated $20 deposit/$15 retained/$5 refund-due layout, returned-credit explanation and REFUND_DUE explanation. These are display fixtures, not proof of backend policy calculation or refund execution. No cancellation or payment submitted. Native writes were blocked during fixtures; interceptors removed and the real preview reopened with synthetic enrollment text absent. Website routes removed and page reloaded. Normal text/light unchanged.

Validation: app full typecheck/lint and 757 tests pass; website booking-dialog regressions 15/15 pass. Evidence in cancellation-enrollment-polish/. Remaining: dark/tablet/Android extensions, restricted-role and write-recovery acceptance, other Bookings states. No page-wide sign-off or commits.


## Customers — active website invitation parity (2026-11-08)

Found the actual organization website customer-detail Portal Account section had no invitation action, unlike native. Added permission-gated Invite customer / Resend invitation with product-styled email/message dialog, explicit Send invitation and Cancel, dirty-draft Keep editing/Discard choices, session/organization checks, duplicate-submit guard and pending locks. Uncertain network outcome blocks retry and directs the user to Recent Invites. Existing native dialog was visually verified in the prior pass.

Verified real owner UI on website 390/1280 light/dark: blank email disables send, email/message draft fits, Keep editing preserves recipient, Discard closes, no page overflow. An outgoing-invitation guard recorded zero writes; no emails sent. Guard removed and light restored. Evidence: customer-invitation-polish/customer-invite-web-*.png. Delivery, pending/error runtime and restricted-role variants remain separate checks.

Correction to earlier source finding: CustomerPanel's edit-mode invitation path is currently unreachable from the route (list only opens create, detail uses its own editor). Retained saved-recipient/pending guards there as defensive maintenance, not a runtime user-bug fix. The missing customer-detail action is the actual exposed parity gap fixed here. No commits or whole-page sign-off.

Final checks for this pass: app typecheck, lint and 757 tests pass; website build/typecheck, 42 customer regressions, 15 booking-dialog tests and localization 50+1 pass. Existing website bundle-size warnings remain. No commits.

### 2026-11-08 — invitation error and recovery verification

- Fixed native invitation uncertainty being lost on dialog close: reopening on the same customer page now shows recovery guidance without a Send action. Definite validation errors remain retryable. Added invitation-specific recovery copy through an optional FormSheet prop; other forms keep their existing default.
- Website at 390px/light: delayed request disables editing and dismissal; 422 retains an editable draft; 503 blocks sending through close/reopen. Two requests intercepted locally, none forwarded.
- iPhone 17 at normal text/light: 422 displays validation feedback and retains the draft; subsequent 503 displays recovery instructions; close/discard/reopen has no Send action. Two requests intercepted by a local Axios adapter, none forwarded; adapter removed and customer list restored.
- The first native test injected an error before session metadata, so the session guard converted it to cancellation. That run is not evidence for 422 handling; the corrected adapter test passed.
- Native typecheck, lint and all 758 tests pass, including close/reopen regressions for network loss, 408, 500 and definite 422 errors.
- Evidence: `/Users/vensandrot/.codex/visualizations/2026/09/05/01a06f38-bd0a-71b0-b096-9b7610e16196/customer-invitation-recovery`.
- Still open: actual delivered invitation/post-commit response loss, restricted-role runtime variants, software keyboard presentation, and native dark error variants. Customers pages remain In progress. No commits.

### 2026-11-08 — dark invitation errors and permission coverage

- Compared dark invitation validation and uncertain-response states on the 390px organization website and iPhone 17, normal text. Labels, error copy, recovery instructions and actions remain readable and within the sheet/dialog. No further styling change was needed.
- Website pending disables fields/Cancel and prevents Escape dismissal. Definite 422 preserves an editable draft. A 503 blocks retry, including after close/reopen. Native 422/503 and recovery-only reopening passed as well.
- All four simulated sends were intercepted locally (two per surface), with no backend invitation writes or emails. Interceptors removed, native customer list restored, both surfaces returned to light. System text size unchanged.
- Added a native regression covering independent UPDATE_CUSTOMER/VIEW_BILLING visibility and hiding invitation actions for linked customers. All 17 customer-presentation tests pass; app typecheck and lint pass. Existing website customer-panel recovery tests pass, including permission and stale-session/scope/mode checks. No full-suite rerun for this test-only addition.
- Evidence: `/Users/vensandrot/.codex/visualizations/2026/09/05/01a06f38-bd0a-71b0-b096-9b7610e16196/customer-invitation-dark`.
- This closes the invitation dark-error visual check, not all Customers error states. Real restricted-account runtime, software keyboard, delivered invitations/post-commit recovery, tablet/Android and other route states remain open. No new whole-page sign-off. Nothing committed.

### 2026-11-08 — dark customer-create recovery

Website 390px/dark: duplicate suggestions dismiss and return on input change; server 409 offers Go back/Create anyway; editing clears stale conflict; 422 retains editable draft; 500 disables replay and offers Search customers. All three create requests intercepted locally; no customer writes. Captures inspected for readable warnings and reachable footer actions.

Native iPhone/normal text/dark: missing contact produces visible footer validation; after entering a test phone, intercepted 422 keeps draft editable; 500 replaces save with Check customers and locks inputs. Check customers returned to the real list. Two create requests intercepted, none forwarded. Native driver lost its connection once; restarting the runner restored control. Initial missing-contact and incorrectly named Search customers assertions are not counted as complete automated passes; the final list screenshot confirms navigation to the actual search placeholder, Search name, phone, or email.

No new product defect found or source fix required. Both interceptors removed, drafts left behind, light restored, normal text unchanged. Evidence: `/Users/vensandrot/.codex/visualizations/2026/09/05/01a06f38-bd0a-71b0-b096-9b7610e16196/customer-create-dark`.

Software-keyboard layout remains unverified: this host has no standalone Simulator app to toggle its keyboard, and hardware entry is not keyboard-layout evidence. Actual restricted-account runtime, native duplicate dark variant, tablet/Android and real post-commit recovery remain open. Customers remains In progress. Documentation-only update; suites not rerun. Nothing committed.

### 2026-11-08 — Services precision and Bookings reschedule follow-up

- Fixed website service-detail price formatting: fractional base prices now retain cents ($65.50 rather than $66), matching native/list displays. Verified at 390/1280 and iPhone with a read-only 6550-cent response fixture; no service saved.
- Fixed native branch duration units/full sentence localization using existing en/es/ru strings. Russian branch rows verified on iPhone at normal text; names, duration and action wrapping fit. An initial tap hit the Branches metric rather than its tab; only the corrected Russian tab capture is branch evidence.
- Closed native dark duplicate-suggestion dismissal check and compared populated dark cancellation deposit/credit/refund breakdown with website. No customer or booking writes.
- Native reschedule date/worker changes clear stale errors; failed/refetching availability hides cached selected-time summary. Unsafe write/access states lock controls. No-show fee-credit explanation now follows RECORD_PAYMENT visibility, and changing credit counts as an unsaved draft. Website reschedule choice changes also clear stale errors. Focused regressions pass; final native runtime recovery check is in progress.
- App full typecheck/lint and 764 tests pass; website 16 booking-dialog tests, five service-access tests, typecheck and build pass (existing bundle warnings). Evidence: `/Users/vensandrot/.codex/visualizations/2026/09/05/01a06f38-bd0a-71b0-b096-9b7610e16196/services-bookings-followup`.
- Service price fixture removed and English/light restored; synthetic data must be cleared by a reload at the end of the runtime session. Services detail is In progress, not signed off. No commits.

### 2026-11-08 — reschedule refresh failure and retry

- iPhone 17, normal text/light/English: selected a locally supplied 1:00 PM slot; confirmed worker/duration and $65 summary. Forced selected-day availability refetch to return 503: Retry appears, time/worker controls disable, and stale price summary disappears. Restoring the response and tapping Retry preserves the selected time and restores the summary. Inspected screenshots saved in services-bookings-followup/.
- Time selection initially failed because automation matched an ordinary space instead of the localized time separator; corrected regex succeeds. Not an application defect.
- No booking writes attempted (fixture blockedWrites=0). Interceptor removed and app terminated/relaunched to discard all synthetic availability/service-price cache. English/light and normal text retained.
- Website source comparison found cached availability can still leave save enabled after a failed refresh; follow-up fix and browser validation in progress. iPad is signed out, so authenticated tablet checks remain pending. Software-keyboard presentation, restricted roles, actual post-commit interruption, Android, and other route states remain open. Nothing committed.

### 2026-11-08 — website availability recovery fixed

- Fixed shared website AvailabilityPicker readiness for both create and reschedule. Cached selections survive refresh/errors, but stale time options, amount summary and submission remain unavailable until a successful response validates the selection. Removed slots clear after success. Date/worker/time changes clear obsolete server conflicts.
- Browser 390px/light: selected time and $65 summary → injected selected-availability 503 → summary hidden and Save disabled → Try again → selected time and summary restored. Zero booking writes. Local response routes removed and website reloaded. Screenshots inspected in services-bookings-followup/. Earlier fixture attempts used the wrong retry label/refetch trigger; only the final successful run is acceptance evidence.
- Website 19 booking-dialog regressions, TypeScript and production build pass (existing bundle-size warnings). Native full check remains 764 passing tests/typecheck/lint; no native source changes since that run.
- Additional Services fix: website add-on global-worker scope now uses translated All branches instead of literal English All service branches; missing Branch/Worker scope fallbacks translated. Web localization/typecheck and native 11 add-on/editor regressions pass. Runtime selector check remains pending.
- Service fixture cleanup confirmed real Haircut header returns to $20; the attempted $65 assertion after removing the fixture was an incorrect QA expectation, not a product issue. No commits.

### 2026-11-08 — tablet reschedule and saved-card recovery

- iPad owner login restored by user. Reschedule selected-slot failure checked in light/dark: stale summary hidden, controls disabled and recovery visible; dark Retry restores the selection and summary. Website same flow passes at 1280px/light and 390px/dark. No booking writes; interceptors removed and app restarted. Tablet English/light restored after checks; normal iOS default text category (`large`) preserved.
- Fixed website saved-card controls to require MANAGE_BILLING (owner bypass), matching native. Read-only viewers retain card/link viewing; cancel-link disables during pending request. Added in-panel Try again for non-permission load failures. Four regressions cover permission variants/retry; website customer suites 46/46, localization 50+1 and TypeScript pass. Live restricted-account verification remains open.
- Runtime card-read 503 → Try again → real populated Visa 0341 list passes on 390px/light website and iPad portrait/dark. No card mutation, email or payment action submitted. GET-only fixture removed on each surface; web reloaded. Initial automated selectors Account/Retry differed from actual Account & payments/Try again; corrected controls passed.
- Evidence in services-bookings-followup/. These are state-level checks, not whole Customers/Bookings sign-off. Software keyboard, restricted-account runtime, actual post-commit recovery and Android remain open. Nothing committed.

### 2026-11-08 — extras consent/pending/recovery and Services scope

- Website Add extras now clears customer consent whenever selections change, locks editing and dismissal while saving, and hides stale totals during catalog refresh/error. Local delayed 422 runtime verifies consent reset, disabled editing/Cancel, Escape ignored, then editable retained draft after validation failure.
- Unknown no-response/408/5xx extras outcomes now block website replay across close/reopen and successful Refresh. Refresh rereads booking without treating a read as proof the original write did not commit. Native already blocks replay; both surfaces now explicitly instruct reviewing selected extras and leaving/reopening the booking page before further edits. New en/es/ru copy. Browser503 recovery and native503 display verified; all submitted test requests intercepted locally, never forwarded. Identical add-on retries are already rejected transactionally by backend; this change addresses recovery clarity, not a newly established double-charge flaw.
- Website21 booking-dialog tests/localization and build pass; app full check764/764, TypeScript/lint pass after these source edits. Build retains existing bundle-size/dynamic-import warnings.
- Services global-worker label visually checked in RU/ES at390px, no horizontal overflow. Native populated Add-ons→Availability header checked at normal text. Remaining controls/dialogs are not yet signed off.
- Software keyboard now appeared during the extras multiline test; automated hideKeyboard failed, so Keyboard.dismiss was used for that recovery check. Focus visibility/layout is being investigated and remains unverified. The previous keyboard-unavailable blocker is no longer absolute.
- Evidence in services-bookings-followup/. No commits.

### 2026-11-08 — shared native sheet keyboard layout and tablet follow-up

- Fixed the native Sheet card to shrink inside keyboard-reduced space, and enabled iOS ScrollView keyboard insets. The iPhone Add extras reason field and caret now remain visible above the software keyboard; the header stays within the safe area. No typography change.
- iPad owner session verified. Populated Add extras form accepts text and its Cancel action returns to the booking. Short Manage booking dialog has no excess blank spacing or clipping after the shared change. iPad software keyboard did not appear in this run: this is a tablet form/dismissal check, not tablet software-keyboard acceptance.
- The attempted iPhone multiline input entered literal backslash-n characters; it verifies wrapped text, not Return/newline handling. An initial short-dialog automation attempt failed because Add extras was still open. Only the later iPad short-dialog screenshot counts as verification.
- Both device fixture counters remained zero for this keyboard pass. Interceptors removed and apps restarted to clear synthetic add-on caches. English/light and normal text retained. No customer, booking or payment writes; no commits.
- Validation after the shared fix: app full check passes (765 tests, TypeScript and lint). Latest website production build passes with existing bundle warnings. Screenshots: services-bookings-followup/keyboard-insets-now.png, ipad-keyboard-now.png, ipad-dismiss-now.png and ipad-short-now.png.
- Remaining: real multiline/field-switch keyboard ergonomics, tablet software keyboard, restricted-account runtime and actual post-commit interruption acceptance; other page states stay In progress. No whole-page sign-off added.

### 2026-11-08 — customer keyboard follow-up (partial)

- Inspected native Add customer with software keyboard visible: focused last-name input and sticky Cancel/Add customer actions remain above the keyboard. Compared the matching desktop website name/contact sections; no additional visual difference requiring a source change was established.
- Email-focus acceptance remains open. Initial label taps did not reliably focus the intended input, and the corrected automation stalled before starting its flow; stopped that QA process. These attempts do not establish an application defect or a passing email-switch test.
- Discarded the unsaved native QA draft by restarting the app; no save submitted. Screenshots customer-contact-now.png and customer-form-web-current.png saved under services-bookings-followup/. Normal text, English/light and no-commit constraint preserved.

### 2026-11-08 — tablet software keyboard and customer email focus verified

- Resolved the tablet QA blocker by disabling the simulated hardware keyboard for the iPad through CoreSimulator. No app-side keyboard simulation or production configuration change. The real iPad software keyboard now appears.
- Native customer creation: iPhone Email 1 focuses reliably, shows the email keyboard, and keeps the caret and sticky actions visible. iPad email focus and switching to two-line Notes verified with the software keyboard open. Scrolling dismisses the keyboard and exposes the lower actions; Cancel opens the existing unsaved-changes confirmation, and Discard leaves without a save. Normal text category `large` remains unchanged on both devices.
- Native Add extras on iPad: populated read-only QA options, selected reason field, header, consent and both action buttons fit above the software keyboard. First automation tap missed opening the dialog; the explicit retry passed. No submit attempted (fixture counter zero); interceptor removed and app restarted to clear synthetic cache.
- Disabled automatic correction/spell-check on native customer contact values and website ContactRows, plus website auto-capitalization. Email addresses no longer receive spelling suggestions/underlines; optional contact labels retain ordinary text behavior. Existing type/validation and customer data handling unchanged.
- Website customer creation compared at 390px and 1280px: email focus → Tab to optional label preserves the exact address; correction settings verified. Screenshots inspected. No customer created or invitation sent; browser draft discarded by navigation.
- Checks: both TypeScript checks and native targeted ESLint pass; 23 native customer/layout tests and 18 website customer-recovery tests pass; diff checks clean. Prior full-suite result is unchanged history, not rerun in this pass.
- Evidence: customer-keyboard-acceptance/ under the visualization directory (phone email, tablet email/notes/actions/discard, tablet booking sheet, website at both widths). These close the specified normal-text/light keyboard states, not all Customers/Bookings states or Android acceptance. Nothing committed.

- Final iPhone email → optional label (Work) → email refocus preserves qa-keyboard@example.test; Cancel/Discard succeeds. Unsaved QA draft removed. Evidence: email-refocused-preserved.png.

### 2026-11-08 — customer card-link states and cancellation summary

- Website Account & payments now mounts the saved-card section only for owners or staff with VIEW_BILLING, matching native. Component regressions cover permission combinations; this pass did not sign in as a restricted real account.
- Website now retains inactive card-save links with Saved/Cancelled/Expired status and expiry, matching native history. Expired OPEN links are shown as Expired. Inactive rows have no sharing controls. Verified dark website at 390/1280px and dark iPad, normal text, using read-only synthetic GET responses.
- Both QR dialogs now replace QR/copy/open/share controls with an inline error and Try again when the status query fails. Ordinary background fetching retains the QR; successful recovery restores the same selected link. Website 390px/light forced GET503 → explicit Retry → recovery passed. iPad dark forced GET failure → hidden sharing → automatic successful polling recovery passed. The optional native Retry tap was skipped because polling had already recovered; native Retry is covered by the component test, not this runtime tap.
- Native cancellation/no-show totals now use semibold text and a divider. Cancellation enrollment outcome is above the amounts to match website reading order. Dark iPad RETURNED-credit and REFUND_DUE previews inspected; final hierarchy verified on REFUND_DUE. Compared website RETURNED-credit dark1280 preview. No calculation or payment logic changed; no cancellation/refund submitted.
- Validation: app full check passes (TypeScript, lint, 766/766 tests). Focused QR/customer tests pass (native18, website21), website TypeScript and localization pass. Native cancellation-preview9 pass. No backend suite was rerun for these presentation changes.
- Removed native/browser response fixtures, reloaded website and restarted iPad to clear synthetic caches. English/light restored; both simulators remain normal text category large. No persistent customer/booking/payment writes and no commits.
- Evidence: customer-booking-state-followup/ and customer-card-qr-recovery/ under the visualization directory. Customers and Bookings remain In progress: these are specific state checks, not whole-page or Android sign-off. Remaining includes real restricted-role runtime and actual post-submission interruption acceptance.

Evidence directory: /Users/vensandrot/.codex/visualizations/2026/09/05/01a06f38-bd0a-71b0-b096-9b7610e16196/customer-booking-state-followup

### 2026-11-08 — no-show pending/refresh controls and card-removal explanation

- Fixed the website booking-list no-show dialog: background policy fetch now hides stale policy amounts/choices and disables submission. Failed policy reads hide cached enrollment outcome. During a status save, fee choices, waiver reason and Keep confirmed lock; Escape already remains blocked. Added disabled support to the shared Textarea (existing consumers unchanged).
- Added website explanations already present in native: waiving a fee does not issue a refund; removing a saved card can invalidate booking guarantees while past payments remain unchanged. English/Spanish/Russian copy reused from native catalogs.
- Website390/light runtime: populated preview → delayed background policy read → loading/disabled submit →503→Retry→restored preview; waiver submission intercepted locally with delayed422 verified locked controls and Escape blocked, then editable recovery. One intercepted request per run; nothing forwarded to booking status API. Repeated after final wording change. Native iPad light/normal text: populated policy/deposit/credit/total, waiver outcome and separate-refund explanation verified; dismissed without submitting.
- Customer default-card confirmation compared on website390/1280 and iPad: successor-default guidance, guarantee warning and Cancel visible. Cancel succeeds; no card removed. First website capture caught the entrance animation; recaptured after settling and inspected the final image.
- Checks: website TypeScript, production build, localization and43 focused booking-dialog/customer-recovery tests pass. Existing build chunk-size/dynamic-import warnings remain. Native source unchanged this pass; previous766-test full check was not rerun. No backend tests rerun for presentation-only changes.
- Removed no-show response interceptor and restarted tablet to clear synthetic query cache. Website routes removed and reloaded. English/light and normal text category large preserved. No commits.
- Evidence: customer-booking-noshow-followup/ in visualization directory. Specific states closed only; Customers and Bookings remain In progress. Real restricted-account runtime, actual post-commit interruption acceptance, Android and other unreviewed states remain open.

### 2026-11-08 — cancellation save/refresh safety and customer-history recovery

- Fixed website booking-list cancellation: background policy fetch hides stale breakdown and blocks submission; no loaded policy also blocks submission. During save, initiator/reasons and Keep booking are disabled; close/Escape cannot dismiss. Native already locks these states. No fee/refund calculation changed.
- Website390/light runtime: populated policy → delayed refresh/loading →503→Retry→restored preview, then intercepted delayed422 save verifies disabled initiator/reason/Keep booking and Escape blocked until failure. One intercepted cancellation attempt, never forwarded to backend. Existing error feedback leaves draft editable. iPad normal text/light populated cancellation summary inspected: fee, deposit retention/refund, credit and total plus separate-refund guidance fit; dismissed without submission.
- Customer Bookings: website390 and native iPad retained two real historical bookings through an injected GET failure, then Retry cleared the error with both rows still present. Initial source-only suspicion that website drops cached history was incorrect: shared usePaginatedQuery already retains it. Removed the redundant tentative component/test change; no customer-history source change remains. Native tab-switch alone did not refetch, so its initial automation timed out; a normal query-focus refetch produced the verified error state and subsequent Retry passed.
- Final website44 focused booking/customer tests and TypeScript pass. Website build passed after cancellation changes (existing chunk-size and ineffective dynamic-import warnings). Native source unchanged; previous766-test full app run not repeated. No backend suite rerun.
- Read interceptors removed; website routes cleaned/reloaded; tablet cancellation cache cleared by restart before customer checks. Native history fixture removed before successful retry. Normal text category large, English/light preserved. No booking/customer/payment writes; no commits.
- Evidence: cancellation-history-followup/ under visualization directory. Customers and Bookings remain In progress. Remaining checks include actual restricted-role runtime, post-commit interruption acceptance and unreviewed dialogs/platform variants; these checks do not establish full parity.

### 2026-11-08 — customer rebooking preparation and retry

- Fixed website customer-history Book again/Next visit silently doing nothing when the source booking cannot load. A product dialog now shows loading, error/Retry and Cancel. Both source booking and branch options must succeed before opening the prefilled form. Once prepared, later background query changes do not unmount the editing form. Cancel keeps late reads from reopening it.
- Website390/light: intercepted source-booking GET503 → visible error/Retry → successful real GET → prefilled booking form. Screenshot inspected; no appointment submitted. iPad normal text/light: same source GET failure shows existing native Retry; removing fixture and Retry restores customer/branch/service/worker. Screenshots inspected; no native source change needed.
- Website50 customer UI tests pass (including the new preparation/cancel lifecycle regression), TypeScript/build pass with existing bundle warnings. Source/branch readiness and cancel covered by regression; separate branch-error browser run could not start because the QA website session expired. It is explicitly pending, not a product-failure result.
- Native fixture removed, app restarted to discard unsaved rebooking draft and reopened customer. Browser route removed/reloaded. Normal text category large and English/light preserved. No booking/customer/payment writes or commits.
- Evidence: customer-rebooking-followup/ under visualization directory. Customers/Bookings remain In progress; branch-error runtime and previously tracked role/post-commit/platform variants remain open.

### 2026-11-08 — branch-options recovery verified after sign-in

- Closed the pending website branch-options runtime check: at 390px/light, intercepted branch-options GET 503 shows the rebooking error dialog; Try again succeeds and opens the prefilled customer/branch/service form. Error and recovered screenshots visually inspected. Matches the existing native preparation/retry workflow; the earlier iPad source-loading recovery check remains valid.
- Removed the browser interceptor, discarded the unsaved draft and reloaded the customer page. No booking, customer or payment writes. Normal simulator text unchanged. No source changes or commits in this follow-up; prior build and 50 customer UI tests apply to the unchanged code.
- Evidence: customer-rebooking-followup/rebook-branches-error-web.png and rebook-branches-recovered-web.png. Customers/Bookings remain In progress for other tracked role, post-commit interruption and platform checks.

### 2026-11-08 — broader page pass: invitations, categories, roles and class calendar

- Website team invitation: permanent404/410 now explains requesting a new link rather than offering a useless Retry; temporary failures retain Retry. Added Back to sign in/workspace, clearing the pending staff invitation when leaving. Reused native en/es/ru wording. Runtime permanent404, temporary503 retry and return passed; native invalid-link and workspace return also passed.
- Website customer invitation: temporary failures now offer Retry; permanent/unusable links retain replacement-link guidance. Both have a safe return action. Storefront URL restrictions unchanged. Runtime404/503/retry/return passed. Initial test intercepted page HTML as well as API; corrected fixture restricted to API requests. No invitation accepted/declined.
- Native category removal: shows category name, explicit danger-styled Remove category and Cancel; preserves confirmation and permission checks. Create/edit/translation/removal dialogs inspected with no saves. Corrected removal and Cancel verified in simulator.
- Both platforms new-role mobile workflow: hide directory while creating a new role so Role name appears immediately; wide layouts retain directory. Cancel restores it. Native runtime and website390/1280 passed. No role saved or permissions changed.
- Both class calendars: count displayed month using branch-local dates rather than all loaded sessions. Native readiness colors now match legend; mobile service names can wrap fully. Header uses Classes: {{count}} in en/es/ru to avoid singular/plural mismatch. Native November screenshot shows one actual session and Classes:1; rendered regression covers another month and a UTC/branch-local month boundary. Website calendar fix verified by parallel reviewer.
- Broader FIRST-VIEW captures: website18 routes at390/1280 light, no document horizontal overflow. Native17 valid initial routes at normal text/light plus deliberate unknown /settings route showing404 (real account route is /profile). These are partial state checks, not full-page sign-offs. Public website six routes also captured light/dark; legal entity/address placeholders remain known content work.
- Native Documentation search no-results, refund results and clearing passed. Captures used hardware text input; software keyboard coverage is NOT claimed. Categories, Roles, Documentation and Notifications dark top captures collected. Report period changed30→7→30; role audit/system state and Classes Programs/Enrollments captured. Initial native period tap missed; coordinate retry passed. Create role is inline, not a modal; corrected the test from Close to Cancel.
- Current checks: web55 account/role tests, localization and build/typecheck pass (existing build warnings); native7 layout tests including month-count regression, typecheck and lint pass. More parallel checks continue; no full-suite rerun claimed. All actions were read-only or cancelled forms; no business writes, commits or text-size changes.
- Evidence: ui-broad-pass-20261108/ in visualization directory. Whole-route acceptance remains open for uninspected lower sections, dialogs, populated/error/permission variants, themes/tablet/Android as applicable.

### 2026-11-08 — settings, Team, operations and tablet follow-up

- App settings deep links now update the selected tab when that route is already mounted, while using the existing unsaved-changes guard. Added a regression covering changed links, manual tabs and cancelled navigation. iPhone General → Social and account Phones → Add number → Cancel passed; settled screenshots supersede the earlier transition capture. iPad Policies → Social also passed.
- All seven organization settings and three account tabs were inspected on iPhone; website counterparts were inspected at390/1280. iPad Policies/Social and the responsive Waitlist creation form were additionally inspected at normal text. These checks do not establish all validation/save/recovery variants.
- Website cancellation tiers now fit narrow screens with visible field labels/delete actions. Fixed existing editing defects: blur honors720-hour/100-percent limits; changing hours does not reorder the focused row; deleting an earlier row preserves later drafts. Backend already sorts thresholds for policy interpretation. Browser draft-only checks at390/1280 passed; no policy saved.
- Website Waitlist branch selection no longer crashes when a closed cached picker has successful status but withheld data. Regression covers closed and refetching cases. Branch/customer selectors verified390/1280. Native branch selection, customer/search prerequisite and service chooser, lower dates/consent/actions inspected on iPhone; same branch form inspected on iPad. No waitlist request created. First native automation used the wrong Select branch text; corrected to Choose branch.
- Website Branches and Team row menus now close before removal confirmation, preventing an invisible menu overlay after Cancel. Team invitation Staff/Worker toggles expose translated accessible switch names and state.
- Website Team list tabs, invitation role combinations and worker Profile/Access/Schedule/Reviews/Translations inspected at390/1280 light/dark. Evidence is in services-branches-list-new/, team-list-invite-worker/ and team-remaining/ with manifests. No invitation sent or worker edited; pending list genuinely empty. Deeper permission/write scenarios remain open.
- Native worker Profile, Access, weekly Schedule and lower exception form inspected. Injected schedule GET failure produces Retry; removing it and Retry restores real schedule. Fixture removed (two intercepted reads), no writes. Add exception is inline; the first Cancel attempt was above the control and is not a product failure. Scrolling to the lower form and Cancel succeeded.
- Website operations first/lower views inspected: Needs attention, Follow-up/settings, Recovery report, Waitlist/new, Day closures/history, Booking recovery. Day closures worker prerequisite now uses the aligned disabled selector. Empty datasets limit replacement-booking/follow-up success coverage; no writes or payment submissions.
- Validation at this checkpoint: full native768/768 tests, typecheck/lint, all website test scripts and production build pass. Website build first failed on sandbox write access to Vite temporary config; approved rerun passed with existing chunk/dynamic-import warnings. Follow-up Team dialog changes continue separately and require their own final checks.
- Kept English/light and normal system text (`large`); no commits. New screenshots are in ui-broad-pass-20261108/. Initial/full screenshots and checks are distinguished; whole-route sign-off remains open.

### 2026-11-08 — final Team recovery, translations and earnings checks

- Team website removal now uses the shared accessible dialog. Pending dismissal and duplicate submit are guarded; Cancel is disabled until the request resolves. Staff/worker delayed DELETE422 fixtures at390/light and1280/dark verified Escape, Close and backdrop cannot dismiss while pending, then Cancel restores the usable list. Four DELETEs intercepted locally; zero forwarded. Explicit en/es/ru full-sentence translations added and Spanish/Russian dialogs inspected at390. Four removal regressions now run in the existing CI account-settings script.
- Website worker schedule failure now shows Retry while keeping drafts mounted and disabling editable controls, including already-open date/time/select portals and calendar mutation callbacks. GET503→Retry preserves exception reason; portal closes on failure. All temporary fixtures removed and unsaved drafts cancelled. Native schedule cached-error preservation was also fixed with optional disabled props, write guards and picker dismissal; focused23 tests and full773-test native suite pass, typecheck/lint pass. Native draft runtime follow-up is recorded separately when completed.
- Worker earnings populated four-worker report: both website tabs, selector and expanded help checked390/1280. Native Collections/Visit activity and full expanded lower help inspected. No exports/payments submitted. Website owner management session redirects My day/My calendar/New worker booking to dashboard; worker-only content is still unverified. The first rapid native route captures caught transitions and are excluded from route acceptance; earnings was reopened with an explicit visible-title wait and inspected settled.
- Same-route settings deep link with an unsaved Instagram draft shows Keep editing; cancelling leaves Social selected. A later external link pushes a different screen without the expected discard prompt; no write occurred and returning showed the original server value. External-link draft behavior remains a follow-up, not a confirmed acceptance result. Current screen returned to original clean server data.
- Final website checks after translated dialog: account-settings59/59, localization50+2, build/typecheck pass. All other website test scripts passed immediately before this localized dialog follow-up. Existing build chunk/dynamic-import warnings remain. No backend changes/tests, no commits, normal text preserved.
- Evidence: ui-broad-pass-20261108/ and team-remaining/ under the visualization directory. Whole-route completion is not claimed; role-specific states, populated datasets, successful write/interruption paths, remaining keyboard/theme/platform variants are explicitly still open.

### 2026-11-08 — native unsaved schedule recovery acceptance

- iPhone normal text: entered an unsaved exception reason, injected only schedule GET failure and triggered normal query focus refresh. Error/Retry appeared with cached weekly controls disabled. Removed interceptor (two intercepted GETs); Retry restored the real schedule and preserved the exact exception reason. Screenshots visually inspected. Cancel → Discard changes removed the QA draft and restored Add exception. No POST/PATCH/DELETE or schedule save submitted.
- Weekly draft and branch-reference-error preservation are additionally covered by rendered regressions; their full native runtime variants remain unverified. Standalone branch exceptions were not changed in this worker-specific fix.
- Final native773/773 tests, typecheck and lint pass. Final website build/typecheck,59 account-settings and50+2 localization/recovery tests pass; previous all-script run remains valid for other unchanged areas. No commits. Evidence: ui-broad-pass-20261108/schedule-draft-{prepare,error,retry}/. English/light and normal text retained.

### 2026-11-08 — service, branch, member and class-program polish

- Website: service/program headings and branch names wrap; branch cards use two columns at medium desktop widths rather than compressing three. Add-ons without a description use the existing translated empty description. Branch service headers and worker assignment controls wrap at phone widths. Staff audit Reason/expand columns fit; permissions/audit/worker-picker GET failures provide Retry. Failed worker data cannot be submitted as a stale assignment.
- App: long service/program headings wrap. Cached branch/service GET failures display recovery without unmounting the editor; main fields become read-only until recovery. Branch assignment refresh rejects on failure so it cannot falsely clear a blocked/draft state. Both platforms name class-program activation/deactivation/assignment confirmations correctly in en/es/ru. Native Activate/Deactivate now goes directly to its confirmation, retaining all mutation checks.
- Website comparison: service tabs and populated add-on dialogs/branch-worker overrides; class program detail/new billing variants; member permissions/audit and branch tabs inspected at390/1280 light/dark. Member recovery checked in all four size/theme combinations; branch worker-picker recovery checked390/light. Organization creation steps inspected without accepting terms/submitting; profile setup initial state only.
- Native normal-text iPhone: service Overview/Add-ons, populated add-on Translations/Availability and worker override reason/consent controls; branch Details/Policies/Hours/Workers/Services and Add worker dialog; class Course/Visit pack/Membership billing variants and Cancel→Discard changes verified. Class-program deactivation confirmation opened and cancelled without a write. Cached service read failure preserves its header/editor and offers Try again; final retry result is recorded separately below. No business records or payments changed.
- Validation: app typecheck and777/777 tests pass after the direct-confirmation change; full lint passed immediately before that single prop change. Website all19 test scripts and production build pass (existing chunk/dynamic-import warnings). New member recovery test is included in account-settings; app workspace recovery regressions are included in npm test.
- Remaining: native branch Reviews/Translations and full lower-page/keyboard/dark/tablet variants need further checks; no whole-route sign-off is implied by top captures. Public pay/save-card handoffs reached the customer-site origin but localhost5174 was unavailable, so those remain blocked. Early stale/incorrect-tab captures and a Fast Refresh-interrupted billing run are excluded; the stable billing rerun passed. Normal text retained; nothing committed.
- Evidence: service-branch-program-polish/ and member-branch-edit/final-evidence-index.json in the visualization directory. Staff/branch website reviewer reports149 screenshots with coverage manifest; screenshots are evidence of their specific states, not149 completed pages.

#### Follow-up: remaining branch tabs and service confirmations

- Native branch Reviews empty state, populated Translations and inline Russian translation editor visually inspected; Cancel preserves server content. Service Branches tab confirmed selected using its tab rather than the identically named metric. Deactivate service confirmation shows Keep active and required reason; removal shows Cancel and required reason. Both closed without submission. Earlier automation expected generic Cancel in deactivation; corrected to actual Keep active, not a product failure.
- Cached service GET recovery completed: Try again restored the page after removing the GET-only interceptor (two intercepted reads). Both screenshots inspected; no fixture remains. The initial automation expected Retry, but the actual translated button is Try again.
- Final full native lint passes, alongside typecheck and777 tests. Website all19 test scripts/build pass. Normal text confirmed via simctl (`large`). Worker-only website routes redirect in the management session at390/1280; their protected contents are still unverified, not accepted as done.
- Evidence copied to service-branch-program-polish/. Intake editor initial state also inspected, with both assignment flags off; version-history checks continue. No commits or business writes.

### 2026-11-08 — intake publish confirmation and history recovery

- Fixed a workflow mismatch: website Publish version now opens an in-product confirmation matching native, showing the title and assignment scope. Cancel sends no request. A synchronous in-flight latch prevents two confirmations before React updates pending state; closing is blocked while pending and the latch releases on settlement. Existing translated wording reused.
- Website list/detail403/503 recovery, populated editor/history previews, failed history page→Retry preserving an unsaved draft, and confirmation open/Cancel checked at390/1280 light/dark. Eight confirmation combinations (inactive/upcoming assignment × size/theme) produced zero writes. Three confirmation regressions included in CI account-settings, now65/65; TypeScript/build pass. Earlier history checks affected by HMR were excluded and rerun after edits stabilized.
- iPhone normal text: existing inactive QA form, version14 preview and Close inspected. Two intercepted GET failures kept history1/2 and total14; interceptor removed, Next page loaded2/2 and versions4–1; Previous restored1/2. Longer page-one content moves pagination below the viewport; final scroll exposed it and passed. An initial retry tap hit controls partly beneath the fixed footer; corrected after scrolling fully into view. No form published, no answers changed, no fixture remains.
- Evidence: intake-review/final-evidence-index.json (website68 captures); native history/recovery captures in service-branch-program-polish/. Initial/editor/preview/recovery scope is verified; physical keyboard, all locales/tablets and publishing success are not claimed by this pass. No commits.

### 2026-11-08 — worker status and removal confirmations

- Website worker Activate/Deactivate previously sent immediately from the menu. It now opens the shared confirmation with the worker name, actual action label and Cancel. A synchronous lock blocks duplicate submission and dismissal while pending; organization changes invalidate the selected target. Existing server/API semantics unchanged. Worker Back icon now has a localized accessible label.
- Native worker/staff removal and status dialogs now name the actual action instead of Confirm and include Cancel; deactivation uses danger styling matching website. Status help describes the requested change rather than server implementation. English/Spanish/Russian copy added on both surfaces; save/resend confirmation wording unchanged. Existing actor/permission/recovery checks retained.
- Website status confirmation and removal inspected390/1280 light/dark with zero toggle/removal requests. Native worker Profile, removal and status confirmation inspected at normal text; both explicit Cancel actions passed. Final danger-style status screenshot captured and Cancel passed. A rerun initially expected the top tab while same-route navigation retained lower scroll; corrected the test using the visible action.
- Validation: native778/778 tests, typecheck/lint pass; final style-only change additionally passed6 focused tests and typecheck. Website7 team-removal regressions,50 localization+2 recovery, TypeScript/build pass. No real worker changed. Evidence: worker-confirmation-polish/; no commits.

### 2026-11-08 — creation forms, root navigation and app-link recovery

- Website `/` rendered a blank outlet; it now redirects to Dashboard while retaining existing worker/no-organization/permission redirects. Owner runtime verified390/1280; app-links regression3/3 passes.
- Website service creation now detects all form changes before leaving, including duration, publishing, tax and billing fields. Duration-only edit→Cancel→Keep editing retains the draft; restoring the initial value allows exit. Full form light/dark and category/tax selectors inspected390/1280. No service saved; save-success/upload/server-write failure states remain open.
- Website branch creation now waits for organization defaults and exposes Retry on initial or cached GET failure, blocking creation and preserving the draft until recovery. Full form, selectors, empty-name validation, policy overrides, cancellation-tier draft and discard checked390/1280 light/dark; zero writes. Evidence: branch-create/final-evidence-index.json (63 captures).
- Native branch Details and Policies share one draft; switching these sections now preserves edits without asking to discard. Leaving for other sections still uses the existing guard. Normal-text iPhone verified typed draft→Policies→Details retains text, then Cancel→Discard changes removes it without saving. Initial automation expected a standalone Discard button; corrected to the actual Cancel→Discard changes flow. Branch creation address/lower fields also captured. Nine branch-workspace regressions pass; full app779/779, typecheck and lint pass.
- Native app-link lookup GET failure→Retry→Services and unknown workspace→Back to workspace→Dashboard verified. Temporary GET interceptor removed. Evidence: creation-navigation-polish/. No auth/session copying, no business writes, no commits. Routes remain In progress; native dark/tablet creation, successful saves and wider app-link/auth permutations are not certified by this pass.

### 2026-11-08 — class/enrollment details and interrupted reads

- Website enrollment GET failures now expose Retry; cancelled-session review labels wrap at phone width. Calendar/list→roster→booking,3/8 populated roster, membership allowance/balance, paid course and refund-history details checked390/1280 light/dark. Payment/refund/review dialogs opened and cancelled; eight GET503 recovery scenarios pass. Zero business writes.17 enrollment tests, TypeScript and build pass. Evidence: class-detail-review/final-evidence-index.json (73 captures).
- Native cached class/enrollment read errors retain child editors and dirty forms instead of unmounting them; writes/entry controls lock until successful refresh, while Cancel/Close remain usable. Open forms include failure feedback. Missing enrollment now returns null to show No results, rather than an invalid undefined query result. Enrollment summaries now show visit allowance, cancellation timing and course-refund review notices using the existing translations.
- Normal-text iPhone: roster3/8 and full settings/attendees inspected; attendee row navigates to the matching booking; reserve dialog opened and cancelled. Capacity8→unsaved9→controlled GET failure retained9 with save disabled; Retry after fixture removal retained9 and unlocked the editor. Restored original8 without saving. Initial label tap hit static text; corrected to input value. Numeric hideKeyboard automation failed; this is excluded from keyboard acceptance and recovery result is independently captured. No network fixture remains.
- Validation:31 focused native tests, typecheck/lint, full784/784 pass at this checkpoint. Native open payment-form interruption and final enrollment metadata/dark/tablet runtime checks continue; no full route sign-off or payment correctness claim. Evidence: class-native-recovery/. No commits.

### 2026-11-08 — gallery recovery, enrollment notes and setup review

- Both website and native galleries now block upload, reorder, cover and removal while a cached GET has failed. Images/data remain visible and explicit refresh restores editing; direct handler guards and open remove confirmation covered by regressions. Native service gallery0/6 inspected, GET failure disabled Add photo, Refresh succeeded. Populated native reorder/removal runtime remains open; no uploads/removals/reorders performed. Native photo page now uses the standard left-arrow BackButton without changing its leave guard.
- Website390/1280 light/dark: gallery recovery, organization switcher open only, profile Continue without photo, setup steps, slug-check failure/retry and review.41 upload tests, TypeScript/build pass. No organization selection/creation or consent submitted. Audit blocked non-read traffic (realtime transport/Maps calls included); this is not a claim of zero POST attempts. Evidence: photos-org-profile/final-evidence-index.json (44 captures).
- Native enrollment metadata verified with8 visits left; open payment form retained QA note through forced GET failure and successful background recovery, showed failure inside modal with controls locked, then Cancel closed it. No consent checked/payment recorded. Fixture removed. Explicit refund outcome and Stripe checkout-origin labels now match website; regression covers pending/failed/completed and manual/Terminal distinctions.
- Native profile setup settled screen inspected; organization creation progressed through unsaved Business/Booking details/Review only, with both review/terms boxes unchecked. Fixed review language code `en` to localized English (and localized predefined business types), matching website. Final English label captured. No organization created. Initial organizations/profile captures showed prior page/loading, so excluded from acceptance; `/organizations` remains a separate redirect-state check.
- Checks: all19 website test scripts pass; final native786/786 tests, typecheck/lint pass before the final BackButton/copy-only changes, which additionally pass typecheck. Normal system text `large` retained. Evidence: gallery-enrollment-setup-native/; creation review original raw-code screenshot retained as before-fix evidence. No commits.


### 2026-11-08 — worker pages, public routes and evidence correction

- Website My work: `/my-day`, `/my-calendar`, `/my-bookings/new` inspected at390/1280 light/dark. Day/calendar empty states, two-week historical populated appointment detail, branch/service/customer selectors, date popup and existing/new customer fields checked. All12 GET503→Retry combinations recovered.5/5 worker-booking tests pass. No bookings, status changes, payments or customer submissions; Management restored and owned pages closed. Evidence: worker-routes-review/final-evidence-index.json (76 captures).
- Website public routes: categories/workers aliases resolve correctly, unknown route gives recoverable404, login initial validation and OTP without required state checked in a separate guest context. Synthetic OTP screen used only3digits, no code submission/resend. Fixed OTP sentence spacing and long-email wrapping;29 auth/OTP tests, TypeScript/build pass. Evidence: routes-auth-review/final-evidence-index.json (52 captures). Delivered OTP/server-auth-error flows are not covered by these screenshots.
- Native fresh service tabs and booking Payment & notes inspected at normal text. No save submitted. Current-week worker calendar scrolls to Sunday (today), next week begins Monday; both settled grids inspected. A Monday assertion against the current Sunday column and a Sunday assertion after next-week navigation timed out; those are automation selector errors, not product defects.
- Evidence correction: service-pricing-dark.png from the earlier dark-round flow actually captured the prior light Booking rules tab, so it is excluded from dark/Pricing acceptance. Enrollment dark capture includes a refreshing cached state and is not a final settled-state sign-off. Remaining native dark/worker dialog checks continue. No temporary QA interceptors remain; normal system text category `large` confirmed. No commits.


#### Native worker forms — completed follow-up

- Restored simulator controls by restarting the failed XCTest/Maestro driver and reconnecting the existing Metro development build; owner sign-in preserved. Re-entered My work via UI after restart, inspected empty My day, Phone booking date/branch/service controls, existing-customer selector and lower notes section. Management restored through UI. No booking or customer submitted. Normal text/light theme unchanged.
- Evidence: worker-native-review/ contains inspected settled empty day, phone form, lower customer fields and current/next-week grids. First post-restart flow reached the development launcher instead of the app and is excluded; it was rerun after reconnecting Metro. Populated native worker detail and native worker GET failures remain open.
- Final native checks after BackButton/setup copy edits:786/786 tests, TypeScript and full lint pass. No commits.


### 2026-11-08 — legal document recovery and entry aliases

- Website Terms/Privacy lacked a recovery control after GET failure. Added localized Try again, disabled during refresh, plus two behavioral regressions in the existing account-settings CI command.70/70 account-settings tests, TypeScript/build/diff checks pass.57 captures cover390/1280 light/dark, legal top/middle/bottom, cross-links/Back, Docs search/no results/clear/final section/intake anchor. All8 legal GET503→Retry combinations pass; no business writes. Evidence: legal-docs-review/final-evidence-index.json.
- Native legal Terms top, intermediate content, bottom, Privacy cross-link returning to top, and invalid document with Back inspected at normal text. The long document exceeded the first30-second automation scroll window; continued from that point and reached the bottom successfully. No legal acceptance submitted.
- Fixed native cached legal read-error feedback appearing after the entire document: message and Retry now precede cached content, with busy/disabled Retry during refresh. GET-only interruption verified message/button above the retained document; removed interceptor (4 reads), tapped Retry, verified message gone and document restored. Final TypeScript and targeted lint pass. Evidence: legal-native-review/.
- Native appearance, workspace, module/preview and organizations links redirect to the authenticated dashboard; workers alias reaches Team. These are redirect checks only; Team alias screenshot is a loading state and does not sign off its list content. Home/root source shares authenticated entry checks; no signed-out/consent-acceptance variants claimed.
- Known legal entity/address/governing-law/contact placeholders remain unchanged and need real business details before release. Normal text/light theme/Management restored; no QA interceptors remain and nothing committed. Remaining populated native worker dialogs, dark/tablet extensions and other checklist items remain open.


### 2026-11-08 — populated worker details, action recovery and keyboard return

- Native worker appointment details now include branch, end time, full date, assigned worker, status, paid/due and notes, matching website information. Payments waits for the details sheet to dismiss before navigation. A cached booking/schedule GET failure keeps the sheet visible with Retry and disables its actions; ordinary successful polling does not disable them. Assistant-only bookings remain non-actionable.
- Normal-text iPhone inspected populated October20 Haircut details in light/dark. Payments navigation closes the sheet. Forced booking GET failure retained the detail with disabled actions; removing the interceptor and Retry restored it. No status/payment writes. Payment status now uses existing localized title-case strings.
- Standalone Record payment now scrolls the selected form into view; runtime screenshot confirms the complete form and Review payment action are visible. Embedded booking payment reveal is still being checked separately. Evidence: worker-native-followup/. Earlier Amount/Amount collected automation selectors were incorrect for this tippable booking; final test uses the actual form help text.
- Website Book again now restores keyboard focus to its initiating button after Escape or preparation Cancel. Verified390/1280 light/dark, Tab/Shift+Tab containment, late GET cancellation, and six GET503→Retry cases.28 captures: customer-rebook-keyboard-fixed/final-evidence-index.json.52 customer tests,25 booking-dialog tests, TypeScript/build pass. No bookings created.
- Website registration password field reserves space for its reveal button, preventing long revealed text from overlapping it. Registration/recovery/validation and legal GET failure→Retry checked390/1280 light/dark.44 captures: register-recovery-review/final-evidence-index.json. Nested OTP/reset layouts used synthetic component state only, not delivered codes or completed verification.16 automatic guest refresh attempts blocked; zero other writes.17 auth tests, TypeScript/build pass.
- Native795/795 tests, TypeScript and full lint pass at this checkpoint. No commits. Wider tablet/translation/physical-device and post-submission states remain open.


### 2026-11-08 — schedule recovery and public handoff boundaries

- Native schedule GET interruption separately verified in the open worker details: details retained, actions disabled, Retry restores. Fixture removed after2 reads. Initial focus refetch occurred within the30-second freshness window and made no request; final check after staleness is the accepted evidence. Both Record and Request standalone forms reveal correctly, including light/dark request form. Management/light restored. Normal text remains `large`; no QA interceptors remain.
- Website payment handoff fallback now uses English/Spanish/Russian catalogs. Both actual invalid QA token routes redirect to customer localhost5174, which is unavailable; destination invalid/expired/revoked/payment/card states remain unverified.18 captures in public-handoff-review/final-evidence-index.json:2 actual unavailable browser states and16 clearly navigation-suppressed fallback layout fixtures. Manual links/query preservation checked.51 localization+2 exception tests and TypeScript/build pass. No business writes;16 automatic guest refresh attempts blocked. Initial stalled held-navigation captures excluded, owned contexts removed.
- Embedded booking Record/Request reveal is implemented using measured content-relative coordinates and regression checks; simulator acceptance is still in progress.44 focused native tests, then full796/796 tests, TypeScript/lint pass. No commits.


### 2026-11-08 — embedded payment reveal verified

- Booking detail now measures the selected payment form relative to its own scroll content, so Record/Request reveal correctly without remounting forms or guessing nested offsets. Both forms verified on normal-text iPhone and iPad; Request also inspected in dark on both. Repeated selected Request reveals the form again. No payments or links created.
- Evidence: embedded-payment-reveal/. The initial iPad dark capture shows the page top after automation targeted the header, so it is excluded from form acceptance; final ipad-final-tablet-request-dark-settled.png is the accepted dark form capture. Both devices restored light, normal size `large`. First test chose a paid booking with no collection button; accepted test uses the unpaid October20 appointment. These were fixture/automation corrections, not failed payment flows.
- Final source checks: native796/796, TypeScript and full lint pass. Website affected suites:52 customer,25 booking-dialog,17 auth,51 localization+2 exceptions pass; production build and TypeScript pass. Git diff whitespace checks pass. No commits. No additional full route sign-off: successful writes, all permission variants and remaining device/language extensions are tracked separately.


### 2026-11-08 — live handoff recovery and worker form parity

- Customer site is now running on localhost:5174. Org payment/card handoffs reach the actual customer destination with query parameters preserved. Eight phone/desktop light/dark cases cover actual unavailable links and controlled GET503 → Try again → actual404. Invalid/expired links direct users to request a new link; transient failures offer recovery. No payment/card creation or acceptance was submitted. Automatic non-read guest traffic was blocked during browser verification.
- Customer card setup footer now reuses the payment footer spacing and 44px legal-link targets; four final light/dark phone/desktop checks pass. Customer localization8/8 and final production build pass. Evidence: live-handoff-recovery/manifest.json and footer-final.json.
- Website Record payment controls now have associated labels, including method and conditional fee inputs. Label targeting, Amount→Tab→Method, fee modes, Cancel/reopen/Escape verified at390/1280 light/dark.25 booking-dialog tests, localization and production build pass. Evidence: record-payment-accessibility/manifest.json. No payment submitted.
- Native Phone booking date picker now rejects dates before today in the selected branch timezone, matching website; First name displays the existing required marker. Two regressions cover branch-date changes and required fields/draft recovery. TypeScript/lint pass. Normal-text iPhone inspected disabled past dates, text entry, lower fields and leave→Discard changes; unsaved QA name discarded. Software keyboard was not visible in the text-entry screenshot, so keyboard-obstruction acceptance remains open.
- Native payment/card/invitation handoffs inspected with invalid QA tokens; actual Safari unavailable destinations verified. Invitation website actual404 and GET503→Retry→404→Back to sign in pass in four phone/desktop light/dark cases. No invitation accepted, no auth tokens copied. Evidence: handoff-worker-native/ and invite-handoff-review/manifest.json. Native owner session retained and Management restored.
- No whole-route completion claimed: valid-token acceptance/payment success, remaining permission cases and other device/language states remain open. Normal text retained; no commits.


#### Tablet handoff follow-up and final checks

- Normal-text iPad payment/card/invitation handoffs and invalid-token recovery inspected in light; final dark payment/card/invitation layouts also inspected. Back to workspace works. The first dark attempt hit the overlapping Expo development-tools button; its captures are excluded. Moving that development-only button away allowed the corrected run to pass. Light restored afterward; both simulators remain normal text category `large`.
- Full native suite798/798 passes; TypeScript/lint passed for the worker form edits. All three affected repos pass git diff whitespace checks. Customer localhost5174 remains running. No temporary `__qa` fixtures remain on iPhone. Evidence: handoff-worker-native/tablet-*-final.png and tablet-*-handoff.png. No commits or business submissions.


### 2026-11-08 — recovery entry and authenticated redirects

- Native owner `/home`, `/` and already-accepted `/legal-acceptance` redirect to Dashboard. These are authenticated redirect checks only, not unsigned/consent-form sign-off.
- Forgot-password initial light/dark form, normal-text layout, email input and Back checked on iPhone; Back preserves the existing owner session. Compared current website390/1280 light/dark using its actual theme toggle. No reset code requested and no credential modified. Website screenshots disable animations to capture settled transitions; an earlier mid-transition input color is not treated as a product defect.
- Native first label tap did not focus the input; corrected to the field and asserted the exact unsent QA email before capture. No software keyboard appeared, so keyboard-obstruction checks remain open. Evidence: recovery-current/manifest.json, recovery-initial-light/dark.png and recovery-input-final.png. Simulator restored light/Management; no commits.


### 2026-11-08 — photo removal confirmation and open-dialog recovery

- Website branch/service galleries previously removed photos immediately. They now use the existing product Dialog with localized confirmation, Cancel and destructive Remove, matching the native workflow. Cancel/Escape restore focus to the initiating photo; failures remain visible inside the dialog. A gallery read failure or active refresh disables confirmation. Confirmation sends the current expected gallery, preserving concurrency checks.
- Native open removal sheets now display gallery read failures and Refresh photos inside the modal, instead of leaving the explanation behind it. A selected photo removed elsewhere now requests refresh rather than allowing an unhandled stale-key exception.
- Website390/1280 light/dark verified with existing branch photo: open, Cancel, Escape/focus return, forced GET503 while open, retry and cancel. No photo mutation submitted; non-read automatic traffic was blocked (21 attempts). Native populated branch gallery and removal sheet inspected in both themes. Forced GET failure stayed inside the sheet with disabled Remove; interceptor removed after2 reads, in-dialog Refresh restored it, Cancel closed it. No photos uploaded, removed or reordered.
- Software keyboard enabled via the simulator hardware-keyboard preference. Actual keyboard now captured below the recovery email field and worker First name, both visible above it. Worker notes capture did not focus the input, so notes keyboard acceptance remains open. QA name draft discarded. The first return-to-Management tap occurred during navigation transition; explicit retry succeeded. No booking/customer writes.
- Validation: website44 upload tests, localization and production build pass; native13 photo tests, TypeScript, lint and full800/800 suite pass. Evidence: gallery-confirm-review/manifest.json and native/. Normal text/light restored on owner phone; no temporary gallery interceptor remains. No commits. Gallery write outcomes, full reorder runtime and other pending route states remain open.


### 2026-11-08 — signed-out auth layouts and legal-document recovery

- Website login/register checked at390/1280 in light/dark, with unsent QA email/password, readable password guidance and reachable footer links. No horizontal page overflow. Native login/register initial and lower layouts compared in both themes on a separate normal-text iPhone simulator. Owner sessions remain intact. No account created, terms accepted or sign-in/code submitted.
- Fixed native registration recovery: the previous unexplained Retry now includes the website's localized legal-document failure message and Try again; loading also has an explanation. Failed document reads disable consent/registration even with cached data, and the submit handler refuses that state. Retry disables during its request. Existing en/es/ru catalogs reused.
- Forced GET failure and successful retry visually verified on native; website390/1280 light/dark recovery also passes. Native interceptor removed after2 reads. Two new rendered regression tests cover failed cached reads, guarded submission, retry/recovery and initial loading. TypeScript/lint pass.
- Evidence: auth-visual-current/manifest.json, legal-recovery.json and native/. Initial Expo menu-covered capture and incorrectly named theme-selector attempt excluded. The email input received the exact QA value, but no software keyboard appeared on this separate simulator, so auth keyboard-obstruction acceptance remains open. OTP, delivery, successful account creation, tablet and other-language variants are not included in this pass.
- APP-035 and APP-050 are now In progress, not complete. Normal text retained; nothing committed.


#### Auth draft navigation follow-up

- Native registration First name software keyboard is now visually captured with the entered name above it; hideKeyboard works. Terms and Privacy open and Back preserves the unsent QA name and unchecked consent. Website both links open separate tabs and preserve the draft/unchecked consent. No legal acceptance or registration submitted.
- An early native Terms tap while the keyboard covered the link did not navigate; accepted rerun dismisses keyboard first. Maestro's text assertion after Back failed despite the QA value being visibly retained; final return screenshots are the visual evidence, not a passing value selector.
- Final full native suite802/802 passes, plus TypeScript/lint. Disposable signed-out simulator was removed; owner iPhone/iPad and their sessions preserved. Evidence in auth-visual-current/native and legal-links.json. Remaining auth field-switch/OTP/write states are still open. No commits.


### 2026-11-08 — focused booking notes hidden by keyboard

- Reproduced on owner iPhone: the software keyboard covered the focused worker Phone booking notes. The shared Screen resized for the keyboard but did not enable native ScrollView focused-input adjustment. Enabled automaticallyAdjustKeyboardInsets, consistent with the existing sheet scroll behavior. Installed React Native implementation and Expo57/current RN docs checked before the API change.
- After correction, the native active text line/caret scrolls above the keyboard, including wrapped longer text. This is focused-line visibility, not a claim that every edge of a long multiline input stays above the keyboard. The attempted newline automation entered literal backslash-n text; the accepted second capture covers wrapping, not explicit newline insertion.
- Compared website's labelled notes textarea and existing customer-visible-notes help; no website change needed. Added shared-layout regression assertion. Final native802/802, TypeScript and lint pass. Evidence: keyboard-notes-review/before-*, after-*, wrapped-*. Normal text retained. No booking submitted; QA draft discarded via the normal leave confirmation.
- Tablet, field-switch keyboard cases and all remaining route/state checks remain open; this does not close the full Bookings route. Nothing committed.


#### Tablet keyboard extension

- Normal-text owner iPad Phone booking notes also keeps the active text line above the actual software keyboard after the shared scroll adjustment. Screenshot: keyboard-notes-review/ipad-notes-focused-keyboard.png. A native text-selection menu is visible from refocusing the field; it is not a product dialog. This check does not establish whole-input framing or all tablet keyboard transitions.


### 2026-11-08 — populated reviews and cached-read recovery

- Fixed organization website review text clipping: long unbroken feedback and appointment context now wrap within the card; long customer names no longer squeeze the rating. Native names can shrink/wrap, and both clients allow rating counts to grow beyond their former fixed width.
- Website failed refresh/page requests now keep cached feedback, summary and pagination visible alongside Try again, matching native behavior. Added two rendered regressions covering cached populated/empty errors and initial-load failure.
- Visually checked website390px/light and1280px/dark populated reviews, plus failed next-page request and successful retry. iPhone normal-text/light populated summary, long customer name,10000-count distribution, cached GET failure and Try again recovery verified. Native first deep link remained on Details, so Reviews was selected explicitly; an initial Retry selector was corrected to the actual Try again label. Neither failed automation attempt counts as acceptance.
- Data was a clearly labelled temporary GET-only QA display fixture, not real reviews. No business records written. Browser fixture pages closed; native interceptor removed and review queries reset to real API data.
- Validation: website build and51 pagination/recovery tests pass; native TypeScript, lint and5 reviews tests pass. Full native suite was not rerun for these small layout changes (previous802/802 result predates them).
- Evidence: reviews-populated/web-before.png, web-after.png, web-desktop-dark.png, web-cached-error.png, native-reviews-populated.png, native-reviews-cached-error.png and native-reviews-recovered.png under the visualization directory. Native tablet/dark and worker-specific populated runtime variants remain open; shared component changes do not close whole routes. Normal text retained. Nothing committed or staged.


### 2026-11-08 — translation drafts survive refresh failures

- Found and fixed native translation editor unmount on cached read failure. The error/retry message now renders alongside existing cards, preserving their keys and unsaved text. Initial read failure still avoids misleading empty content. Added a regression checking retained editor identity/data and retry.
- Native normal-text/light branch Translations verified with an unsaved Russian translation draft: forced GET failure, error visibility, retained draft, successful Try again, draft still present, then Cancel → Discard changes. No save/regeneration sent. Keyboard hide automation failed; scrolling successfully dismissed it. The temporary failure interceptor was removed.
- Website comparison at390px confirms the existing pagination hook already preserves the draft and provides retry in the footer. An early runtime check waited for a panel-level error that intentionally does not exist; corrected check passed with four translation reads and no horizontal overflow. Redundant website translation edits from this pass were removed.
- Correction to preceding reviews note: the website shared pagination hook already retains data on read failures. The review component error fallback is defensive; the concrete reproduced website visual defect was long unbroken feedback clipping. Do not count cached review retention as a newly fixed shared-hook defect.
- Final validation: native803/803 tests, TypeScript and lint pass; translation tests12/12. Website production build passes, and review pagination/recovery tests51/51 pass. No new translation strings.
- Evidence: translation-refresh/native-translation-read-error.png, native-translation-draft-retained.png, native-translation-draft-recovered.png and web-draft-retained.png under the visualization directory. These are read-recovery/draft checks only, not successful translation publication or all tablet/language/theme states. Tracker routes remain In progress. Nothing staged or committed.


### 2026-11-08 — translation cancel, pending save and keyboard polish

- Website translation Cancel now asks before discarding a changed draft, using the product Dialog and existing en/es/ru labels. Keep editing preserves the exact draft. Unchanged drafts close directly against the edit-start snapshot, even if background data changes. Regenerate is disabled while editing; pending save/regeneration disables conflicting controls and draft changes.
- Website390/light and1280/dark discard dialogs visually inspected. Keep editing and Discard succeeded with no horizontal overflow. A locally intercepted save held pending and then returned422: Cancel, textarea and Regenerate stayed disabled during the request, then failure retained the draft. One intercepted mutation; zero forwarded writes. Added three rendered regressions to the existing test:org-settings CI script.
- Native comparison exposed keyboard obstruction: Cancel left the software keyboard over the inline discard controls. TranslationTarget now dismisses the keyboard before opening that prompt. Normal-text owner iPhone rerun visually showed both buttons, Keep editing preserved the draft and Discard removed it. The earlier keyboard-covered attempt is excluded from acceptance. All QA text was discarded; no translation saved/regenerated.
- Validation: website build,25 organization-settings tests and localization checks pass. Native TypeScript, lint,12 translation tests and full803/803 suite pass. Evidence: translation-discard/web-390-light.png, web-1280-dark.png, web-failed-save.png, native-discard-keyboard-dismissed.png and native-discard-complete.png under the visualization directory.
- Scope is per-editor cancel/pending/error behavior. Filter/page/outer-tab navigation with unsaved website translations still needs comparison; tablet/dark native and actual successful translation saves remain open. No full-route sign-off. Normal text retained. Nothing staged or committed.


### 2026-11-08 — translation filter and page draft protection

- Website Translations now aggregates child draft/busy state. Language, status, content-type, clear-filter and pagination actions require Keep editing / Discard confirmation when a draft is dirty, matching native behavior. Confirmed discard resets editors before applying the requested view; pending child actions block navigation. Bulk regeneration and primary-language changes are disabled with unsaved/pending edits. Long confirmation labels wrap.
- Website390/light and1280/dark runtime: edit real displayed translation locally, request Spanish filter, Keep editing preserves original filter and exact draft, request again and Discard applies Spanish and removes the editor. No writes submitted. Native normal-text/light comparison confirms filter-change prompt, Keep editing retains QA draft, then explicit local cancel/discard clears it. No translation saved or regenerated.
- Added rendered regression covering dirty filter consent and pending-page blocking;26 organization-settings tests pass. Website build and localization checks pass. Native source unchanged this pass; prior803-test result not rerun. Evidence: translation-discard/filter-390-light.png, filter-1280-dark.png and native-filter-discard.png.
- Outer-page/tab/browser navigation and successful translation publication remain separate open checks; this is not whole-route completion. Normal text retained, QA drafts discarded, no staging or commits.


### 2026-11-08 — branch translation outer-tab warning

- Website branch page now receives translation dirty state and includes it in its existing router leave-page warning. This avoids adding a competing child router blocker. Translation dirty state clears on confirmed local discard and unmount.
- Verified website390/light and1280/dark: dirty translation → Reviews tab → Keep editing preserves exact draft; repeat → Discard and leave changes URL/tab to Reviews. Native normal-text/light comparison verifies the same preserve/discard path using its existing unsaved-changes prompt, ending on real No reviews yet. No saves/regenerations or business writes.
- Added regression for reporting dirty/cleared translation state to its containing page. Website27 org-settings tests,70 account-settings tests, localization and production build pass. Native code unchanged, so its prior803-test result was not rerun. Evidence: translation-discard/outer-tab-390-light.png, outer-tab-1280-dark.png, native-outer-tab-confirmation.png and native-outer-tab-complete.png.
- Direct browser/sidebar navigation was not separately exercised; branch router integration covers its warning mechanism. Service/worker/organization/category/add-on parent integrations still need review. This does not close the full Branch page.
- Count reconciliation: organization website1/55 routes fully visually signed off,54 in progress; app1/65 signed off,64 in progress. Dashboard is the signed-off route on both; in-progress routes have partial evidence, not zero review. Aliases/handoffs are included. Normal text retained, QA drafts discarded, nothing staged or committed.


### 2026-11-08 — outer translation navigation and legal recovery follow-through

- Organization website: service and organization translation tabs now guard outer route/tab navigation; worker translation drafts join the existing worker editor guard. Category/add-on dialogs now guard internal Details-tab switches, close/Escape, and route changes. Keep editing preserves the draft; explicit discard completes the requested action. No browser-native alerts added.
- Verified service (390 light) and organization (1280 dark) outer-tab keep/discard with real read data. Category (390 light) and add-on (1280 dark) dialog tab/close flows use clearly synthetic GET-only translation fixtures, with all application writes blocked. Screenshots inspected; no horizontal page overflow. Evidence: translation-discard/route-*.png, category-*.png, addon-*.png and modal-guards.json.
- Added six category/add-on regression cases and registered them in test:org-settings; all 33 tests pass. Earlier 70 account-settings tests and TypeScript passed.
- Website legal keyboard activation: Privacy cross-link, Back and initial GET503 → Try again → loaded document pass at 390/1280 in both themes, without horizontal overflow. Evidence: legal-closeout/keyboard.json and keyboard-retry captures.
- Native at normal text: Privacy bottom and Terms cross-link resetting to top verified in light; Terms/Privacy top and bottom inspected in dark. Cleared only the privacy document query cache, interrupted only its GET, verified the empty initial error state and successful Retry; removed the interceptor (two reads). Evidence: legal-closeout/native/. These captures do not claim continuous inspection of every native middle section or tablet coverage.
- Legal entity/address/contact/governing-law placeholders remain a release content requirement. No business records changed, no commits/staging. Whole-route acceptance remains separately tracked.


### 2026-11-08 — Terms and Privacy visual sign-off

ORG-007 and ORG-008 are visually done for English at 390/1280, light/dark, normal text. All 18 Terms and 13 Privacy sections inspected continuously across eight combinations: 84 overlapping captures, 32 reviewed contact sheets, no layout defects or horizontal overflow. Keyboard cross-link, Back and initial failure → Retry passed in all four size/theme combinations. Evidence: legal-continuous/manifest.json, legal-continuous/review.txt, legal-closeout/keyboard.json. Prior loading/error coverage remains in legal-docs-review.

Website count is now 3/55 visually done, 52 in progress; app 1/65 visually done, 64 in progress. These are whole-route visual sign-offs, not counts of untouched pages. Legal entity/address/contact, governing-law and provider placeholders remain a release content requirement; visual acceptance does not certify legal content. Final website production build passes with existing chunk warnings.


### 2026-11-08 — Help topic navigation and website visual closeout

- Fixed website topic navigation when search filters out the requested topic: clear search, wait for rendering, then reveal the requested section. Hash navigation follows the same path. Desktop topic navigation now has viewport-bounded scrolling, keeping the final topics reachable.
- Native topic navigation now handles section parameters changing while mounted, clears search and waits for fresh parent/target positions before scrolling. Three behavior regressions added; 806 native tests passed before subsequent notification changes. Native runtime acceptance of these changes is still pending.
- Aligned stale website/native Help copy using supported-booking wording; replaced “What is live today” with “Supported features” and an explicit deployment-availability caveat. en/es/ru entries added on both surfaces. This does not claim a production deployment.
- ORG-038 /docs visually done: all24 topics continuously inspected in94 overlapping captures, all desktop topic activations, Tab traversal, search/no-results/clear and external-link focus/activation with external navigation prevented. English390/1280 light/dark, normaltext. Evidence: docs-closeout/manifest.json, keyboard.json, review.txt.
- Website build,72 account-settings tests,51 localization plus2 exceptions pass. Native TypeScript/lint pass. Website now4/55 visually done,51 in progress; app remains1/65 and64 in progress. Nothing committed or staged.


### 2026-11-08 — native legal visual closeout

APP-033 /legal/[document] visually done for English iPhone portrait, normal text, light/dark. Reviewed all78 exact-offset captures in26 contact sheets, covering all18 Terms and13 Privacy sections continuously with overlap and duplicate end frames. Cross-links reset to document top; invalid document/Back, cached read failure and initial uncached failure→Retry separately verified. Earlier fast-swipe captures had gaps and are excluded as continuous-coverage evidence; legal-native-exact/manifest.json supersedes that limitation. No layout defects found. This does not include tablet/Android/physical-device/localization extensions or legal-content approval. Entity/address/contact/governing-law/provider placeholders remain content work before release.

Website4/55 visually done,51 in progress; app2/65 visually done,63 in progress. Native light theme restored; normal text unchanged. Worker translation outer navigation also passed with a synthetic GET-only translation fixture at1280 light; no writes. All34 website org-settings tests pass.


### 2026-11-08 — notification recovery and website visual acceptance

- Native retains loaded feed rows/empty state when refresh or next-page loading fails; Retry chooses failed-next-page versus full refresh correctly. 401/403 withhold stale rows/count/actions. Error no longer coexists with a misleading end/load-more state. Three new regressions;19 notification tests and native TypeScript/lint passed. Native runtime checks still underway.
- Website long unbroken notification title/body and organization metadata now wrap without squeezing row actions.
- ORG-037 visually done for English390/1280 light/dark: All/Unread,populated/empty,longtext,attention present/absent/error/retry,initial loading,pagination loading/failure/retained rows/retry/end,keyboard controls,and intercepted mark-read/read-all pending/failure.68 final accepted captures across initial and extra matrices;8 reviewed contact sheets,zerooverflow.12 notification POST attempts fulfilled locally,none forwarded. Simulated restricted-attention UI uses page-only GET fixture,not a real permission security test.
- Evidence notifications-review/review.txt,report.json,extra-report.json,pagination-report.json,pending-report.json. Actual notification delivery,successful writes/action routing and genuine restricted-account authorization are not certified by this visual pass. Website5/55 visually done,50 inprogress;app2/65,63inprogress. No commits/staging.


### 2026-11-08 — native Help complete, Branches list complete, notification crash fixed

- APP-025 /docs visually done: all24 topics inspected across88 overlapping captures in light/dark, English iPhone portrait normal text. Search/no-results/clear and successive topic deep links checked in simulator; navigation dismisses keyboard. Failed external-link opening now reports beside the link instead of off-screen at the top; failure rendered in simulator, retry clearing covered by regression. Evidence docs-native-exact/review.txt and docs-native-controls/. Tablet/language extensions remain separate.
- ORG-039 /branches visually done for list scope390/1280 light/dark: All/Active/Inactive,search/no-match/clear,empty,initial error/retry,pagination failure retaining prior page/retry,card keyboard navigation,actions Escape,delete Cancel,Add branch navigation.64 captures/60unique final states;8reviewed contact sheets,zerooverflow. Fixed mobile implicit grid overflow,contained cards,Escape/refocus/aria-expanded,and long-name confirmation wrapping. Three tests plus TypeScript pass; tests registered under test:service-access. Read-only synthetic counts/partial pages; no branch writes. Evidence branches-list-review/.
- Native notification runtime exposed missing Intl.RelativeTimeFormat in Hermes, crashing populated notifications and the bell preview. Added fallback using already-installed date-fns locales (en/es/ru), preserving existing Intl behavior where available. Two regressions cover the absent API, pluralization,boundaries and existing formatter. Populated native screen now renders.
- Native notification read-only fixtures verified long rows,intercepted mark-all failure,page failure retaining rows→Retry→appended page/end,All/Unread emptydark,initialerror→Retry→populateddark. One notification POST was intercepted locally; no real write. All fixture interceptors removed and notification/attention fixture caches cleared. Full native notification sign-off still needs attention-panel and additional interaction states.
- All810 native tests passed before timestamp/directory additions; targeted9tests after timestamp fix pass. Website pagination51/51 passes after updating its React mock for translation callbacks (assertions unchanged). No commits or staging.
- Current visual totals: website6/55 done,49inprogress;app3/65done,62inprogress.


### 2026-11-08 — Services website list visual closeout

ORG-042 /services visually done for English owner list, normal text, 390/1280 light/dark. All110 main and32 supplemental captures inspected; keyboard navigation, dialog trap/Escape and focus restoration passed all4 viewport/theme cases. Fixed category error recovery, cached-empty retry, unauthorized empty-state Add CTA and confirmation focus return.18 service-access tests, production build and localization checks pass. Evidence services-list-closeout/review.txt, manifest.json, navigation.json, keyboard-extra.json and lifecycle-keyboard.json. No business writes or commits. Create/detail/native routes remain separately in progress. Current whole-route visual counts: website7/55done48inprogress;app3/65done62inprogress.


### 2026-11-08 — native notification interactions and full validation

Attention-panel populated light/dark, GET failure→Try again→recovery, and actual View all navigation verified on iPhone. Row activation failure stays on Notifications with visible error; intercepted read-all success updates controls and Unread becomes All caught up. No real notifications modified: two POSTs handled only in the local fixture. All fixture interceptors and notification/attention/action-inbox caches removed afterwards; light restored. Earlier action-inbox navigation failure came from an incomplete QA response without counts, not production code; rerun used the complete response contract and passed. Evidence notifications-native-review/; failed harness screenshots excluded. Full current native validation passes:813 tests, TypeScript and Expo lint. Other route/state checks continue; no commits.


### 2026-11-08 — website missing-route visual closeout

ORG-055 fallback visually done for English owner at390/1280 light/dark, normal text. Eight settled screenshots inspected: direct-entry single action and history-entry Back variant. No horizontal overflow; visible keyboard focus; Enter on Back to workspace and Go back both returned to dashboard in all4 cases. Initial in-motion captures were replaced after settling animations. No source fix needed. Evidence notfound-closeout/web.json and web*.png. Website8/55done47inprogress;app3/65done62inprogress. Native missing route is still separate. No commits.


### 2026-11-08 — Native missing-page closeout and account-settings focus

APP-001 verified on owner iPhone at normal text in light/dark. Back to workspace and Go back both return to Overview. Aligned the header title to Page not found and inspected the updated light capture. Evidence: notfound-closeout/native-title-light.png plus Maestro 224438/224558 recovery captures. Current scoped visual totals: website 8/55 done, 47 remaining; app 4/65 done, 61 remaining.

Account settings: inspected all nine contact sheets covering profile/phones/security at 390/1280 light/dark, failed add-phone, sign-out and trust-removal confirmations. Fixed missing returnFocusRef on email-change and sign-out dialogs; focused regression passes. Owner session expired before final focus runtime rerun, so settings remains in progress. No account mutations, staging or commits.


### 2026-11-08 — Account settings recovery matrix

Verified 24 isolated browser captures for email old/new-code stages, invalid-code feedback and restart, plus eight dialog focus-return cases at390/1280 light/dark. Verified another24 captures for phone/trust read failures and Retry, empty recovery, password mismatch and rejected update; reviewed all12contact sheets. Synthetic fixture context intercepted every backend request; no emails, credential changes or real account writes. This does not replace delivered-email or owner acceptance.

Improved website trusted-device read failures to use the established recovery panel, visibly dimmed disabled Add number, added screen-reader alerts for phone/password validation and password-manager autocomplete purposes. TypeScript and77account regression tests pass. Native owner profile light/dark captured and compared at normal text. Settings remains in progress for avatar/edit/save and native dialog interactions. No staging or commits. Evidence settings-closeout/fixture-report.json,error-fixture-report.json and native-profile-*.png.


### 2026-11-08 — Public authentication visual closeout

ORG-001–004 (forgot password, login, register, verify OTP) visually complete for English normal text at390/1280 light/dark. Independent review inspected128capture artifacts including replacement base images; pending locks, OTP error focus, paste, trust reset, keyboard navigation and missing-state redirects passed. Fixed registration pending edits, competing OTP actions, error announcements, password reveal alignment and brand-footer contrast.20auth tests, localization and build pass. Evidence public-auth-review/review.txt. Every write intercepted in separate guest contexts: no real account creation, email delivery or credential persistence is claimed. Native auth is separate.

Current scoped visual route totals: organization website12/55done,43remaining; organization app4/65done,61remaining. Remaining routes include partially verified pages. No commits.


### 2026-11-08 — Categories and intake scoped closeout

ORG-019,020,043,044 now visually complete for recorded normal-text English scope. Categories180accepted captures include cached refresh recovery; intake100captures include pagination, restricted-role presentation and8/8dialog focus returns. Fixed intake focus loss, stale-read publishing on web/native, and question-type reselection preserving choices. Account78/78tests and TypeScript pass; native intake13tests/typecheck/lint pass. Synthetic role responses do not establish backend authorization. Evidence categories-review/review.txt and intake-fixture-review/review.txt. Counts:website16/55done39remaining;app4/65done61remaining.

Profile photo reselection after Cancel fixed on website, with preview URL cleanup.16fixture screenshots inspected across390/1280lightdark; invalid file, preview, rejected upload, and failed name-save retain drafts.34upload regression tests and TypeScript pass. Native profile base light/dark comparison passed; native email dialog interaction remains in progress. No commits.


### 2026-11-08 — Native validation checkpoint

After category, intake, notification and missing-route changes: TypeScript,821/821native tests and Expo lint passed. This checkpoint precedes the next service-detail guard changes. Account-settings website77/77passed before additional intake focus tests raised shared suite to78; profile upload34/34passed. Native email-flow failed automation attempts selected labels rather than inputs and forwarded no writes; pending corrected interaction is not yet signed off. No commits.


### 2026-11-08 — Account dialog runtime recovery

Restored owner website session verified: email-change and sign-out dialogs return keyboard focus to their triggers in all eight 390/1280 light/dark cases (`settings-closeout/focus.json`). Native iPhone normal-text email change passed request, current-email OTP, new-email OTP, rejected submission, Start again retaining the new address, and Cancel back to profile. Error/new/restart screenshots inspected; no clipped actions. All seven native QA writes were intercepted, and the interceptor was removed afterwards; no real email or account change occurred. Evidence: Maestro `2026-11-08_230733/native-account` and settings-closeout captures. Settings remains partial pending remaining native states; route counts unchanged. No commits.


### 2026-11-08 — Service create/detail visual closeout

ORG-045/046 now visually done for English normal text at390/1280 light/dark. Completed all six recorded gaps:20 owner-context add-on focus returns,24fixture focus returns, all payment/tax configuration layouts, source copy/retry, branch/worker overrides, translations/discard and all five keyboard tabs.174new fixture captures inspected; no horizontal overflow. See service-create-detail/review.txt for precise scope; live writes and financial correctness are not claimed. Totals:website18/55done37remaining;app4/65done61remaining.

Account settings:28additional lifecycle captures inspected across both widths/themes. Phone add/primary/remove and failed-action recovery, plus trust-remove confirmation/error/retry/empty state all pass with zero forwarded writes. Evidence settings-closeout/lifecycle-fixture-report.json. Native account checks remain partial. No commits.


### 2026-11-08 — Account success-layout correction

Isolated profile/name, email and password success responses verified at390/1280 light/dark (12captures). The email Updated indicator squeezed the mobile address to a few characters; changed the row to place its actions below the full-width address on small screens. Both mobile themes re-inspected after the fix, desktop retains inline layout. Password fields clear on successful response.29focused account tests and TypeScript pass; git diff whitespace check clean. No real credentials/account updates, no commits. Evidence settings-closeout/success-fixture-report.json and fixture-email-save-success-390-*; an earlier test used the wrong Profile toast text and is excluded.


### 2026-11-08 — Website account settings visual closeout

ORG-036 visually done for English normal text at390/1280 light/dark. Profile/Phones/Security layouts, avatar validation/preview/reselection/removal and error recovery, name/email/password success/error feedback, phone primary/add/remove recovery, trusted-device confirmation/retry and sign-out confirmation/failure/redirect inspected. Last20captures cover avatar existing/removal and sign-out retry; all four combinations passed. Owner keyboard focus8/8 confirmed. Some error toasts persist briefly after successful retries by existing toast duration.

All mutating checks used separate synthetic browser contexts with every API request intercepted; real owner checks were read-only. This does not certify delivered email, avatar storage, real password/session rotation or token revocation. Native profile remains in progress. Evidence settings-closeout/*-fixture-report.json, focus.json, screenshots/contact sheets.29focused tests/TypeScript pass after final mobile email-row fix. Totals:website19/55done36remaining;app4/65done61remaining. No commits.


### 2026-11-08 — Customer dialog focus recovery

Website customer create-panel dismissal lost keyboard focus. Added an explicit connected trigger reference to the shared panel and the customer remove confirmation. Owner read-only runtime now passes all8 add/remove focus-return checks at390/1280 light/dark.53customer regression tests and TypeScript pass. Initial removal automation matched the parent clickable row, navigated to details, and was excluded; final exact button selector verified actual confirmation. Evidence customer-closeout/focus.json. No customer writes or commits.


### 2026-11-08 — Customer list visual closeout

ORG-047 now visually done for English normal text390/1280 light/dark: previous list/filter/search/pagination, duplicate/422/ambiguous-save/pending/focus-trap matrix combined with final8/8trigger focus returns and16inspected lifecycle captures. Synthetic create success refreshes the list; failed removal retains confirmation and successful retry returns to empty state. All API requests in the lifecycle context were intercepted; no records/invitations created or removed. This is visual scope only, not backend mutation/permission acceptance. Customer detail and native routes remain separate/in progress.53customer tests/TypeScript pass. Evidence customer-closeout/focus.json,list-lifecycle.json and earlier customers-visual-polish matrices. Totals:website20/55done35remaining;app4/65done61remaining. No commits.


### 2026-11-08 — Customer payment-dialog focus

Saved-card removal and Show QR dialogs each lost keyboard focus after closing in all four website dimensions. Added explicit initiating button refs; each now passes4/4 owner-context close checks (QR used a read-only invalid-link fixture).54customer tests and TypeScript pass. No card operations, email or payment submitted. Evidence customer-closeout/card-focus.json and qr-focus.json. Also added the missing website brand-300 token after branch runtime confirmed its absent CSS caused dark calendar labels to remain dark purple; branch matrix verification continues separately. No commits.


### 2026-11-08 — Saved-card recovery and invitation layout

Website saved-card default/remove and card-save request create/cancel rejection→retry states passed all four 390/1280 light/dark combinations with synthetic responses and zero forwarded mutation requests. Reviewed24captures. The rapid-action sequence exposed unbounded notification stacking over the mobile QR dialog; capped the stack at the latest two messages, added a timer/removal regression, and re-ran all four flows. Final mobile QR remains readable.

Customer invitation Escape dismissal lost focus4/4; explicit trigger restoration now passes4/4. Pending/history fixtures with long addresses exposed horizontal expansion; the account grid now uses a constrained single column and wraps invitation addresses. Draft-discard,422 recovery and ambiguous503 lock retain the draft across all four dimensions.55customer tests, the toast regression and TypeScript pass. No real card changes, invitation emails or customer writes. Evidence:customer-closeout/card-lifecycle.json,invite-focus.json,invite-states.json and corresponding captures. Customer detail remains in progress; counts unchanged20/55website,4/65app. No commits.


### 2026-11-08 — Branch create/edit visual closeout

ORG-040/041 complete for English normal text390/1280 light/dark.250 new captures plus prior create/edit matrices cover seven tabs, full pending/rejected/retry UI, Hours list/calendar/copy/exceptions/date/time controls, worker picker/schedule, service settings/remove, populated/error reviews and translations. Pending controls now lock consistently; schedule edits participate in outer navigation guards (8/8) and worker-collapse confirmation (4/4). Worker dialog focus, mobile settings footer and dark calendar contrast corrected.

Evidence:branch-closeout/final-evidence-index.json. Successful/rejected mutations use isolated responses, not live business writes; no persistence/security certification. Website service-access35/35 and customer56/56 pass after registering the new regressions; branch build passes. Counts22/55website done33remaining;4/65app done61remaining. No commits.


### 2026-11-08 — Legacy payment/card handoff routes

ORG009/010 are redirect-only pages, not duplicated payment forms. Verified both at390/1280: the token path and ?org=luxe query reach customer localhost5174; invalid QA tokens show legible customer Link unavailable screens. No payment/card submission, all mutations blocked. The organization redirect scope is complete; customer checkout/card-collection states remain separate and are not certified here. Evidence payment-handoffs/report.json and four screenshots. Totals29/55website done26remaining;4/65app done61remaining. No commits.


### 2026-11-08 — Public customer-invitation handoff

ORG006 complete for normal-text English390/1280 light/dark: valid long-organization handoff, expired/unavailable and rejected external target,503retry→valid.16screens inspected, all overflow checks false;4actual Retry actions recovered. Separate guest context intercepted every API request; no invitation acceptance/delivery or authenticated customer connection claimed. Evidence customer-invite-public/report.json and sheets0–3. Customer detail final32read-only shared/private-tab captures also inspected without overflow; lower/dialog evidence remains separately recorded. Totals30/55website,4/65app. No commits.


### 2026-11-08 — Native customer list visual closeout

APP022 completes normal-text English iPhone light/dark scope. Final rejected removal retains the dialog, local retry returns to empty list with success feedback and single-line zero-row pagination. Combines prior search/filter/pagination, create/duplicate/error and software-keyboard evidence. Exactly2DELETE responses intercepted,0forwarded; fixtures removed and light theme restored. Detail/editor are separate, and actual backend deletion/permissions are not certified. Evidence native-customer-closeout/review.txt. Totals30/55website done25remaining;5/65app done60remaining. No commits.


### 2026-11-08 — Program create/edit visual closeout

ORG031/032 English normal-text390/1280 light/dark:272captures reviewed across billing variants,five tabs,branches/add-ons/translations,lifecycle dialogs and history/retry.20/20Escape focus returns,8/8pending create/edit failure checks retain drafts. Shared service/program controls now lock fields and Cancel during save/upload.38service-access tests and build pass. Evidence program-closeout/final-evidence-index.json. All writes intercepted; no real program/payment changes. Separate workspace-switch/upload guard integration remains in progress. Counts32/55website,5/65app. No commits.


### 2026-11-08 — Customer editor and staff invitation pending controls

Customer detail pending PATCH previously left editable inputs active. Fields and tab changes now lock until completion; all4responsive/theme checks confirm locking, rejected-save draft retention and local success feedback.57customer regressions and TypeScript pass. Staff invitation decline previously allowed Back/editing while awaiting its response; decision handlers,reason input and navigation now lock.20decline/pending/error/success captures inspected;4/4locks pass. Acceptance failure→retry also passes4/4 with synthetic responses. Long organization/profession text wraps and Back stays in layout above the card.4auth-pending tests pass. No real customer edits, invitation acceptance/decline or legal consent submitted. Staff route remains partial pending other state checks. Evidence customer-closeout/edit-final.json and staff-invite-final/report.json,accept-report.json. No commits.

### 2026-11-08 — Staff invitation and customer recovery acceptance

ORG-005 completes English normal-text390/1280 light/dark UI scope: guest existing/new handoff, required-consent disabled acceptance, accept/decline pending/errors/success,503Retry and410expired.52 captures inspected across staff-invite-final report.json,accept-report.json,read-report.json,guest-report.json,legal-report.json. All responses intercepted; no real invitations/terms/member writes. Customer read recovery passed four variants:503retains locked draft,403hides cached identity,200Retry restores draft;27 customer-detail tests pass. Customer detail route remains in progress for final remaining states. Website33/55done22remaining;app5/65done60remaining. No commits.

### 2026-11-08 — Customer detail visual scope closed

ORG048: English390/1280 light/dark four-tab/private+shared matrix32captures, saved-card/request lifecycle24captures, invitations/history16captures, editor pending/error/success12captures,503/403/read retry8captures plus earlier rebooking/focus/keyboard evidence. See customer-closeout reports. APP048 customer variant: native-customer-closeout/review.txt, customer-native-exact and customer-shared-native-exact capture sets; all tabs light/dark, QR503Retry, card definite failures, shared/pending/history layouts, inline422draft retention→local200retry. No business writes forwarded, native fixtures removed/light restored. Other APP048 record kinds remain open. Website34/55done21remaining;app5/65done60remaining. Visual-only scope excludes real backend/provider/delivery/Android acceptance. No commits.

### 2026-11-09 — Operations visual closeout

ORG021–025 visually accepted normal-text English390/1280 light/dark. operations-closeout/final-evidence-index.json records130 inspected contact sheets,20/20 initial retry checks,4/4 reminder save/guard checks,4/4 corrected date bounds and final active desktop tooltip. Fixes:RetentionPage aggregate dirty/pending guard, WorkerEarnings phone filters, RecoveryReport themed chart text. Synthetic contexts only,no business writes or backend authorization claim. Reminder regressions2/2 pass,combined app-link suite6/6 and build pass. Website42/55done13remaining;app5/65done60remaining. No commits.

### Worker payment forms and calendar recovery — 2026-11-09

Worker payment amount/tip/fee/note fields and method selectors now expose accessible names. The payment-note instruction is persistent wrapping help rather than a clipped placeholder. Keep link is disabled while cancellation is pending.32 website captures cover read failures/Retry, cash and external-card fee modes, invalid tips and reachable footers at390/1280 light/dark; all inspected, no overflow and invalid tip submission disabled4/4.7 worker-payment regressions and TypeScript pass. Calendar appointment/class focus returns8/8; footer reached at phone size. Evidence:worker-payment-final/report.json and worker-calendar-final/report.json. APIs were fully intercepted; no payment submitted. Worker routes remain in progress for remaining mutation/status variants; no new full-route claims.

### Reconciliation and transactions recovery — 2026-11-09

Native reconciliation now retains open drafts after temporary panel/preview failures, locks submission and exposes in-sheet Retry. Access-denied previews hide cached amounts. Native Transactions hides cached rows and disables their navigation/pagination after access denial. The website keeps its reconciliation dialog visible during transient parent failures; its parent already retained the field values, so this corrects visibility/recovery rather than a proven website value-loss bug. In-dialog error spacing is compact and duplicate Retry blocks are removed.

Website final validation:52/52 browser assertions,20 captures across390/1280 light/dark, zero writes/errors/overflow; representative full captures inspected.18 reconciliation-related tests and production build pass (existing chunk/import warnings remain). Native full check929/929 with TypeScript/lint passes; native financial-page simulator matrix is queued and not signed off. Evidence: `reconciliation-read-recovery/review.txt` and `native-evidence-audit/financial-recovery-implementation.md`. The reload-interrupted browser attempt is excluded. No commits or real financial mutations.

### 2026-11-09 — Website operations retained-read recovery

Day-closure cancellation and replacement dialogs now use raw `usePaginatedQuery.readError` rather than its intentionally masked retained-page presentation. The browser exposed this distinction after mocked tests initially missed it; regression tests now execute the real pagination hook. Reminder settings propagate the same error into row editors and direct mutation guards, retaining interval drafts through503. One page-level recovery message replaces duplicate pagination errors; existing page counts/busy behavior remain.

Final browser matrix:112 passing checks/36 captures,390/1280 light/dark,zero writes/page errors. Retained503 blocks submits and preserves selections; Retry unlocks unchanged drafts; denied403 hides affected content. Reminder leave/Keep editing retains45-day draft. Exit-animation and ambiguous-selector diagnostic runs excluded. Evidence: `operations-read-recovery/review.txt` and three final reports. Website61 pagination regressions/typecheck and production build pass (known chunk/import warnings). Native936-test check passes; native operations simulator work remains separate. No commits.

### 2026-11-09 — APP-024 day closure normal-phone closeout
Completed the remaining actual branch/worker/date Done, reason entry and dirty-leave Keep/Discard controls, plus restricted-viewer history in light/dark.13 final supplement captures inspected; viewer callbacks show no cancellation action and0 writes. Earlier complete operations matrix covers close/cancel pending422/local200, initial/empty,503Retry,403 cached hiding and lower footers. No new business writes or product source changes. Evidence `2026/11/09/01a1c1bf-be7c-7e13-96f9-aa4307ee5d42/day-closure-final/review.txt` plus old `native-operations-recovery/progress.txt`. Failed static label, unsupported decimal-point coordinates, absent software-keyboard dismissal, overwritten selector fixture and incorrect owner/viewer fixture attempts explicitly excluded. Real authorization/persistence/scheduling,tablet/locales and keyboard platform extensions remain separate. Normal text; no commits.

### 2026-11-09 — Worker new-booking delayed-storage safety
A worker booking could finish preparing its local retry key after the user, worker, workspace mode, permissions or screen changed, then submit under the new context. Five rendered regressions reproduced the unwanted POST. Creation now binds asynchronous preparation and response handling to the original mounted actor/access generation; returning to the same account after an intervening account change does not revive it. Recovery and Start outcomes use the same guards. The pending request key is preserved for later reconciliation.
The editable form locks immediately while local storage prepares; a definite local-storage failure restores the selected service/customer without sending a request.12 focused tests pass, including returning-account, branch revocation and duplicate stale-handler cases; TypeScript/focused lint/diff check clean. Runtime acceptance for APP037 is still in progress. No live booking/payment writes, no commits. Source: `src/app/my-bookings/new.tsx`; tests `scripts/worker-booking-session.test.mjs`.

- 2026-11-09: APP-037 worker New booking visually complete in scoped English normal-text iPhone light/dark. Includes searchable choices, walk-in/phone, new/existing customer, outside-hours reason, restore/storage errors, pending/rejected/uncertain retry and created/start panels. Fixed a stale asynchronous write after account/worker/permission changes; 12 focused tests pass. Evidence `worker-new-final/{report.json,choices/report.json,storage/report.json}` plus previous actual keyboard/dirty controls. Synthetic booking/status responses only, no real business writes; transient native Refreshing frame excluded. Nothing committed.

- 2026-11-09: APP-062 Worker earnings visually complete for English normal-text iPhone light/dark. Verified populated mixed-currency/long-name/zero rows, both report tabs/final columns, help, filters, pending/empty/503 Retry/403, date/export locks, CSV data and actual native share preview/Cancel. Actual selectors/date Done also pass both themes. Evidence `earnings-final-corrected`; all responses synthetic, no business writes or external sharing. Nothing committed.

- 2026-11-09: APP-038 My calendar and APP-039 My day visually complete in scoped English normal-text iPhone light/dark. Verified populated/empty/search/grouped class, lead-only actions, retained503 Retry/403 hiding, schedule failure, pending/rejected Start/Complete/late arrival, no-show policy refresh/Retry and complete lower controls. Evidence `worker-read-final-corrected` plus earlier actual calendar/card/no-show gestures. Wrong-mode and development Refreshing frames excluded. All booking/status writes locally rejected; no real business changes. Nothing committed.

- 2026-11-09: APP-008 Bookings visually complete in scoped English normal-text iPhone light/dark. Final58 inspected captures cover cancellation/no-show review and complete footers, retained typed reason across503, policy Retry,403 cached hiding, all calendar read-source failures with visible populated cards, and changed-version refresh. Existing list/filter/status/pagination/layout checks retained. Evidence `management-bookings-final` and subreports. Pure local reads, no real cancellation/status/payment writes. Nothing committed.

- 2026-11-09: APP-005 New booking visually complete in scoped English normal-text iPhone light/dark. Final66 inspected frames cover appointment/review, extras/availability errors, empty slots, closing override, payment/deposit review, sticky footer, pay-later pending/rejected/uncertain same-key retry and local detail destination. Evidence `management-new-final` and success subreport. Payment-recording writes explicitly blocked; no payment/provider success simulated or live business changes. Nothing committed.

- 2026-11-09: APP-004 Booking detail/extras/management visuals complete at scoped English normal-text iPhone light/dark: baseline/read recovery403, selected extras, expanded long audit history, cancellation outcome, extra empty/503/pending422/closing override warnings and full footers. Actual whole-row navigation/history expansion pass. Evidence `booking-detail-final` (42+28+6 final frames plus actual gestures). Shared financial acceptance still follows APP-006; route remains In progress until that closes. No real business/payment changes, nothing committed.

- 2026-11-09: Fixed two stale-access read gaps found during visual closeout. BranchEditor immediately withholds cached details and disables the read when the current branch scope excludes its ID (2 rendered regressions;16 focused tests pass). My day now keys authoritative booking reads on sorted current worker branch IDs and permissions, so an access change cannot reuse the old cached card set (2 rendered cache regressions;14 focused tests pass). No guessed local booking filter was added; the backend remains authoritative. TypeScript/lint/diff checks pass; nothing committed.

- 2026-11-09: APP-004 Booking detail now visually complete after shared financial dependency APP-006 passed. Evidence combines `booking-detail-final`, APP-008 management dialogs and `financial-completion/payments-review.txt`. Populated payment history/record/request/charge/refund recovery and actual keyboard/Review/Back accepted; no payment success or live financial mutation simulated. Nothing committed.

### 2026-11-09 — Final route-pass regression checkpoint

Current app source passes `npm run check`: TypeScript, full lint and1020/1020 tests. The five old ServiceBranches tests were updated only for the newly used Axios/React mock exports; original lifecycle assertions remain. Five new read-recovery regressions include a branch lookup failing while service preflight is held, proving the current read guard rejects the later write. Website focused service-access49, pagination63, gallery/upload and localization suites plus production build pass; build retains existing chunk/import warnings. Both repositories pass `git diff --check`. Runtime closeout rows remain authoritative; this checkpoint alone does not close a route.

Dedicated root QA simulator cleanup verified fixture absent, user null, English light theme, system text unchanged at its standard `large` category. Temporary in-memory fixtures removed by restarting only that review app; owner devices and real sessions untouched. Other QA-device cleanup remains with each route owner. No staging or commits.

### Branch editor and creation visual closeout — 2026-11-09

- Completed the scoped normal-text English iPhone light/dark pass for APP-009/010, comparing existing web branch Details, Policies, Hours, Workers, Services, Reviews and Translations workflows. Earlier accepted read-error, permission, removal and translation evidence is reused; this pass completes the pending local configuration lifecycle and real native-control gates.
- Fixed a confirmed branch-scope gap: a cached branch was still visible after the current branch scope excluded it. BranchEditor now immediately hides that cached form and disables the protected read; two rendered regressions cover removal/restoration. No local policy guess was added.
- Verified shared Details/Policies draft save, branch creation, split opening hours, worker assignment/removal, worker weekly hours, dated exceptions, service attachment/deactivation/restoration and branch-specific settings with pending, rejected and locally saved responses. Uncertain creation blocks duplicate submission and offers Branches recovery; failed policy-default reads withhold creation until Retry succeeds.
- Verified actual branch-name typing, native Keep editing/Discard navigation and time-picker Done in both themes. The dark keyboard was visibly open; light initial typing used hardware keyboard, so that screenshot is not claimed as a visible software-keyboard check. Created View details and Add photos handoffs reach the correct synthetic branch editor/gallery; shared gallery lifecycle is covered by APP-045.
- Evidence: `branch-editor-final` under the 2026-11-09 visualization root. Configuration writes were intercepted locally; no real branches, schedules, services, bookings or payments changed. Fixture duplicate-key warnings and transient blue development Refreshing headers were excluded/superseded by clean replays. This closes only the documented English, normal-text, iPhone light/dark visual scope.

- Shared WorkerSchedules Calendar and annual Feb 29, 2028 exception form, full footer and native date-picker Done verified in both themes: `branch-editor-final/worker-controls/report.json` (22 clean frames, two dismissal assertions). Reused for APP-055. Earlier stale native-alert replay was excluded; final dedicated-QA reset and explicit fixture teardown produced clean captures.


### Current visual checklist complete — 2026-11-09

All55 organization-website routes and65 organization-app routes, including documented aliases/handoffs, are visually done in the defined scope. Website: English390/1280 light/dark. App: English normal-text iPhone portrait light/dark. Nested tabs/dialogs and listed read/recovery/permission/keyboard states have exact evidence, with shared implementations explicitly identified. APP048 closes only after canonical branch/service/customer dependencies. Final service child-read fix independently inspected; shared worker Calendar/annual Feb29/date Done supplement independently inspected after alert-obscured diagnostic frames were excluded.

Final app `npm run check`: TypeScript, lint and1020/1020 tests pass. Website focused service-access49/pagination63/gallery/upload/localization checks and production build pass; existing chunk/import warnings remain. Both repos pass diff whitespace checks. No real financial success was simulated; financial mutations remained pending/rejected and historical reads synthetic where documented. No live business writes or owner-session changes. QA fixtures cleaned up. Nothing staged or committed.

This completes this visual pass, not full parity/production certification: real backend authorization/persistence, provider settlement/email/storage delivery, physical devices, Android, tablet/landscape, all locales/large text/screen-reader matrices remain separately scoped in PARITY.md and route-state worklists. Customer and superadmin websites are outside this organization-only closeout.

### 2026-11-09 — Independent review follow-up

Confirmed and fixed the organization website worker-save invalidation bug: saving a worker now invalidates the merged Team directory's `members` cache as well as `workers`. A regression executes the actual save-success callback with a real QueryClient, seeds all/workers/pending directory keys from the actual Team query definition and proves the changed profession reloads despite the five-minute freshness window. Team filters now use a full-width row below tabs at narrower desktop widths; the search field has room for its complete name/email placeholder.

Customer and Superadmin shared pagers now show an explicit failed-page alert and Retry, with current query errors forwarded through their wrappers. Retry is guarded while busy; settled counts stay unchanged until success. Their compact container threshold is640px, matching OrgPlatform. Customer's previously omitted payment-response and session-refresh tests now run in `test:routes`, already invoked by CI. No authentication/provider behavior changed.

Checks: organization build, account-settings95 and pagination63; Customer build, route/payment/session29 and localization8; Superadmin build and23 tests all pass. Twelve isolated browser captures at390/1280 light/dark verify full Team search text, no page overflow and one-line pager navigation with working retry. Pager captures mount the actual shared components (Customer with its real i18n provider), not a claim that every Customer/Superadmin route was visually re-audited. Earlier fixture-only React DOM import and missing-provider attempts excluded. Evidence `review-followups/report.json`.

Team's combined read remains atomic intentionally: initial failure shows one directory error; subsequent failures retain the successful page through usePaginatedQuery. Splitting reads without paired page snapshots would risk mixed-page results and unstable counts. Lopsided All pages remain an existing API limitation with an honest per-page summary; no global unified directory/unique-total endpoint was introduced. Large existing working trees left intact for later logical commits; no staging or commits. OrgApp product source untouched in this follow-up.

### 2026-11-09 — Customer duplicate read errors corrected

Confirmed duplicate failure/retry presentation after a successful page had established pager metadata. Customer SettledPagination now supports an explicit list-owned error: it suppresses only its duplicate alert, preserving the last settled page/count and navigation/retry routing. BookingList and VisitPackPlanner retain one local error/retry. Waitlist choices, offers and requests each render their error beside the affected section; the old shared query-error list is removed, while independent mutation errors remain. Retry buttons use the existing product styling and refuse repeats while fetching.

Six new rendered regressions cover five list/query paths and retained pagination; normal route suite now35/35. Customer production build, localization8 and trusted-login17 pass. Isolated browser runs of the actual components with QueryClient/I18n/Router providers cover20 cases (five query paths ×390/1280 ×light/dark), each asserting exactly one alert/Retry and successful recovery. Real APIs and all writes intercepted; no accounts/bookings/waitlist data changed. Evidence `customer-error-dedup/report.json`. Initial fixture provider-module identity mismatch is excluded; final runs use the same versioned provider module as the app. This does not certify full Customer routes or backend authorization.

Other review notes: Team search is already corrected in the prior accepted1280px captures (582px input vs242px required placeholder space); no new Team source change was needed. Atomic merged Team reads deliberately preserve the previous successful page on transient failures; initial loading cannot show a complete directory if either required endpoint fails. Uneven All pages remain an API limitation. Superadmin is English-only throughout, so no isolated pseudo-localization layer was added for its pager. Logical splitting of the existing large changeset remains a commit-preparation task; nothing staged/committed. OrgApp product source untouched.


### 2026-11-09 — Review findings confirmed and corrected

Confirmed and fixed: organization Email settings width; stuck waitlist uncertain-write recovery on web/native; last-successful-page navigation in Customer/Superadmin; desktop Upcoming row density; missing reviewed en/es/ru strings; initial Superadmin catalog Retry; empty Customer offers footer; native paginated organization keys; invalid category colors and blocked refresh recovery; quick-customer contact keyboards; compact pager spoken page label; inactive-role cache contamination; and the disabled gallery observer's missing query function.

Legacy unowned enrollment payment/refund requests now have an explicit, permission-scoped recovery dialog. It fetches current enrollment history, requires review consent, and preserves the original operation key/payload before deleting the legacy copy. Restoring is local metadata only and makes no payment/refund API call. Failed reads, changed access and storage failures do not silently discard requests. Separate existing payment/refund forms still require explicit review/submission.

Waitlist recovery requires a successful fresh list read before clearing uncertain row controllers. Failed reads retain the lock; successful reads preserve scoped filters/page and never replay the write. Browser cancel checks passed at390/1280 in both themes; native remove/link passed in both themes. All writes were intercepted fixtures; no real business or financial mutation was submitted.

The reported iOS double keyboard inset was not reproduced before the fix. Removed redundant automatic ScrollView keyboard inset while retaining KeyboardAvoidingView. Actual software-keyboard checks passed in a shared Screen invitation form and category Sheet, at normal text on the isolated iPhone simulator. This does not establish Android, physical-device or every form acceptance. Added regressions for the keyboard configuration, pager recovery, role keys, category input, contact keyboards, translations, waitlist recovery and legacy storage recovery.

Verification: OrgApp typecheck/lint and1027/1027 tests; OrgPlatform production build and every test script; Customer production build and every test script (routes38); Superadmin production build,26 tests and security headers1. Visual component/route fixtures cover Email and Dashboard8 cases, legacy recovery4 cases with zero financial calls, pager recovery8 cases plus Team4 cases, web waitlist4 cases and native waitlist4 cases. Evidence: audit-confirmation/{web-report,legacy-report,web-waitlist-report,native-waitlist-report}.json and audit-pager-recovery/report.json under the2026/11/09 review evidence directory.

Excluded failed fixture setup attempts (provider identity mismatch, missing PATCH interception, wrong navigation selector) from acceptance. Dedicated QA fixture removed after checks; owner devices/sessions untouched. Existing scoped55/55 web and65/65 native visual counts are unchanged; broader acceptance remains separate. Global casing preferences and splitting the large changeset remain design/commit preparation decisions. Nothing staged or committed.
