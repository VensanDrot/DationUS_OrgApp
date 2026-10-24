# Native Org parity — implementation and acceptance

## Enrollment read failure and recovery — 2026-10-19 (uncommitted)

- Found and fixed a website reservation gap: pending/failed enrollment reads were shown as no eligible enrollments, and a cached selection could remain actionable after a failed refresh. Selection and reservation now require a successful settled query; loading, genuine empty and error states are distinct. Retry is explicit. Added four regression cases to the existing CI pagination test command (loading, refresh, failed refresh, eligible recovery).
- Matched the native enrollment error panel to the website's danger panel, warning icon, connection guidance and retry. Native refresh now shows loading rather than stale empty guidance. Existing backend reservation validation remains authoritative.
- Temporarily directed only enrollment GETs to a nonexistent local route. Website and iPhone showed settled error, disabled selection/reservation, and no false empty guidance. Native Retry visibly returned to loading. Removed all fault routes/query keys and observed both interfaces recover to the genuine empty course state. No booking/payment writes. Evidence: `/tmp/enrollment-error-phone.png`, `/tmp/enrollment-error-website.png`.
- At maximum iPhone text size 11, verified wrapped sheet title and scrolling to Cancel/disabled Reserve spot. Restored text size 3 and closed the inspector. This is a reachability check, not exhaustive large-text visual acceptance.
- Final app TypeScript/lint and all 569 tests pass. Website build and all 10 tests in test:pagination pass, including the four new regressions; existing bundle-size warning remains. Whitespace checks pass. Nothing staged or committed.
- Remaining full-page/device/state comparisons, membership-specific empty state, payment/refund interruptions and provider failures, delivery states and Android runtime are still open. This pass does not establish full parity.

## Genuine empty course enrollment — 2026-10-19 (uncommitted)

- Created a clearly labelled private, zero-price local QA program, QA Parity — empty enrollments (`01a1567d-cd11-749c-8a71-5e3de4fca686`), assigned to Dation Branch / Ava Morgan. Its one-session course is November 3 at 3:00 PM branch time, session `01a1567f-f336-73ec-beec-6dbf50a46d8e`. No enrollment, attendee or payment was created. The private fixture remains for repeatable checks.
- Compared the genuine zero-eligible-enrollment reservation state on the website and iPhone simulator. Both show No eligible active enrollments, course activation guidance and disabled Reserve spot. Native confirmation does not enable reservation without an enrollment.
- Matched the website's amber bordered guidance panel and light/dark colors in ClassManagement. Verified both themes in the simulator and restored light. Evidence: `/tmp/enrollment-empty-phone.png`, `/tmp/enrollment-empty-dark-phone.png`, `/tmp/enrollment-empty-website.png`.
- TypeScript, lint and all 569 app tests pass; diff whitespace validation passes. Nothing staged or committed.
- This closes the genuine empty course enrollment check on standard-size iPhone. It does not close membership-specific empty acceptance, broader tablet/large-text/Android coverage, financial failure/interruption or delivery-state acceptance. Full app-wide parity remains open.

## Populated recovery and invalidated availability — 2026-10-19 (uncommitted)

- Temporarily assigned the existing private, zero-price QA Parity — private catalog 01 service to Dation Branch and assigned Ava Morgan for local QA. Visibility stayed Private. Used the existing November 1 QA Parity Follow-up booking; no booking was moved, no offer sent, no customer agreement submitted and no payment changed.
- Website and iPhone agree: November 1 has no replacement slots; November 2 offers Ava Morgan and 35 times from 9:00 AM through 5:30 PM. Verified the selected 10:15 AM branch-local summary, initially disabled Reschedule, enabling it by checking agreement, and clearing agreement/disabling it again when changing time. This closes the previously open populated picker and selected-slot summary acceptance for standard-size iPhone.
- Matched unselected picker prompts to website: Choose worker / Choose an available time. Shared OptionPicker keeps its prior fallback elsewhere.
- Fixed stale recovery actions after failed availability refresh in both app and website. Previously cached slot data could keep offer/reschedule controls actionable after a refresh error. Both now hide the selected-slot actions on an error; native submission guard also refuses the stale slot. Added two regression tests for failed-refresh rejection and normal available actions.
- Deactivated the temporary QA branch assignment afterward (now Inactive rather than Not added; worker configuration is retained by the product for repeatability). Observed both already-open dialogs transition from populated selections to the actual service-unavailable error with no offer/reschedule actions. No synthetic API responses were used.
- TypeScript/lint, all 569 app tests and website build pass; whitespace checks pass. Website build retains its existing large-chunk warning. Evidence: `/tmp/recovery-populated-phone.png`, `/tmp/recovery-populated-website.png`. Nothing committed or staged.
- Successful offer delivery/rescheduling, larger-text/tablet/Android recovery acceptance, and unrelated enrollment/payment-failure/delivery-state checks remain open. This is not full app-wide parity.


## Recovery appointment context and date bounds — 2026-10-19 (uncommitted)

- Compared the existing QA Parity Follow-up November 1 appointment (Dation Branch / Browser Worker) through the website and iPhone recovery filters. Both return the same affected booking and the genuine “Service is not active at this branch” replacement error; no appointment, service activation, offer or payment was submitted.
- Matched the replacement dialog's customer/service subtitle and soft current-appointment panel with full branch-local date, time and separate worker. Added the website's separated selected worker/date/time summary before offer/reschedule actions. Locked date/worker/time controls while a submission is pending.
- Added branch-local today bounds to affected/replacement date controls, matching the website. Verified the replacement calendar in the iPhone simulator disables October 1–18 and allows October 19 onward, while preserving the November 1 selection.
- TypeScript, lint, all 567 tests and diff whitespace validation pass. Verified settled light/dark error presentation and restored light theme. Evidence: `/tmp/recovery-current-appointment-phone.png`, `/tmp/recovery-error-dark-phone.png`. No staging or commits.
- Populated replacement choices and the new selected-slot summary still need runtime acceptance with an eligible active service; this existing private QA service is inactive. Remaining enrollment, delivery, financial-failure/interruption, tablet/large-text and Android checks are not closed by this pass.


## Populated waitlist and matching disclosure — 2026-10-19 (uncommitted)

- Created one local QA waitlist request through the website for the existing QA Parity Follow-up customer, Dation Branch / Haircut, October 19. Automatic offers remained unchecked; no booking or payment was created. The labelled request remains available for repeatable comparison.
- Compared its customer/service label and branch-local start/end dates on website and iPhone. Matched the enclosing list panel, inset request card, start-aligned removal action and separated brand-colored disclosure. Disclosure now animates with the existing CollapsibleContent and exposes expanded accessibility state.
- Fixed ineffective search in native matching-booking and class-session choices: these endpoints do not consume search text, and the website marks these pickers non-searchable. Added optional searchable=false to Choice while retaining search by default elsewhere. Regression covers immediate loading without a search field versus the normal minimum-search gate.
- iPhone verified populated light/dark request, expand/collapse, actual empty matching picker, Close, and disabled Mark booked without selection. Website reports the same empty match result. Evidence: `/tmp/waitlist-populated-dark-final.png`, `/tmp/waitlist-website-final.png`. This verifies empty matching choices, not successful matching/submission or automatic-offer delivery.
- TypeScript/lint and all 567 tests pass; diff whitespace check passes. Nothing committed or staged.
- Attention empty acceptance remains open: its website filters omit zero-count categories, and Luxe has outstanding refund/closure work. No real outstanding work was resolved to fabricate an empty queue. Remaining populated recovery, eligible-enrollment empty state, payment/refund failure/interruption, Android and broader device/state checks remain open.

## Dashboard header/help and error-theme follow-up — 2026-10-19 (uncommitted)

- At enlarged text, the workspace header puts its full title and organization on a separate row above the controls; normal-size layout is unchanged. Page headings use a smaller base size while retaining system scaling. Verified Dashboard no longer truncates to D… in the iPhone simulator at text size 11.
- Enlarged Sheet titles now scroll with their content, leaving a compact pinned Close control. The long Booked appointment value heading wraps at word boundaries; the complete explanation is reachable by scrolling. Verified light/dark presentation, scrolling and dismissal at maximum text. Standard-size sheets retain the original header. Evidence: `/tmp/dashboard-help-large-final.png`.
- Completed settled read-failure checks for Overview, Operations and Team & services in both light and dark iPhone themes. Verified retry returns to loading and then the same error while the endpoint remains unavailable. Used temporary nonexistent dashboard GET routes, then removed every fault route/query key. Real Overview and Team & services data recovered after restoration/reload. No business writes or payment actions. Evidence: `/tmp/dashboard-team-error-light.png`.
- TypeScript, lint, all 566 tests and diff whitespace validation pass. Sheet regression covers the enlarged scrollable title and existing deferred/busy dismissal behavior. Restored iPhone light theme and original text size 3. No staging or commits.
- This closes the named iPhone header/help and settled error/theme checks from the previous entry. It does not assert Android verification, every tablet/text/locale combination, or full app-wide parity. Earlier unrelated acceptance gaps remain open.

## Dashboard large-text controls and failure handling — 2026-10-18 (uncommitted)

- Fixed the iOS calendar clipping its last weekday/navigation at maximum accessibility text: enlarged text uses the bounded native wheel picker; normal text retains the inline calendar. Verified light/dark picker presentation and selected October 19: both performance bounds updated, presets deselected and the result changed to one booking/$20.90. Week reset the custom dates.
- Segmented controls stack at enlarged text instead of splitting Activity/Cumulative into narrow columns. Chart date navigation reserves a full-width date row at enlarged text, avoiding a split year. Verified Cumulative selection, Previous changing October 31 to October 30, and View data exposing the dated amounts in the iPhone simulator at text size 11. Screenshot: `/tmp/dashboard-large-text-chart.png`; picker: `/tmp/dashboard-large-text-date-dark.png`.
- Matched the website QueryState error presentation: danger panel/icon, localized dashboard failure title, connection guidance and secondary retry; suppress duplicate branch errors when the dashboard already failed. Temporarily used nonexistent read-only dashboard routes to verify Overview/Operations error rendering and retry returning through loading to failure. Restoring real routes recovered data on reload. All temporary routes/query keys were removed; no business records changed.
- Opened/dismissed metric help at maximum text. Long help titles still wrap heavily, and the shared header truncates its title at that extreme setting; this is not a claim of flawless maximum-text layout. Restored iPhone text size 3 and light theme. Prior iPad checks remain recorded below.
- Validation: TypeScript, lint, all 566 tests, and whitespace checks pass. Added native-picker and stacked-selection regressions, retained normal-size highlight motion tests. No commits.
- Still open: exhaustive tab × theme × empty/error runtime matrix (including settled Team & services failure), long help/header polish at maximum text, and Android runtime verification. Earlier app-wide gaps remain open; these checks do not close full app parity.

## Dashboard portrait grids and accessibility pass — 2026-10-18 (uncommitted)

- Compared the live Operations website and its responsive source with the iPad/iPhone simulators. Fixed portrait performance metrics wrapping 3+1: metrics now use at most two columns below the wide breakpoint, and worker/service panels stack there, matching the website. Large text can reduce columns further.
- Operations now uses three status columns below the wide breakpoint (two on the phone, fewer when required by enlarged text), bordered cells and a separated heading. Booked value occupies the full final row below the wide breakpoint, matching the website; the wide seven-column mode remains.
- Verified portrait iPad performance controls, two-by-two summary, stacked worker/service panels; populated and empty Operations in dark theme; empty service activity for Luxe SoHo; and phone Operations cell borders/wrapping. Inspected maximum simulator text size (11): performance controls stacked, tabs remained horizontally navigable, and populated worker/service rows wrapped readably. Restored iPad text size 5, light theme, All branches and landscape orientation. No business records changed.
- Evidence: `/tmp/dashboard-portrait-operations-dark.png`, `/tmp/dashboard-phone-status-grid.png`. TypeScript, lint, all 564 app tests and diff whitespace check pass. No staging or commits.
- This is not full dashboard or app-wide acceptance: maximum-text chart/help/date-picker states and the complete theme/empty/error matrix still need runtime checks; Android remains unverified. Earlier open app-wide states remain open.


## Dashboard controls and wide layout — 2026-10-18 (uncommitted)

- Closed the performance-control difference: Week/Month preset plus always-visible From/To, blank date placeholders for presets, first chosen date initializes both ends, and selecting a preset clears dates. Performance dates are separate from Overview dates; native calendar bounds prevent reversed ranges and the existing one-year validation remains.
- Closed the wide Operations composition difference: booked value participates as the seventh metric; at standard text size the landscape iPad shows all seven columns plus upcoming appointments and cancellation panels side by side. Enlarged text retains adaptive wrapping/stacking.
- Compared the authenticated website controls/data with the simulator. On iPhone selected October 12 in From, verified both bounds became October 12, presets deselected, zero bookings/no-service-activity appeared, and Week cleared both dates and restored the weekly three bookings. On landscape iPad inspected horizontal date controls and the seven-column Operations/side-by-side layout. Restored the original text-size setting (5) after checking standard size (3). No business writes.
- Evidence: `/tmp/dashboard-controls-ipad-final.png`, `/tmp/dashboard-operations-wide-final.png`. TypeScript, lint and all 549 app tests pass; diff whitespace check passes. No staging or commits.
- This closes the named date-control and wide-composition gaps from the preceding entries. Full dashboard device/state acceptance still includes portrait tablet, maximum accessibility text, complete theme/empty-state matrix and Android; remaining app-wide gaps are unchanged.


## Dashboard Team & services — 2026-10-18 (uncommitted)

- Matched performance summary grouping, metric icons/help, zero monetary values, inline previous-period comparisons and completed-count detail. Screen readers retain the signed change even when the visual treatment uses a direction arrow.
- Matched total worker utilization, compact booked/scheduled hours, eight-worker ranking, row separators/progress bars, service ranks, booking/completion counts and date-range explanation. Added English, Spanish and Russian strings and website-style empty-state explanations.
- Added wide Operations panel proportions and made upcoming appointment rows respond to their actual panel width. At the current enlarged iPad text setting the safe stacked layout remains; the side-by-side breakpoint still needs visual verification.
- Verified populated Week / All branches data against the authenticated website, then inspected the revised metrics and rankings in iPhone 18 Pro and landscape iPad Pro simulators. Opened and dismissed Booked value help; its dates were correct. Captures: `/tmp/dashboard-team-ipad.png`, `/tmp/dashboard-team-phone.png`, `/tmp/dashboard-team-phone-ranking.png`.
- Validation: app typecheck and all 549 tests passed. Removed the unused RowLink import reported by lint; final lint rerun recorded separately. The refresh regression fixture now includes the required summary.current shape.
- Still open: performance date controls differ (website always shows From/To beside its preset); widest Operations status/value composition and side-by-side panels; dashboard empty states after these changes, portrait tablet, maximum text, theme matrix and Android. Other acceptance gaps below remain open. No business records changed, no staging or commits.


## Dashboard appointment and Operations panels — 2026-10-18 (uncommitted)

- Compared authenticated website and native Dashboard Overview/Operations using the same Luxe data. Overview amounts agree: $40.90 booked, $121.90 paid, $42.62 business earnings, $33 refunded, $3.96 fees, $2.52 tips and the -$38.90 dispute adjustment.
- Matched upcoming appointment field ordering (date/branch, customer/service, worker/status), weekday formatting, green confirmed status, accessible arrow action and header calendar action. Phone rows stack; tablet rows use columns. Added the missing calendar icon and centered empty-state copy. Verified populated iPhone and iPad rows and Luxe SoHo empty state against the website. Evidence: `/tmp/dashboard-upcoming-phone.png`, `/tmp/dashboard-upcoming-ipad.png`, `/tmp/dashboard-empty-dark-ipad.png`.
- Grouped booking status counts into one panel and added the website's six status help controls and semantic dots, with English/Spanish/Russian explanations. Verified Pending explanation opens and closes on iPad. Empty booked value now displays $0.00 as on the website rather than a dash.
- Matched cancellation summary icon rows, right-aligned values and separated fee total. All-branch counts agree (10 cancelled, 1 no-show, 10 waived); Luxe SoHo has zero values. Evidence `/tmp/dashboard-operations-ipad.png`. Restored light theme and All branches; no business data changed.
- TypeScript/lint clean, all 549 app tests pass, diff whitespace check clean. Nothing staged or committed.
- This is scoped dashboard acceptance, not full parity: very-wide Operations panel composition, Team & services details, maximum-text/portrait variants, remaining route/state comparisons, Android and previously listed financial failure/interruption checks remain open.

## Review follow-up: Expo patches and notification queue — 2026-10-16 (uncommitted)

- Applied SDK-compatible Expo patches (Expo 57.0.30, Router 57.0.28 and related modules). `expo install --check` now passes; the guarded query-string/decoder compatibility patch still verifies without modification. TypeScript/lint and all 549 app tests pass.
- Refreshed local CocoaPods dependencies and rebuilt the unsigned iOS simulator Debug development app successfully. This pass verifies native compilation, not installation or a new device/runtime acceptance sweep.
- Replaced the backend lifetime event/receipt anti-join with a transactional pending queue. Event triggers enqueue atomically; notification insertion and removal from the queue commit together. Old pending events are retained through outages; completed work no longer accumulates receipts. Migration `20261016001000_staff_notification_queue` backfills unfinished history and clears old receipts. See backend `docs/STAFF_NOTIFICATION_QUEUE.md` for required worker-stop/migration/runtime-grants/restart order.
- Backend: 443 unit tests and all 636 integration tests pass on a fresh CI-named disposable database. Added checks for queue backfill, outage retention, business-write rollback and deletion cleanup; existing late-commit, concurrent-scanner and permission tests pass. Migration was applied only to disposable test databases, not Luxe's database.
- The first broader run used a reused database with an incompatible name and was not accepted as evidence; the final fresh CI-style run passes every suite. No unrelated website checks were rerun in this dependency/worker follow-up.
- App audit still reports two underlying toolchain advisories (braces and node-forge), affecting 19 dependency entries. Dependency alignment is not a clean vulnerability audit. No forced downgrades applied.
- Nothing staged or committed. Earlier visual/device/payment acceptance gaps remain open.

## Already-booked follow-up and attention queue — 2026-10-16 (uncommitted)

- Added a labelled zero-price future appointment for the existing isolated QA customer. Website and iPad both exclude that customer from Needs another booking and show the existing completed-visit card under Already booked. Selecting DEMO Playground shows No returning customers booked yet; All branches restores the card. Evidence `/tmp/followup-already-booked-ipad.png`. Fixture IDs including futureBooking are in `/tmp/parity-followup-fixture.json`.
- Restored the private QA service interval to Off after verification; zero REBOOKING_REMINDER messages exist for either fixture booking. The future zero-price QA appointment remains labelled for repeatable checks. No customer contacts, reminder consent or payments were added.
- Compared Needs attention all-items and Refund review filters: website/iPad agree on three refund-review rows and one unresolved closure. Added optional selected accessibility state to shared Button and used it on attention filters; simulator AX now exposes All actions and Refund review selection correctly. Centred tablet review actions vertically to match website. Evidence `/tmp/action-inbox-refunds-ipad.png`.
- Matched attention empty-state card, success icon and text styling in source. Empty attention runtime remains unverified because this organization has outstanding work; no refunds/closures were resolved merely to empty the queue.
- TypeScript/lint clean; all 549 tests pass and diff whitespace check passes. Nothing staged or committed. Broader route/state coverage, remaining delivery variants, empty attention acceptance, Android and payment/refund interruption/provider-failure acceptance remain open.

## Follow-up tablet layout and maximum text — 2026-10-16 (uncommitted)

- Compared the populated QA follow-up against the website at tablet width. Found native fields stacked inside the two-column card grid while the website pairs date fields and worker/reminder fields. Replaced the card's window-based fields wrapper with the existing measured-width ResponsiveGrid; View customer now aligns to the start as on the website.
- iPad landscape at default text size 3 now shows the paired fields. At maximum text size 11, the card expands and fields stack; portrait worker name, reminder badge and customer action remain readable with no clipping. Evidence `/tmp/followup-tablet-columns.png` and `/tmp/followup-tablet-max-text.png`. This closes these specific tablet states, not the whole tablet matrix.
- Restored original iPad text size 5, landscape orientation and browser viewport. Restored the private QA service interval to Off; fixture still has zero payments and zero rebooking messages. Existing labelled zero-price fixture retained for future checks.
- TypeScript/lint clean; all 549 tests pass; diff whitespace check clean. Nothing staged or committed. Already-booked/delivery variants, other page/device/theme states, Android and financial failure/interruption acceptance remain open.

## Populated follow-up and reminder save acceptance — 2026-10-16 (uncommitted)

- Verified native reminder Saved acknowledgement after setting the isolated private QA service to 30 days and restoring Off. The service had zero bookings at this check. Evidence `/tmp/reminder-saved-phone.png`; supersedes the submitted-save gap in the previous entry.
- Created a labelled local zero-price completed QA booking and customer without contacts, linked account or reminder consent, using the existing private catalog 01 service. Temporarily set its interval to one day to compare the populated follow-up card. Fixture IDs are in `/tmp/parity-followup-fixture.json`; no payment success was simulated.
- Fixed native populated card differences: calendar icon and title weight; separate Last worker label/value; Reminder label with mail badge; View customer arrow. Verified matching October 10 last-visit and October 11 due dates, service/branch/worker text, Not opted in badge, light/dark iPhone layouts, and navigation to the correct QA customer. Evidence `/tmp/followup-populated-phone.png`, `/tmp/followup-populated-phone-dark.png`.
- Restored service interval to Off. Read-only cleanup verification confirms zero booking payments and zero REBOOKING_REMINDER outbox messages for this fixture. The labelled customer and zero-price booking remain for repeatable local QA; creation may appear in staff booking notifications.
- TypeScript/lint clean, all 549 tests pass, diff whitespace check clean. Nothing staged or committed. Remaining delivery-status variants, already-booked populated state, tablet/large-text/Android sweep and earlier payment/refund failure acceptance are not certified by this check.

## Reminder settings feedback — 2026-10-16 (uncommitted)

- Compared populated Rebooking reminders and Customer follow-up empty state with the organization website on iPhone. Service labels, reminder-off badges, consent guidance and interval help agree.
- Fixed native missing Saved acknowledgement: service rows retain identity across server interval updates so mutation success survives refetch; draft values follow the returned interval. Added polite Saved feedback and red accessible validation warning matching the website.
- Verified native/website 366-day input rejects with disabled Save and whole-number guidance; 365 enables Save; clearing restores Off and disabled Save. Cleared both unsaved drafts. Evidence `/tmp/reminder-validation-phone.png`. No intervals saved and no reminder delivery enabled; post-save acknowledgement still needs a submitted fixture check.
- TypeScript/lint clean; all 549 tests pass. Nothing committed or staged. Populated follow-up rows, delivery states, broader device/theme acceptance and previously documented financial failure checks remain open.

## Earnings and recovery reports — 2026-10-16 (uncommitted)

- Compared populated Worker earnings on iPhone against the website for September 17–October 16: net collected $315, tips $0, booking value $840; all Collections and tips and Visit activity row figures agree. Verified horizontal scrolling keeps worker names pinned while revealing the final columns. Evidence `/tmp/earnings-sticky-phone.png`.
- Aligned website date-picker bounds with the app and existing validation: at most 365 days between endpoints (366 inclusive calendar days). With To October 16, 2026, From October 15, 2025 is disabled and October 16 is enabled. Native validation now explicitly says up to 366 days, using existing translations. Evidence `/tmp/earnings-date-bound-website.png`. No report calculations or exports changed.
- Compared Recovery report on website and iPhone for 30 and 90 days: zero offers/acceptances, unavailable acceptance rate, empty-state guidance, booking-value definition and cohort disclaimer agree. Evidence `/tmp/recovery-report-phone.png`, `/tmp/recovery-report-website.png`. Populated recovery charts remain unverified because these periods contain no offers.
- App TypeScript/lint and all 549 tests pass; website build passes (existing bundle-size warning). No bookings, payments, refunds or exports submitted; no staging or commits.
- Full parity remains open: populated recovery and waitlist states, remaining page/state/device/theme/large-text coverage, empty eligible enrollments, submitted payment/refund interruptions and provider-failure acceptance, and Android runtime.

## Waitlist dates, closure review and recovery handoff — 2026-10-16 (uncommitted)

- Compared Waitlist empty list, Add to waitlist initial and selected-branch forms with the website on iPhone. Matched Choose customer/service/worker placeholders. Fixed native From date allowing past dates and Through date allowing dates before From; bounds now use the selected branch's current calendar date, matching the website. Existing submit validation remains.
- Runtime verified both calendars: on October 16, dates before October 16 are disabled; selecting October 20 advances both range endpoints; Through date disables October 19 and earlier. No waitlist request submitted. Evidence `/tmp/waitlist-end-date-bounds.png`.
- Compared populated Day closure history (DEMO Playground / Demo Alex September 27), two affected visit rows, actions and cancellation review. Moved the irreversible-action warning before closure details to match the website. iPhone visually verified and dismissed with Keep visits; no cancellation/refund submitted. Evidence `/tmp/closure-review-phone.png`.
- Followed Find replacement from that closure on app and website. Both preserve closure context, branch, worker and September 27 date and report No affected bookings. This verifies the context/empty-result handoff, not a populated replacement or submission.
- Final TypeScript and lint clean; all 549 tests pass; diff whitespace check passes.
- Full parity remains open: populated waitlist/matching/submission states, populated recovery replacement states, broader page/theme/large-text/tablet/Android coverage, genuine empty enrollment acceptance and payment/refund interruption/provider failures. Nothing committed or staged.

## Enrollment picker search and complete selection — 2026-10-16 (uncommitted)

- Fixed a functional gap found during the reservation comparison: native enrollment Search ignored its text, and course filtering occurred after transport pagination. The app now traverses all enrollment pages, filters active branch/service/course eligibility, then searches and paginates the complete selection. Later-page matches are not hidden behind apparently empty pages. Failed or inconsistent traversal remains an error, with Retry, rather than a false empty result.
- Added the website's No eligible active enrollments placeholder and enroll/activate guidance. Loading/error/no-eligible states disable selection; a stale selected enrollment cannot enable Reserve spot during refetch or after removal from the eligible set. Backend booking validation remains authoritative. No payments or bookings submitted.
- iPad simulator: searched course enrollments for Jamie and observed only Demo Jamie; membership no-match search shows No results found. Compared course balances (0 visits) and membership balance (8 visits) with the website. iPhone simulator: selected Enrollment QA and visually verified the full reservation summary, wrapped coverage explanation, confirmation and Cancel/Reserve controls; Cancel returned to unchanged 0/10 roster. Evidence `/tmp/enrollment-search-jamie.png`, `/tmp/enrollment-reservation-phone.png`.
- All 549 tests pass, TypeScript/lint clean. Regression cases cover a course match on a later page, failed/inconsistent page traversal, search-before-pagination, inactive/out-of-scope filtering. No commits or staging.
- Remaining: a genuinely empty eligible-enrollment fixture was not available among the inspected classes (both course and membership have eligible records), so the new no-eligible guidance is not runtime-certified. Full page/state/theme/large-text/Android coverage and financial interruption/provider-failure acceptance remain open. These checks do not certify full app parity.

## Class reservation forms — 2026-10-16 (uncommitted)

- Compared per-class and enrollment-covered Reserve attendee forms against the authenticated website. Native customer search now includes the API-provided email/phone fallback so similarly named customers are distinguishable. Matched localized available-spots wording, added explicit Cancel, and restored the website's explanation that per-class charges stay on the booking payment ledger.
- Covered enrollment choices now show remaining visits (including refunded-visit deductions) or unlimited visits, plus the selected customer's enrollment coverage explanation. Payment creation, capacity rules, enrollment eligibility and the native confirmation safeguard are unchanged.
- Verified iPad populated QA Parity roster reservation in portrait and landscape, search result contact details, selected customer, disabled submit before confirmation, and Cancel returning to unchanged 3/8 roster. Verified September 28 DEMO Styling foundations course enrollment choices and selected Demo Drew with 0 visits left against the website; cancelled without submitting a reservation. No bookings, payments, or emails created.
- Evidence: `/tmp/class-reserve-parity-ipad.png`, `/tmp/class-reserve-contact-results.png`, `/tmp/class-covered-reservation-ipad.png`, `/tmp/class-covered-reservation-website.png`. These are specific iPad default-text/light-theme checks, not all-device certification.
- Final TypeScript and lint clean; all 546 existing tests pass; diff whitespace check passes. Nothing committed or staged. Remaining full page/state/theme/phone/Android sweep, empty enrollment guidance, and submitted payment/refund failure/recovery acceptance are still open.

## Class move, picker accessibility and free roster labels — 2026-10-16 (uncommitted)

- Compared populated QA Parity roster class details/actions and Move one class form against the authenticated website. iPad simulator verified native date selection 14→15 October, selected-date persistence on Done, dirty-form discard confirmation, and return to unchanged October 14 class. No scheduling write or attendee email sent.
- Shared DateField now announces the selected date through accessibilityValue, uses the selected picker locale, wraps its iOS sheet in SheetPresence like TimeField, and shows the placeholder instead of today's date for invalid input. Date label can wrap without pushing out the calendar icon. Bounds and dismiss-event checks still pass. Exit lifecycle is covered by shared presence tests; no frame-by-frame animation certification.
- Shared TimeField no longer hard-codes English AM/PM. It formats the branch wall-clock value in the selected app locale. Simulator Spanish move form shows Fecha 14 oct 2026 and Hora 16:00, consistent with its 16:00–17:00 description; restored English afterwards. Tests cover English/Spanish/Russian, midnight/afternoon/late evening and invalid input. Evidence `/tmp/class-move-date-accessibility.png`, `/tmp/class-move-spanish-time.png`.
- Fixed contradictory unpaid/Paid roster copy in BOTH app and website for explicitly zero-price, zero-collected, unenrolled UNPAID bookings: now No payment due, without repeating unpaid. Explicit paid/refunded statuses and enrollment coverage keep existing behavior; no accounting or settlement logic changed. Verified all three genuine free fixture attendees on both surfaces. Evidence `/tmp/class-zero-due-website.png`, `/tmp/class-zero-due-simulator.png`.
- App TypeScript/lint clean and all 546 tests pass. Website build and all 14 localization tests pass; existing bundle-size warning remains. Nothing committed or staged. This closes these specific class/picker checks only; broader page/state/theme/Android sweep and submitted-payment/refund failure/recovery acceptance remain open.

## Live Dynamic Type and tablet saved-card acceptance — 2026-10-16 (uncommitted)

- Verified the real booking-only card on iPad: restriction text/badge present, no Make default action, other unrestricted cards retain their actions. Compared with the existing organization website account/payment panel. This closes the tablet booking-only row check, not all confirmation/payment flows.
- Reproduced live iOS Dynamic Type clipping: text size 3→7 changed glyphs while retaining stale line measurements. Earlier intrinsic-line-height workaround only looked correct after reload. Shared Label now applies iOS font size and line-height scaling together, honors opt-out and maximum multiplier, and avoids double native scaling. Android retains native automatic scaling; no Android runtime claim. Verified live 3→7 transition without reload.
- Customer saved-card rows and account panels now choose columns using text-adjusted available width. At maximum simulator text size 11, actions stack/wrap and account panels become full-width. Decorative customer avatar initials stay inside their fixed boxes. Verified iPad portrait saved-card/actions at sizes 3, 7 and 11, including light and dark at 11. Evidence `/tmp/ipad-cards-live-type-fixed.png`, `/tmp/ipad-cards-max-text-dark.png`, `/tmp/ipad-cards-max-text-light.png`. Device Hub touch drag successfully reached lower rows.
- Device Hub was changed during the following confirmation check and returned on Dashboard with different inspector settings. No card mutation or payment submitted. Do not count that confirmation check or landscape acceptance as complete.
- TypeScript/lint clean; all 543 tests pass, including iOS caps/opt-out and preserved Android native scaling. Nothing committed or staged. Full remaining page/state sweep, submitted-payment/refund interruptions, provider failures, taxable/tipped class scenarios and Android runtime remain open. Stripe tax test quota was exhausted in the preceding pass; no bypass applied.

## Card-brand artwork — 2026-10-16 (uncommitted)

- Added matching bundled brand icons to native saved-card rows and charge selectors, organization saved cards/selected-card summary/charge selector, and both customer-wallet card lists. Labels and last four digits remain visible and accessible; icons are decorative. Unknown/missing brands fall back to a generic card. Superadmin currently has no card-brand display surface; Stripe-rendered card entry remains provider-owned.
- Artwork is bundled locally with Apache-2.0 license and attribution; no runtime third-party image requests or new dependency. Supported artwork: Visa, Mastercard, Amex, Discover, Diners, JCB, UnionPay, Maestro, Elo.
- Verified iPhone selector (Visa/Mastercard, changing selection) and organization saved-card list in light/dark themes. Evidence: `/tmp/card-brand-selector.png`, `/tmp/card-brand-website.png`, `/tmp/card-brand-website-dark.png`. Customer-wallet integration passes build; populated wallet runtime not exercised in this pass.
- Native TypeScript/lint clean; all 542 tests pass. Organization and customer website builds pass. No payments submitted and no commit.

## Simulator recovery, provider quota and tablet accessibility — 2026-10-16 (uncommitted)

- Recovered simulator input with a clean development reload. Independently selected saved sandbox Visa 0341 in the existing unpaid QA appointment. Card picker works; the earlier automation blockage is no longer a request for user action.
- Charge preview exposed a real provider failure: Stripe Calculate Tax test-mode daily quota exhausted (provider reports 1000 calculations per 24 hours). No charge submitted. Added localized `STRIPE_TAX_RATE_LIMITED` (429) handling specifically around tax calculation; it never substitutes zero tax or bypasses calculation. Simulator shows clear retry-later explanation and disabled Charge card. Evidence `/tmp/tax-limit-simulator.png`. Backend build and all 443 unit tests pass; no full integration rerun in this pass.
- Verified prior Reduce Motion fix in simulator: toggling on/off with Visa 0341 selected leaves charge dialog open and selection unchanged. Restored Reduce Motion off. This supersedes the pending setting-transition check below.
- Found and fixed tablet large-text clipping affecting headings, button labels and metric captions. Shared Label uses intrinsic font line metrics when font scaling is above normal (unless scaling explicitly disabled); default typography retains website line-height tokens. Dashboard range max width scales with text size so Lifetime/Custom do not split into fragments. iPad portrait dashboard verified at text size 7, dark and light; restored text size 3 and original dark theme. Evidence `/tmp/ipad-dashboard-large-text-fixed.png`, `/tmp/ipad-dashboard-large-text-light.png`.
- All 540 native tests pass. No commit or staging. Provider decline and submitted-payment/refund interruption acceptance remains blocked by the tax quota for this service fixture; Android remains unavailable. Tablet saved-card and broader page/state coverage still remain open. Do not interpret this pass as complete parity or release certification.


## Current acceptance checklist — 2026-10-16 (uncommitted)

This checklist summarizes the current payment/accessibility pass. Older entries are a chronological work log; completed checks should not be reopened merely because an earlier entry listed them as pending. Broader page/state acceptance remains open.

| Area | Verified evidence | Still open |
| --- | --- | --- |
| Class cancellation/refund | Genuine $20 sandbox payment and completed refund; queued feedback, zero-balance UI; prior entry has ledger evidence | Provider decline/refund failure and interrupted payment/refund write in simulator; taxable/tipped class scenarios |
| Booking-only saved card | The completed checkout created a PAYMENT_CHECKOUT card restricted to booking `01a14260-63f3-730a-a549-8e0a77f60afe`. Read-only local query confirms that scope. Website and iPhone show Booking only, no Make default. Different appointment's charge picker exposes only the three unrestricted cards, excluding this fourth card. | Complete decline test using the existing sandbox card; tablet booking-only row verified in the live Dynamic Type pass above |
| Network errors | Paused local API with automatic resume safeguard. Card-link preflight timed out before any write; reproduced false uncertainty lockout, fixed it, and verified simulator now shows retryable Unable to load. Try again. API resumed. | Interrupt a submitted payment/refund and verify durable recovery; this read-only timeout does not certify write recovery |
| Accessibility/themes | iPhone booking-only removal confirmation readable at text size 7 in dark theme; light theme at default size also checked. No card removed. Text size restored to 3 and Reduce Motion restored off. Evidence `/tmp/booking-only-large-text-confirmation.png`, `/tmp/booking-only-light-confirmation.png`. | Full page/state coverage at large text, both themes, phone/tablet orientations |
| Android | No runtime acceptance in this pass; user confirms phone unavailable | Android simulator/device setup and full runtime checks |

- Fix: `CustomerTools` converts only failure of the read-only card-link preflight into a known-no-mutation error. A failed POST still retains uncertainty protection. Regression verifies no POST after failed GET, retry enabled, and POST failure blocks duplicate creation.
- Also fixed dialog state loss when Reduce Motion changes: SheetPresence now keeps a stable provider and editor identity while immediately clearing dismissed content without animation. Regression verifies identity preservation and no resurrection of dismissed dialogs. Post-fix simulator acceptance of that setting transition remains open because Device Hub selection/control became unreliable.
- TypeScript, configured lint and all 539 native tests pass. `/tmp/card-preflight-timeout-verified.txt` records simulator retry availability. Nothing committed or staged.
- Device Hub automation could open the charge-card selector but could not reliably select a row; user asked to try selecting sandbox card 0341 without charging, to distinguish control failure from a UI bug. Do not count the decline flow as completed.
- Full visual parity is **not certified**. Remaining cross-device checks and financial failure paths above must be completed; prior source/render tests are not substitutes for simulator acceptance.


## Genuine class refund simulator acceptance — 2026-10-15 (uncommitted)

- User completed the fresh $20 Stripe sandbox checkout for the October 19 DEMO Small-group stretch fixture, then submitted the prepared cancellation/refund in the iPhone simulator with attendee email disabled. Both website and app showed the paid attendee and checked Refund 1 Stripe payment control before the reason field. Evidence: `/tmp/class-refundable-phone.png`, `/tmp/class-refundable-web.png`, `/tmp/class-refund-ready.png`.
- Native cancellation reported one queued refund, zero completed and zero failed immediately. Provider reconciliation then completed: read-only local ledger verification showed one SUCCEEDED $20 online Stripe PAYMENT and one SUCCEEDED $20 REFUND, both with zero tax/tip. App booking history shows Refund completed / Refunded and zero remaining payment due; website agrees. Evidence: `/tmp/class-refund-queued-phone.png`, `/tmp/class-refund-completed-phone-ax.txt` (native accessibility evidence; Device Hub scrolling did not reliably position the payment panel for a final screenshot). No settlement records fabricated. The fixture class is now cancelled.
- Found and fixed a real post-refund difference: native still offered Request payment for a zero balance, while the website says no payment is due. Native now matches that state while leaving an active/uncertain link's recovery reachable. Regression checks cover zero balance, active link recovery and positive balance; localized message added in English/Spanish/Russian.
- Final native TypeScript, lint and all 537 tests pass; diff whitespace check passes. Nothing committed or staged.
- Provider-decline/refund-failure/network-error simulator states remain unverified (failed-result rendering has regression coverage only). Booking-only saved-card runtime state also remains open. This genuine successful checkout/refund does not certify those failure cases, taxable/tipped class refunds, Android, large-text coverage, or all remaining app-wide parity.

## Saved-card phone and class refund follow-up — 2026-10-15 (uncommitted)

- Verified the existing QA Payment Review customer's three genuine saved-card rows on the iPhone simulator, including default/non-default actions and the default-card removal confirmation. Dismissed without modifying cards. Phone evidence: `/tmp/saved-cards-phone-oct16.png`, `/tmp/saved-card-phone-confirmation.png`. Booking-only saved-card runtime acceptance remains open: the local Luxe database has no such cards; no authorization records fabricated.
- Compared the October 19 DEMO Small-group stretch class against the website. Moved the native refundable-Stripe checkbox before the reason/message fields to match the website. Cancellation outcome now uses the website's queued/completed/failed summary and manual-payment reminder, with danger styling when refunds failed rather than a neutral success-looking label.
- Regression checks cover refundable control ordering and failed/successful outcome styling. Native TypeScript and lint pass; all 536 tests pass. These outcome checks use test responses, not a claim that Stripe failures were exercised in the simulator.
- Rechecked simulator cancellation safeguards and dismissed the unsaved form. The class remains scheduled. Read-only local query confirmed the earlier checkout never settled. Created a fresh $20 test payment link without email/tips, then handed checkout terms/payment submission to the user. Populated refund control and provider error-state simulator acceptance remain pending until test checkout completes. Checkout evidence: `/tmp/class-test-checkout-ready.png`.
- Nothing committed or staged. This pass does not certify all PARITY.md gaps as closed.

## Pagination cap follow-up — 2026-10-15 (uncommitted)

- Replaced first-100 fetches with the existing all-page selection loader in class scheduling (branches, programs, instructors), service branch management, branch service workers, team invite/member/worker branch permissions, and Stripe Tax branch setup. Page size 100 remains a transport batch size where has_more already drives subsequent requests; it is not a total-record ceiling.
- Customer detail booking history now requests server pages (20 by default, 10/20/50 selector), resets for customer/organization/size changes, recovers from shrinking totals and displays query failures explicitly. Class Programs already has its separate server paginator from the preceding pass.
- Added CI pagination tests: 237-record traversal over three pages, later-page rejection without partial success, and inconsistent empty has_more response rejection. Shared fetchAllPages now rejects the latter instead of silently returning an incomplete selection.
- Native audit: calendar/booking selector loads use allCalendarPages; service branch assignment offers subsequent infinite pages; service audit history has explicit page controls. No first-100 cap found in these paths. Customer and Superadmin source scans found no matching first-100 request limits.
- Verified iPad Customers page 3 (41–46 of 46), page-size 20→10 resetting to page 1, page 5, and searching from the last page resetting to 1–3 of 3. Verified iPhone filtered single-page footer (1–1 of 1) with disabled navigation/jump. Evidence: `/tmp/pagination-ipad-filtered.png`, `/tmp/pagination-iphone-verified.png`. Device Hub needed development reloads; phone text entry succeeded via AX setValue. Restored keyboard capture and browser viewport afterwards.
- Verified authenticated Superadmin branches: 20→10 rows, second page 11–11 of 11, Next disabled, responsive footer at phone width (`/tmp/pagination-superadmin-phone.png`). Org customer booking-history populated state and controls verified (`/tmp/pagination-org-bookings.png`). No business records mutated during these checks.
- All three website builds pass; Superadmin's four tests pass; app TypeScript/lint and all 535 tests pass. Pagination regression tests pass. Nothing committed or staged.
- Customer authenticated acceptance completed with user-authorized local fixtures. Seeded a separate QA Pagination Local test identity (random bcrypt password, no staff privileges), signed in through the normal UI and accepted terms with explicit user approval. Seeded 23 zero-value CANCELLED September bookings under DEMO Playground, with no payments/events/notifications. The first fixture transaction rolled back on an unsupported account-link method; the successful fixture uses the schema-supported INVITATION link. Manifest `/tmp/pagination-qa-fixtures.json`; temporary credentials `/tmp/pagination-qa-account.json` (mode 0600). Fixtures remain clearly labelled in local Luxe for repeat testing.
- Verified customer history next/previous across 20 + 3 records, correct last-page disablement, and waitlist empty state Showing 0–0 of 0 with disabled controls. Evidence `/tmp/pagination-customer-history.png`, `/tmp/pagination-customer-waitlist-empty.png`. Verified Org history direct page-number jump to 21–23 of 23 (`/tmp/pagination-org-history-last-page.png`). Customer history is cursor-based and does not invent a total or unsupported page-size selector.
- All 12 Org test scripts pass, including new pagination regression coverage. These are representative shared-pagination and cap-path checks, not an assertion that every possible list/data combination was visually exercised. Prior broader visual-parity/payment checks remain separate.

## Pagination audit — 2026-10-15 (uncommitted)

- Reviewed shared pagination in Org, Superadmin, Customer web and native app. Org and Superadmin controls now wrap below the result count until wide desktop sizes. Page-size changes are blocked while busy; native/website page-number inputs are disabled for single-page results. Superadmin directories propagate fetch state and its Select supports disabled state; removed duplicate aria-current JSX.
- Customer pagination now displays localized result ranges when a total is available, including empty/single-page results, and uses a responsive count/control layout. Cursor-only flows retain honest previous/next navigation without fabricated totals.
- Org class Programs previously fetched only the first 100 records with no list pagination. Added a separate server-paginated Programs query and Customers-style 10/20/50 page size, keeping scheduler selections independent. Native Programs already uses the paginated Directory.
- Browser verified branch-service page 2 (21–23 of 23, Next disabled), populated Programs (1–6 of 6), disabled one-page jump, and page-size change 20 to 10. Evidence: `/tmp/pagination-programs-verified.png`.
- Native iPad Customers loaded after a development reload; accessibility exposes 46 records, pages 1–3, range 1–20, page jump and size selector. Device Hub scroll/drag did not move the viewport to the footer, so native footer visual/navigation acceptance is not marked complete.
- Validation: all three website builds pass; Org localization tests pass; native TypeScript/lint and all 535 tests pass. No commits.
- Still open: audit/replace 100-item dropdown selection caps in class scheduling (branches/programs/workers), service branch selection and Stripe Tax branch selection. These are distinct from the now-paginated class Programs list. Exhaustive populated visual checks across all websites, phone/tablet widths and native pagination remain open; shared-component fixes do not prove every caller passes correct totals/loading state.

## Stripe-paid class fixture preparation — 2026-10-15 (uncommitted)

- User authorized real Stripe test payments for visual acceptance. Verified local Stripe secret is test-mode without printing it. Created DEMO Small-group stretch occurrence on October 19 at 10 AM, session `01a1425f-f0c9-764d-8f2c-f6b0e14e0d29`, and reserved existing QA Payment Review customer: booking `01a14260-63f3-730a-a549-8e0a77f60afe`, $20 before tax. Payment link created without email/tip; no settlement fabricated.
- Found actual preview bug: read-only payment preview reused checkout schema requiring legal acceptance versions, while customer UI previews totals before accepting terms. Added separate tip-only preview schema; checkout still requires acceptance and card-save consent. Regression checks cover preview validation and preserved checkout requirements. Backend build and all 442 unit tests pass after adding three missing branch-error translations caught by full suite.
- Local DEMO service tax category now matches existing QA course (`txcd_20030000`). DEMO branch needed address fields; copied existing local Luxe SoHo test address and preserved original values in `/tmp/parity-demo-branch-original-address.json` for restoration after testing. These are local test configuration changes, not production tax setup.
- Payment completion remains a user handoff. Paid/refundable class simulator acceptance remains pending until genuine test checkout settles. No refunds submitted; nothing committed.

## Populated saved-card acceptance — 2026-10-15 (uncommitted)

- Used an existing local QA Payment Review customer with three saved cards; created no payment or card records. Compared website and iPad account/payment panels, default badge, available Make default actions, and default/non-default removal dialogs. Both identify the selected card and show default replacement guidance only for the default. Retained native booking-guarantee warning and explicit confirmation checkbox; these are safety differences, not claimed identical presentation.
- Fixed tablet saved-card rows: actions now sit beside the card details at wide widths instead of taking an unnecessary second row. Narrow layouts retain wrapping. Matched brand capitalization. Verified hot-reloaded iPad portrait layout: `/tmp/saved-cards-tablet-aligned.png`; default confirmation evidence: `/tmp/saved-card-default-confirmation.png`. Dismissed every dialog; no cards removed or made default.
- TypeScript, configured lint and all **535 tests** pass. Nothing committed or staged.
- Read-only local query found no Luxe class sessions with Stripe payment records. Populated class-refund/error-state simulator acceptance is still open; asked whether to use an isolated UI preview with financial actions disabled or prepare a real Stripe test checkout for the user to complete. Do not fabricate settlement records or call render-test coverage live verification. Booking-only saved-card visual state and broader device/theme/large-text checks remain open.

## Inactive-panel simulator acceptance and class refund default — 2026-10-15 (uncommitted)

- Closed the previous inactive-panel verification gap: selected Luxe SoHo using branch search, filtered Inactive and expanded QA Parity — private catalog 01. The refreshed iPad shows only the activation guidance and Activate action, matching the website; settings/workers are hidden. Verified dark landscape and portrait, screenshot `/tmp/ipad-inactive-service-verified.png`.
- Compared Restore previous setup and Start fresh, including the destructive-setup explanation, on both surfaces. Dismissed without submitting activation; the service remains inactive. Corrected the website's doubled apostrophe in the Start fresh description and verified the refreshed dialog (`/tmp/website-activation-copy-verified.png`).
- Found another behavioral difference in class cancellation: website preselects refundable Stripe payments, native did not. Native now matches the website default. Regression coverage checks both Terminal and online checkout, lack of billing permission, manual payments and fully refunded payments. No class cancellation or refund submitted.
- App TypeScript, configured lint and all **535 tests** pass; website build passes (existing bundle-size warning). Nothing committed or staged.
- Still open: populated saved-card visual acceptance, populated class-refund checkbox and class error-state simulator acceptance, and comprehensive large-text/theme/Android coverage. The class refund default has render-test coverage, not populated simulator acceptance. Full visual parity is not certified.

## Inactive service panels and pagination — 2026-10-15 (uncommitted)

- User manually confirmed that the iPad role audit table scrolls horizontally. Automation gestures were inconclusive; horizontal reachability is user-verified, not automation-verified. Made the table viewport and minimum content widths explicit.
- Created ten private local Luxe QA catalog services with no workers or public listing, including one inactive Luxe SoHo attachment, under the user's fixture authorization. IDs are recorded in `/tmp/dation-private-service-fixtures.json`; no payment or booking records changed.
- Compared the populated 23-service list on the website and iPad: active-first order, three entries on page two, disabled final Next, and switching from page two to Inactive correctly showing the one matching service.
- Found and fixed a difference: the native inactive branch-service panel still exposed settings and workers. It now shows the website's activation guidance until the attachment is active, retaining the shared Activate flow. Added English, Spanish and Russian text.
- TypeScript, configured lint and all **535 app tests** pass. Final post-edit simulator acceptance of the inactive panel remains open: Device Hub disconnected, and after reconnecting the current branch view was Dation Branch with no inactive entries rather than the populated Luxe SoHo fixture view. Do not count that empty state as verification of the fix.
- Nothing committed or staged. Remaining acceptance includes the updated populated inactive panel, populated saved cards, refundable class cancellation/error states, and comprehensive large-text/theme/Android coverage. Full visual parity remains open.

## iPad role-history acceptance — 2026-10-15 (uncommitted)

- User installed the existing development build and signed into Luxe on the iPad Pro 13-inch simulator. Authenticated navigation and populated QA Parity Reviewer history now work; this supersedes the installation blocker below.
- Compared the two audit batches against the website and its RoleAuditHistory component. Fixed tablet search/filter controls to share a horizontal toolbar with the batch count; top-aligned audit cells so Changed by no longer floats midway down a tall row. Phone controls remain stacked. No role or permission changes submitted.
- Visually verified refreshed light portrait and dark landscape tablet layouts, both populated batches and permission chips. Screenshots: `/tmp/ipad-role-history-aligned.png`, `/tmp/ipad-role-history-landscape.png`. Landscape shows the side-by-side role directory; the minimum-width audit table still requires horizontal reachability acceptance at narrower panel widths. Large-text acceptance is not covered.
- TypeScript, configured lint, five role-history tests and whitespace checks pass. No commits or staging.

Remaining: populated inactive/multi-page branch services, populated saved cards, refundable class cancellation/error states, audit-table horizontal reachability at narrower widths, comprehensive large-text/theme/Android coverage. Full visual parity remains open.


## Saved-card confirmation and service ordering — 2026-10-15 (uncommitted)

- Follow-up: matched populated card badges to the website: amber Booking only takes precedence over the branded Default/star badge; wrapping avoids forcing the badge outside a narrow row. No payment/authorization mutations changed. TypeScript, lint and all **535 tests** pass, including booking-only/default precedence.
- Device Hub reported an unexpected quit while restoring windows. Recovered the iPhone, selected the iPad, and confirmed No Developer Apps. Two Apps → Add path-entry attempts lost the window/control connection before installation could be confirmed. Asked the user to install the existing build and sign into Luxe on the iPad. Do not mark tablet or populated saved-card visual acceptance complete on this evidence.

- Compared saved-card removal with the website source. Native confirmation now identifies the selected card, uses Remove saved card? / Cancel / Remove card with danger styling, and explains default-card replacement when the selected card is currently default. Retained explicit confirmation, permission checks and the booking-guarantee warning. No card was removed or made default. Regression checks cover default/non-default explanations and dismissal without a write.
- Verified the shared active-first service ordering in the authenticated iPhone simulator: four active Luxe SoHo services precede nine Not added services. Website was verified in the preceding pass; pagination tests cover transitions through Active / Inactive / Not added. Screenshot: `/tmp/native-active-first-oct15.png`.
- Recovered Device Hub control by cancelling a stale native menu; iPhone inspection worked. The new iPad remains on its home screen without the app installed. Device Hub lost its window connection again while inspecting tablet controls. Tablet acceptance remains open; populated saved-card confirmation has regression coverage, not simulator visual acceptance.
- App TypeScript, configured lint, all **534 tests**, and whitespace checks pass. Nothing committed or staged.

Remaining: populated inactive/multi-page branch service acceptance, populated saved cards, refundable class cancellation/error states, iPad role/table layout, comprehensive large-text/theme/Android coverage. Complete visual parity is not certified.


## Class confirmations and reload behavior — 2026-10-15 (uncommitted)

- Compared QA Parity roster class cancellation with the website. Grouped attendee-email checkbox and helper text in a bordered panel; shared optional panel presentation also applies to the Stripe-refund choice. Class move/cancel reasons now require three trimmed characters before submission can be enabled, matching the website and existing server validation. Required explicit confirmation and pending/uncertain guards remain.
- iPhone simulator verified the updated cancellation panel, one-character reason plus checked confirmation still disabling submission, and safe discard back to the unchanged three-attendee class. No cancellation, email, refund or scheduling write was submitted. Screenshot: `/tmp/class-cancel-validation-oct15.png`. The populated refund option remains unverified visually.
- Reproduced loss of language/theme on development reload. Display preferences now persist separately from credentials (SecureStore native, browser storage web), validate stored values, serialize writes and preserve newer selections during delayed hydration. Four regression tests cover restore, hydration race, unavailable/malformed storage and web persistence. Verified Spanish and dark mode survive simulator reload; restored English afterwards.
- Reproduced the profile-setup remount issue when the preferences module refreshed. Root navigator declared profile setup first without an explicit default. Set the existing guarded index route as the default and first declared screen. Repeated the same module refresh and verified normal authenticated dashboard entry instead of profile setup. Normal language switching retains the class route; full development reload starts at the workspace, rather than preserving the previous detail route.
- Created an iPad Pro 13-inch simulator for the remaining tablet checks. Device Hub control became unavailable before app installation/verification; asked the user to reopen it. Tablet acceptance is still open.

Current remaining acceptance: populated inactive branch attachment and multi-page service filters; populated saved cards; refundable class cancellation and class error states; iPad role/table layout; comprehensive large-text/theme/Android coverage. No claim of complete visual parity. Nothing committed or staged.

## Branch service status and filters — 2026-10-15 (uncommitted)

- App and organization website show Active / Inactive / Not added badges on collapsed branch-service rows and a matching All / Active / Inactive / Not added filter. Status describes the branch assignment, not the organization-wide service switch.
- Backend validates branch context against organization and member scope, filters before pagination, and loads assignment statuses in one batch. Existing callers without branch context keep their response shape. Website now paginates instead of silently truncating at 100 services.
- Verified website All, Active (four), Inactive (empty) and Not added (nine) against Luxe SoHo. Simulator confirmed matching collapsed labels and Active/Inactive filtering, with a visual screenshot of the Active list. No business records changed. A populated inactive fixture and multi-page fixture were not exercised in this pass.
- Backend build, app TypeScript/lint and 528 tests, website build and 14 localization tests pass. Screenshots: `/tmp/branch-service-status-app.png`, `/tmp/branch-service-status-website.png`. Nothing committed.

## Shared branch-service lifecycle — 2026-10-15 (uncommitted)

- Branch header actions now reuse the service-page lifecycle form and its fresh-detail/user/workspace/permission/branch-scope safeguards. Active assignments open Deactivate service; inactive attachments open Activate service with Restore previous setup / Start fresh; unattached services expose Activate and open Assign service to branch. Removed the branch panel's immediate assignment write and generic Edit assignment toggle flow from this entry point.
- Shared deactivation/removal reason fields are multiline. Deactivation uses the website's warning treatment, preserved-setup explanation, Keep active action and danger submission. Assign explains inherited defaults before explicit submission. Existing endpoint payloads and stale-state protection are unchanged.
- Compared the authenticated website and iOS simulator for Luxe SoHo → Signature Haircut (active) and DEMO — Signature haircut (unattached). Verified disabled empty-reason deactivation, warning layout, assignment review, and dismissal on both surfaces. No service was assigned, activated or deactivated. Screenshots: `/tmp/branch-deactivate-parity.png`, `/tmp/branch-assign-parity.png`.
- TypeScript, configured lint, all **528 tests** (including shared lifecycle payload, changed-access and changed-attachment checks), and whitespace checks pass. Nothing committed or staged. Inactive reactivation is covered by the same tested renderer but was not visually exercised on an inactive local attachment in this pass.

Remaining acceptance: inactive attachment visual check; populated saved cards; remaining class lifecycle/error states; tablet role layout; comprehensive large-text/theme/Android coverage; localization-refresh routing. This pass does not certify complete visual parity.

## Branch header and landscape roles — 2026-10-15 (uncommitted)

- Moved the attached branch-service availability control into the expanded outer service header, beside the service summary. It is a sibling of the expand/collapse press target, so pressing it does not collapse the editor. The header and panel share the user/organization-scoped detail query; availability is never inferred from list counts. Removed the duplicate action above the tabs only in this context.
- Compared Luxe SoHo → Signature Haircut on the signed-in website and simulator. Verified the dark portrait header, opening the availability confirmation, required reason/confirmation and disabled submission, and Cancel without saving. Existing permissions and mutation logic are reused. Screenshot: `/tmp/branch-header-oct15.png`. Unattached-service action and exact lifecycle dialog presentation still need alignment.
- Compared QA Parity Reviewer configuration and its two populated audit batches against the website. Verified landscape paired name/description fields and readable wrapping of audit descriptions in the iOS simulator. No role edits or grants were submitted. Screenshots: `/tmp/role-wide-oct15.png`, `/tmp/role-history-wide-oct15.png`. Portrait orientation restored. This verifies landscape phone width, not the tablet/desktop table breakpoint or large text.
- Restarted the local Metro server on 8082 and selected the simulator's existing localhost entry after it attempted an obsolete network address. App loaded the authenticated dashboard. The separately recorded localization-refresh symptom remains undiagnosed.
- TypeScript, configured lint, all **528 tests**, and whitespace checks pass. Nothing committed, staged, pushed or deployed.

Remaining acceptance: unattached/inactive service lifecycle presentation; populated saved cards; remaining class lifecycle/error states; tablet role layout; comprehensive large-text/theme/Android coverage; localization-refresh routing. Full visual parity is not yet complete.

## Branch availability and wider pricing — 2026-10-14 (uncommitted)

- Compared branch-service availability and price controls with the website. Availability now uses the compact green check treatment for active assignments and a dashed inactive action. It still opens the existing audited form; no direct status write was introduced. Exact placement inside the outer service header remains open.
- Price field/action layout measures the panel and respects font scale: stacked on narrow screens, side by side when space permits. Errors stay below the row. Base-price formatting omits unnecessary trailing zeroes, matching the website. Existing price, scope and stale-response protections are unchanged.
- Verified Luxe SoHo → Signature Haircut in the iOS simulator: active status, portrait controls, and landscape pricing in both light and dark themes. Empty price submission remains disabled and controls do not overlap. Restored light theme and portrait orientation. Proof: `/tmp/branch-price-landscape.png`. No business data was saved.
- TypeScript, configured lint, all **528 tests**, and diff whitespace checks pass. No commits or staging.

Remaining: exact outer-header availability placement; populated saved-card acceptance; remaining class lifecycle/error states; wider role-layout acceptance; comprehensive large-text/tablet/Android checks; development-refresh routing. Source inspection found no general redirect to profile setup (registration is the explicit route), so the refresh symptom is not yet diagnosed. Full visual parity is still incomplete.

## Branch pricing and class-action guidance — 2026-10-14 (uncommitted)

- Compared live website branch defaults and class roster/lifecycle controls, plus their source, with the simulator. Branch/worker price labels now show the service base price in its actual currency instead of hard-coded USD; placeholders describe inheritance, worker action reads Set worker price, and price actions are outlined. Branch helper explains worker inheritance. Existing price-history queries, pending/error guards, stale-price check, permissions and writes remain unchanged.
- Branch payment-policy controls now have the website's bordered grouping and explanatory copy. Simulator verified the light phone layout for Luxe SoHo → Signature Haircut, including disabled empty price submission; Maya Chen's worker pricing labels/action were checked too. Proof: `/tmp/branch-price-policy-parity.png`.
- Class move form now explains preserved duration and overlap validation; attendee email and Stripe refund controls include the website's guidance, and refund option identifies the eligible payment count. Shared FormSheet now renders helper text for non-text controls as well. Simulator verified the populated QA Parity roster's move form, 60-minute duration explanation, email guidance, disabled submission and Keep current class dismissal. No class move, email, refund or price update was submitted. Proof: `/tmp/class-move-guidance.png`. The populated refundable-payment variant remains code/test-covered, not visually accepted against a real payment.
- TypeScript, configured lint, **528 tests**, and whitespace checks pass. No commits, staging, pushes or deployments.

Still open: branch status-chip/header styling and wider price layout; populated saved-card acceptance; remaining class lifecycle/error states; wider role-layout acceptance; comprehensive theme/large-text/tablet/Android coverage; development-refresh routing (locale refresh still returns to profile setup). This pass does not establish full app-wide visual parity.


## Branch defaults and worker confirmation — 2026-10-14 (uncommitted)

- Compared website BranchServicesTab with the native branch/worker editors. Branch Save/Discard now precede fields; labels show service defaults for duration, preparation, cleanup, daily limit and no-show fee. Worker labels and inherited no-show placeholder match the reference. Removed redundant worker section heading/helper and placed Skill inside the responsive field grid.
- Grid width now comes from the actual panel instead of the device window, with font-scale-aware thresholds and bounded cell widths. Phone layout was inspected in the simulator; wider and large-text acceptance is still pending.
- Worker removal now identifies the worker, explains branch versus all-branches scope, preserves audit-history guidance, and uses a multiline required reason, explicit Cancel and danger-styled Remove worker. Existing confirmation and stale/access/write safeguards remain intact.
- Simulator verified Luxe SoHo → Signature Haircut: branch action order and defaults; Maya Chen worker labels, inherited no-show placeholder and removal warning. Removal was dismissed without submission. Device Hub input briefly disconnected, then recovered after reconnecting the control handle. Screenshot: `/tmp/branch-defaults-parity.png`.
- Localization refresh still navigates to profile setup; this remains an investigated-but-unresolved development routing issue, not certified release behavior. No business records were modified and nothing was committed or staged.

Still open: branch status styling/payment-policy panel and price presentation, populated saved-card acceptance, further class lifecycle/error states, wider role-layout acceptance, comprehensive theme/large-text/tablet/Android checks and development-refresh routing. Full app-wide parity is not complete.


## Branch worker pricing and lifecycle follow-up — 2026-10-14 (uncommitted)

- Restored a missing functional control: an all-branches worker assignment now exposes worker pricing within the viewed branch, matching the website. Previously the app only rendered pricing for attachments with their own branch ID. Existing price mutation/access/stale-state safeguards remain; the viewed branch is supplied explicitly. Regression coverage checks global/local assignments target that branch and other-branch assignments remain excluded.
- Availability now appears above the branch-settings/worker tabs; worker removal is a separate accessible trash action beside the worker header. These reuse existing audited confirmation forms, rather than introducing direct writes. Global service assignment controls remain available outside the branch-specific view.
- Worker price controls now precede the Save/Discard footer; added protected Close for the branch worker editor. Simulator verified Luxe SoHo → Signature Haircut → Maya Chen: worker price shown, Close collapses, removal opens required reason plus explicit confirmation, and dismissal leaves the assignment intact. No price or assignment was saved.
- TypeScript, configured lint, **528 tests** and whitespace checks pass. Screenshot: `/tmp/worker-branch-price-verified.png`. No commits, staging, pushes or deployments.

Remaining: exact branch header placement/status styling and confirmation copy, inherited-setting labels/grid layout, populated saved-card acceptance, further class lifecycle/error states, wider role-layout acceptance, comprehensive theme/large-text/tablet/Android checks, and development-refresh routing investigation. This is incremental verified progress, not full app-wide visual parity.


## Branch-service workers and role configuration — 2026-10-13 (uncommitted)

- **Branch-service worker list:** compared Luxe SoHo → Signature Haircut → Workers against the website. Removed redundant enclosing cards; aligned section title/helper, avatar/initial tiles, name/profession and all-branch/skill/override badges. Worker settings use the shared lazy height/fade exit. Assign worker now opens the Worker chooser above the rows, with the website's placeholder and Add/Cancel controls; redundant branch selection is hidden when already scoped to a branch. Simulator verified the same three workers, expanded settings, chooser open and Cancel without assigning a worker.
- **Role configuration:** moved Save role / Discard changes (or Restore role) into the page header. Unchanged/invalid drafts cannot open Save; pending requests lock fields and actions. Retire is in the role summary, remains blocked for assigned roles, and confirmation keeps the reason requirement. Added the website's role-details guidance/placeholders, responsive paired fields and explicit Cancel/confirm action labels. Simulator verified a temporary description edit, disabled-to-enabled action states, reason confirmation, Cancel and Discard restoration without a role write. Two regression tests cover draft/confirmation/discard and assigned/pending/access restrictions. A missing required empty search prop was caught by TypeScript and simulator during implementation and corrected before final validation.
- **Saved cards:** the existing Wallet QA Local test customer has no saved cards on either surface. Empty state agrees; this does not cover populated cards or authorize card setup.
- **Registration deadline copy:** app and website now say “Close bookings before class starts (minutes)” and explain “0 = accept bookings until the class starts. 30 = close bookings 30 minutes before it starts.” The earlier wording change was verified on both surfaces; scheduling behavior is unchanged.

Final app validation: TypeScript, configured lint, **527 tests**, and whitespace checks pass. Simulator proof: `/tmp/luxe-role-details-simulator.png`, `/tmp/luxe-service-workers-simulator.png`. No business changes were submitted in this pass; no commits, staging, pushes or deployments.

Still open: branch-service lifecycle action placement and detailed worker settings; populated card and additional class lifecycle/error states; wider role-layout acceptance; comprehensive same-theme, large-text, tablet and Android checks. The simulator's development refresh repeatedly returns to profile setup after localization edits; navigation remains available after Continue, but the refresh routing deserves investigation and has not been classified as release behavior. Full app-wide visual parity is **not complete**.



## Populated Luxe acceptance — 2026-10-13 (uncommitted)

User explicitly authorized local Luxe test records. Created three clearly named QA Parity customers (shared contacts, private contacts, pending invitation), two disabled synthetic account identities, an unassigned QA Parity Reviewer role with two audit batches, and a hidden free QA Parity roster class at DEMO — Playground on October 14, 4–5 PM with three synthetic attendees. No credentials, real payment records, messages or access assignments were created. Verified zero fixture notification/outbox records; class remains SCHEDULED. Local identifiers are retained in `/tmp/dation-parity-fixture-manifest.json`.

- **Customer populated states:** compared website shared/private account and pending-invitation content; verified simulator shared contacts, private contact suppression, pending banner/recipient/expiry and private portal. Restored website-style avatar/initial tiles in account profile and portal panels, with privacy regression coverage and simulator screenshot of the corrected private portal. Account images remain gated by sharing permission.
- **Custom role history:** verified the same two populated batches, record counts, changes, permission chips, System actor and reasons in website and simulator phone layout. No role was assigned or edited through the UI.
- **Class roster:** both surfaces show three attendees and 3/8 reserved; simulator attendee navigation opens the correct booking. Free fixture labels reflect the website's existing zero-balance behavior and do not establish payment acceptance.
- **Class lifecycle dialogs:** aligned menu/dialog/action labels, contextual branch-local time range and attendee count, cancellation/recurrence warning, reason/message fields and visible Keep current class action. Stripe refund choice is hidden without a refundable Stripe-collected booking payment, matching website classification (Terminal/online versus manual); regression checks cover manual, Terminal and fully refunded entries. Existing server writes, validation, replay protections and explicit confirmation stay intact. Simulator cancellation dialog verified and dismissed without submitting; no refund, email or cancellation occurred.

Validation: TypeScript, configured lint, **525 tests**, and whitespace checks pass. Nothing committed or staged. Device Hub control briefly disconnected but recovered; this is not an outstanding authentication blocker.

Still open: branch-service lifecycle placement/worker subpanels; populated saved-card and other class lifecycle/error states; custom-role wider layout and configuration alignment; full same-theme/large-text/tablet/Android acceptance. These populated checks do not establish complete app-wide visual parity.

## Simulator follow-up — 2026-10-13 (uncommitted)

- Simulator authentication is working again after correcting its ignored local API address and refreshing Metro. This supersedes the connection blocker below; no authentication bypass was added.
- **Add-ons:** verified populated copy choices (Balayage & Toner, Gel Manicure, Hydrating Facial; current service excluded), source durations/prices, Cancel/discard, and inherited availability summary/title/disabled Restore in the simulator. No add-on was copied or saved.
- **Branch workers:** replaced the secondary generic picker with an inline searchable avatar/name/profession list matching the website. Existing branch members are excluded using the backend worker-summary branch IDs, including across fetched pages. Pagination remains reachable when a page contains only excluded workers. User/workspace-scoped cache, pending selection lock, primary-branch option and explicit confirmation remain. Verified the same eight available workers as the website, search for Demo, selection and Cancel without adding a worker. Schedule summaries now group split shifts Monday–Sunday, matching the website. Expanded/collapsed Ava Morgan's existing schedule without changes.
- **Branch services:** restored thumbnails/fallback icons, category, duration and base-price summaries. Removed redundant branch-assignment cards/headings when already inside one branch, so settings open directly beneath the tabs. Verified populated Signature Haircut settings, fields and controls in the simulator. Existing mutation and price logic unchanged.
- **Enrollment finance:** verified populated payment and refund forms, customer/program context, disabled submission without confirmation, and Cancel. Refund heading now matches “Refund enrollment payment.” No money moved and no financial records were submitted. The existing seeded online-labelled payment opens the manual-refund workflow on both website and app; this is not proof of a real Stripe refund.

Validation: TypeScript, configured lint, **524 tests**, and whitespace checks pass. New regressions cover split-shift grouping and worker filtering/pagination/disabled selection. No commits, staging, pushes or business-data writes.

**Still open:** complete same-theme viewport/state acceptance; branch-service lifecycle action placement and worker subpanel details; populated shared-contact/card/invitation states, custom-role history and class roster/lifecycle/error states; large text/tablet and Android. User was asked whether an existing test organization is available or isolated preview fixtures should supply missing states. Current screenshots and fixtures do not establish complete app-wide visual parity.

## Branch animation follow-up — 2026-10-13 (uncommitted)

- Branch worker/service expansion now uses the shared 180 ms height/fade transition instead of immediately removing the body. Lazy mounting avoids fetching every untouched row; visited content remains present during closing and is hidden from interaction/accessibility. Reduced motion uses the existing shared behavior.
- Assign-worker dialog has an animated Cancel action and Cancel/Add footer, preserving primary-branch selection, explicit confirmation and pending/uncertain guards.
- TypeScript, configured lint, **522 tests**, and whitespace checks pass. Added regression coverage for lazy first-open/retained exit behavior.
- **Simulator verification blocked:** the simulator initially reported session restoration failure; Retry returned to Sign in. User sign-in was requested. These changes, and the outstanding add-on/enrollment form checks, are not marked visually verified. No credentials were read or authentication bypassed. No business records were changed and nothing was committed or staged.

## Secondary-gap follow-up — 2026-10-13 (uncommitted)

This entry supersedes the specific copy-picker, inline restore and wider role-history implementation gaps below; it does not certify every page/state.

- **Service add-ons:** Copy uses the website's `has_addons=true` service filter and excludes the current service. Exclusion participates in the picker cache key and does not suppress later result pages. Availability title identifies the add-on. Restore inherited defaults now clears only availability/time/price in the open draft, preserves the audit reason, clears confirmation, and is blocked during pending/uncertain writes. It never saves automatically. Regression tests cover these behaviors and unchanged server inheritance validation.
- **Enrollment financial dialogs:** Payment dialog title and customer/program context match the website; visible Cancel and explicit financial action are grouped in the footer. Existing confirmation, replay and amount rules remain. Website payment form was opened and closed without submission; final updated native financial-dialog visual acceptance remains pending.
- **Customer account panels:** Pending invitations now replace the no-linked-account empty message with the website's highlighted recipient/expiry banner. Linked/private/shared state handling remains intact. Existing Demo Reese empty saved-card, portal and recent-invitation states were compared in website and simulator; populated pending-invitation display is fixture-covered, not business-data-created. No invitation or card-save request was sent. A blank Customers body during development refresh disappeared on clean reload; the loaded directory/detail/account states were then verified. This was not established as a production defect.
- **Roles:** History now switches from stacked phone cards to aligned When/Category/Changes/Changed by/Reason columns when its container reaches 768px. A horizontally scrollable minimum width prevents compressed columns; returning to phone width removes the nested scroller. Responsive branch/filter behavior is tested. Populated custom-role tablet visual acceptance remains unavailable in the current organization and is still open.

Validation: app TypeScript, configured Expo lint, **521 tests**, and whitespace check pass. Nothing committed, staged, pushed, or submitted to business data. No backend/payment calculation changes.

Remaining acceptance: final add-on/financial form simulator checks after latest edits; populated shared-contact/card/invitation states; branch/worker secondary panels; populated custom-role history, class roster and lifecycle/error states; same-theme large-text/tablet and Android coverage. Complete visual parity remains open.

## Add-on secondary forms and enrollment wording — 2026-10-13 (uncommitted)

- Copy add-ons now explains independent defaults/translations, shows duration alongside price, uses the website's specific audit reason and confirmation, and has Cancel / Copy selected controls. Cancellation preserves unsaved-draft confirmation; a native press event cannot leak into the sheet dismissal callback. Simulator inspection verified the rendered copy dialog; fixture tests cover discard and no-source disabled submission. The source picker still lists services without add-ons/current service (selection is guarded); its filtering remains a parity gap.
- Add-on availability now shows scope and inherited availability/time/price, inherited field placeholders, Offered/Not offered wording, specific audit confirmation, multiline reason, and Cancel / Save setting. Removed a stray text node that caused a native rendering warning. Shared FormSheet gains optional summary, confirmation wording and multiline fields without changing existing defaults. Simulator inspection verified the new layout; the inherited-source interpolation was corrected after that inspection and is covered by a regression assertion. Inline restore-defaults and exact dialog title still need alignment; existing separate audited restore remains functional.
- Enrollment payment/refund buttons now distinguish Record payment, Record refund and Refund through Stripe. Manual-card options say Card recorded manually. Cancelled-session refund options use branch-local dates; reason fields identify required input and note/refund placeholders match the website. Amount calculations, replay keys, endpoints and submission logic were not changed. Existing enrollment refund regression tests pass; final financial-panel simulator acceptance remains open.

Final required app checks: TypeScript, Expo lint and **517 tests pass**; whitespace check passes. A broader raw ESLint scan also reported three existing script-only issues outside the configured Expo lint scope (notification-preview hook fixture, Node globals in patch-query-string/static-gif scripts); these were not changed in this visual pass. No commits, staging, backend changes or business-data submissions. Full app-wide parity is still incomplete; continue the outstanding secondary panels and viewport/state acceptance below.

## Secondary-page comparison — 2026-10-13 (uncommitted)

This pass continues the existing checklist; it does not certify every remaining page or state.

| Area | Changes and evidence | Still unverified |
| --- | --- | --- |
| Service add-on editor | Added visible animated Cancel/discard flow, required markers and separated audit fields matching website structure. Existing terms/currency validation preserved. Source and simulator form inspection; regression tests cover native press events during discard. | Populated catalog/copy/override states and tablet layout |
| Roles & permissions | Replaced nested history cards with website-style grouped audit batches, category/permission chips, actor details, missing-reason notice, counts and empty/filter states. Legacy 500 ms grouping and meaningful-change categories match the website. Permission sections now retain content through 180 ms height/fade exit, respecting reduced motion and hidden accessibility state. System-role explanation matches website. Simulator expand/collapse checked without changing permissions. | Populated custom-role history has fixture coverage only: Luxe has no custom roles. Wider audit-grid acceptance remains open. |
| Class details | Restored missing Recent class activity; verified the same created event/time on both surfaces. Moved lifecycle controls into Class actions, Reserve beside Attendees, and aligned session-rule save placement. Enrollment-backed reservation trigger requires billing visibility, matching website. Simulator Cancel class opens reason/confirmation and was dismissed without submitting. | Populated attendee roster, all lifecycle/error states; native detail remains a route while website uses a modal. |
| Enrollment list/review | Review buttons and dialog identify the cancelled session by branch-local date/time, with ID fallback for absent/invalid dates. Enrollment accessibility labels identify customer/program/status. Review now has visible Cancel, protected draft discard and locked fields during pending/uncertain writes. Simulator typed a temporary reason, cancelled and discarded successfully without a save. | Full enrollment transactions/payment/refund-state visual acceptance |

A development-only initialization error and a native press-event forwarding error were caught during implementation, corrected and covered by regression tests; the final simulator discard succeeds. Final validation: **515 tests**, TypeScript, lint and whitespace checks pass. Website viewport restored. No commits, staging, backend edits, business-data saves, payments, refunds, cancellations or notifications were submitted.

Continue with populated add-on catalog/copy/availability, enrollment financial panels, customer shared-contact/card/invitation states, and branch/worker secondary panels before claiming complete visual parity. All-page empty/loading/error states, same-theme comparisons, large text/tablet and Android remain acceptance work; prior route coverage is not proof of those states.

## Software gap pass — 2026-10-12 (uncommitted)

- Calendar timezone formatters are reused in a bounded cache. A 500-booking local CPU benchmark fell from 54–84 ms to 5–14 ms. Unchanged access refreshes now retain object references, reducing unnecessary screen renders while still propagating every permission/branch/membership change. Regression tests cover both. This is not a physical-device FPS measurement.
- HTTPS links now cover organization business/detail/edit routes, not only invitations. Safe sign-in/legal continuation, explicit workspace selection, refreshed access after the leave prompt, duplicate-tap prevention and account/target-change guards are tested. Hosting and signing association still require a real HTTPS domain and identities; no production exists.
- Added class/session and enrollment lifecycle/payment/refund inbox generation and push eligibility. Financial enrollment notices require billing permission; session teachers get only their class notices. Actor exclusion, branch scope, deduplication and delivery-time revocation pass on a disposable database. Removed duplicate checkout notifications from paired audit events. Added migration `20261012001000_staff_notification_scan_indexes` so the recent-event lookback does not require scanning full history; both notification migrations passed on a fresh disposable database. Enrollment links also recheck billing permission in the app resolver. Actual phone delivery still requires APNs/FCM/Expo credentials.
- Side-by-side 402px/light comparisons covered Dashboard, branch list/editor Details/Policies/Hours, Customers, Services, Needs attention, Waitlist, Day closures, Cancellation recovery, Categories, Pre-visit questions, Customer follow-up, Team, Roles, Transactions, Recovery report, Documentation, Organization settings General, Bookings calendar/list, Classes calendar/programs/enrollments, Account Profile, My day, My calendar and Worker earnings. These were observed initial/current-data states, not every interaction/translation/error state. Dashboard booking action width, branch policy order/inherited previews, 12-hour time labels, customer striping/italic notes, recovery's disabled worker selector and worker empty-state/calendar shading were corrected. Worker appointment cards now follow the website's customer/time/branch/notes/badges/action grouping, with balances/coverage/assistant-control regression tests; populated card visual acceptance remains open because the current worker has no appointments today. The old note about time-off forms being sheets is superseded: current add-exception forms are already inline. Complete every-page/every-state visual acceptance is **not established** by this pass.
- The connected physical iPhone user reported RAM 509 MB, UI 60 FPS and JS 60 FPS during the requested check. Simulator idle also read 60/60. Neither establishes absence of brief hitches or page-loading delays. Xcode identified the device and app PID but its profiler refused attachment on both physical device and simulator; no usable Instruments trace was collected.
- An unsigned iOS simulator Release build compiled and installed. It correctly refused the HTTP-only local API, so authenticated Release frame profiling could not proceed. The working Debug client was restored. No transport-security bypass was added. A trusted HTTPS test API is needed for that acceptance check; authenticated Release tracing and Android profiling remain open.

App TypeScript/lint and 500 tests pass; iOS, Android and web JavaScript exports pass. Website build and all 10 test scripts pass. Backend 439 unit tests, 23 Terminal tests, 8 staff-push tests and 2 booking/class notification integration tests pass. These are local results, not CI or deployment evidence. No commits, pushes, live payments, production setup or business-data writes were performed.

## Current readiness checkpoint — 2026-10-11

This section supersedes historical status claims below. There is no production environment. Existing backend #14, app #2 and Org website #14 PR heads passed CI; PRs remain open. New readiness changes are local and are not covered by those CI results.

- Physical iPhone: user confirmed account loading, Bookings, payment breakdown and bell preview. This is a basic smoke check, not payment, biometric, photo, offline or push acceptance. Android hardware checks remain pending.
- Booking alerts: committed booking-history events now feed deduplicated staff inbox notices independently of payment transactions. Branch/permission/worker access and actor exclusion are enforced; push rechecks recipient access. Default-off until migration and rollout. See PUSH_NOTIFICATIONS_SETUP.md. Real APNs/FCM delivery still requires credentials and device testing.
- HTTPS invitation links: optional native association configuration and website association-file generator/tests added. No real host/signing fingerprints supplied, so domain verification is pending. See APP_LINKS_SETUP.md for the exact supported paths.
- Worker earnings: report date bounds and fixed worker-name column added, with regression checks. Same-day upper-bound selection accepts native picker time values. Simulator inspection exposed the iOS inline calendar overflowing a half-width field; it now opens in the shared animated dialog and the complete calendar is visually confirmed. All-page visual acceptance remains open.
- Payment regressions: backend unit, Terminal and existing push integration suites were rerun locally, plus the new booking-alert integration test, on disposable databases. This does not establish production or physical card behavior.

Do not interpret route coverage, historical test counts or these implementation changes as proof of exact visual parity across every page, zero vulnerabilities or launch readiness. Remaining acceptance includes page-by-page visual checks, Android, signed HTTPS links, actual push delivery, and physical-device Stripe test-mode failures/refunds/network recovery. No live payment or production deployment was performed.

Final local checks for this checkpoint: app TypeScript/lint and 488 tests pass; backend TypeScript and 439 unit tests, 23 Terminal integration tests, 8 existing push integration tests and the new booking-alert integration test pass; Org website build and all 10 test scripts pass. The new readiness changes are uncommitted.


## Tap to Pay foundation — 2026-10-10

Started the requested iPhone/Android integration with Stripe Terminal React Native 0.0.1-beta.33 (public preview). Added the official Expo plugin, Android application/process setup, required permission descriptions and Android API 26 SDK minimum. API 26 is the SDK installation minimum, not proof that an Android device qualifies for Tap to Pay; Stripe applies stricter runtime NFC/security/device requirements.

Added a typed native intent adapter and dependency-injected checkout coordinator. Recovery attempts precede network calls; duplicate taps are blocked per coordinator; scope is rechecked between asynchronous steps; paid replays skip card collection; SDK success never updates the ledger. Server reconciliation and acknowledgement are required. SDK tipping is disabled so it cannot silently change the server-priced amount. Browser fallback cannot load the native bridge. These helpers are not connected to a customer-facing checkout yet.

TypeScript, lint and all 472 tests pass, including eight new mocked-provider tests for stale scope, double taps, cancellation, intent mismatch and lost responses. Isolated Expo prebuild succeeds for both native projects; generated Android code includes TerminalApplicationDelegate and the separate TapToPay-process guard. This is native project generation, not Xcode/Gradle compilation or real card acceptance. Existing phone installation was not replaced.

Still required: backend permission/account/branch checks and connection tokens; configured Stripe Terminal locations; authoritative card_present PaymentIntent pricing/tax/fee handling; durable idempotency and concurrent-payment exclusion; reconciliation/webhook/refund coverage; native provider and payment-screen wiring; iPhone development/distribution entitlement and approved signing; native builds and test-mode device acceptance. No connection tokens, Stripe locations, payment intents or actual charges were created in this phase. Tap to Pay is not advertised as available in the app.


## Decoder security patch validation — 2026-10-10

Applied the user-authorized, guarded query-string CommonJS/ESM compatibility patch with the official decoder 0.5.0. Fresh lockfile installation, app checks, Expo compatibility and all platform JavaScript exports pass. Seven new regressions include the real Expo Router navigation parser and bounded malformed-input processing. See DEPENDENCIES.md for the patch lifecycle and remaining two advisories (19 high entries). This local patch does not establish physical-device acceptance or full visual parity. Previously pushed app f82f9e4 and backend bd88548 both passed GitHub verification; that CI result does not cover these new local changes.


## External review reconciliation and commit — 2026-10-10

Checked the attached review against the current tree and GitHub API. Backend #13, app #1, Org website #13, customer #10 and Superadmin #5 are merged; each reviewed PR head has successful verification checks. The backend deploy job on that head was skipped, so this is not deployment confirmation. The remaining app changes include both the CSV and manual-payment fixes, their tests and the payment mock-store correction, not only three CSV-related files.

The prior observed three-test failure is recorded by name: the three payment-success cases in `recovery-locale.test.mjs` failed with `useSession.getState is not a function` while the live-state guard was being added. Updating that fixture's session/organization store interfaces resolved those failures. The external run has no retained individual failures, so its cause cannot be established; repeated passes alone do not prove a timer or midnight bug. Set `npm test` to the explicit Node spec reporter; CI already calls it through `npm run check`. **457 tests**, TypeScript, lint and diff checks pass with that reporter.

The fresh audit from this review cycle has three underlying app advisories (22 affected entries), not four. Other repositories have zero production advisories. `/orgs/slug-check` is intentionally public and has no dedicated limiter; a separate rate-limit policy remains an optional hardening item. No backend route or production configuration was changed. The reviewed app fixes and reporting change are included in the follow-up local commit; pushing/merging that new commit is separate from verification of the earlier PRs.


## Manual-payment session review — 2026-10-10

Reproduced and fixed a missing session/access recheck in manual payment recording. After awaiting SecureStore persistence, the old component could send its record request using the currently signed-in account's API token, then acknowledge it. Server permission checks still apply; this was a stale client action/account-attribution risk, not evidence of a backend authorization bypass. The same flow could continue after its screen unmounted or the selected workspace changed.

Recording and acknowledgement now check the current actor, mounted screen, workspace mode, organization, payment permission and booking branch scope before proceeding and after asynchronous boundaries. Worker mode also checks the current worker identity and assigned branches. Invalidated attempts preserve their original recovery payload/key; already-sent payments remain recoverable rather than being assumed unsuccessful. Stale completion callbacks no longer acknowledge a payment, clear recovery, show success or refresh a different workspace. Requests already sent to the server cannot be cancelled by this guard.

Six regression tests exercise delayed storage across account/workspace/permission/branch changes in both modes, unmount, a delayed response, acknowledgement, duplicate taps, successful retries and lost responses. Four failed against the previous implementation. Updated the existing recovery test fixture to expose the same live store interface as production. **457 app tests**, TypeScript, lint and diff checks pass. Fresh production dependency audits still show zero advisories for backend/Org/customer/Superadmin and three underlying app advisories across 22 entries (19 high, 3 moderate).

This was a focused source and regression review, not a full page-by-page visual acceptance or penetration test. No live payment, physical-device payment acceptance or backend integration suite ran. Existing visual, dependency and provider/device release gaps remain. The prior CSV fix and this payment fix are uncommitted on main.


## Post-merge export and security review — 2026-10-09

Reproduced and fixed a delayed native CSV export opening its share sheet after sign-out/account change or page unmount. The previous identity check ran before an awaited native sharing-availability check, and did not cover leaving a still-mounted navigation screen. Export now checks the current account, management workspace, role/permissions, branch scope and screen lifetime before loading/sharing, and again after asynchronous boundaries. Blur permanently invalidates the pending attempt, including a quick return to the screen. Temporary-file cleanup and single-flight behavior are preserved. This prevents an obsolete share operation from starting; it does not revoke files already handed to another app or close a share sheet already opened.

Four regression tests cover account/workspace/access changes during availability, unmount during loading/availability, blur/refocus, and successful single-flight sharing with BOM and cleanup. The failures were reproduced before the fix. **451 app tests**, TypeScript and lint pass. Production dependency audits across all five repositories report zero advisories outside the app; the app still has three underlying advisories across 22 entries (19 high, 3 moderate). Registry versions for braces, node-forge and decode-uri-component remain 3.0.3, 1.4.0 and 0.5.0; the compatibility limitations in DEPENDENCIES.md remain. No dependency override or suppression was added.

Also inspected the account-response generation checks, settings-save flow, biometric enrollment/login and saved-card/CSV backend guards; no additional reproduced finding in this bounded pass. No backend integration suite, physical share-sheet acceptance, live payment/push operation or full visual comparison was run. Existing visual-parity and release gates remain open. Changes are uncommitted; repositories remain on main.


## Confirmation refresh review — 2026-10-09

Reviewed the recent earnings fixes, service-branch lifecycle confirmation and associated-booking rendering. Confirmed and fixed a stale-confirmation bug: a background service refetch could replace the attachment used as the comparison baseline while an action dialog remained open. A pending Remove/Deactivate could then act on a newly replaced assignment without requiring a fresh review. The dialog now snapshots attachment identity and active state when opened and compares that snapshot with the fresh server read before any write. Add/Activate receive the same protection; reopening the dialog captures the current assignment. Existing actor/workspace/permission and uncertain-result guards remain in place. This is a client preflight guard, not an atomic server-side version check.

Validation: a regression reproduced the failure before the fix and now passes for all four actions, including successful submission after reopening against the updated assignment. **447 app tests**, TypeScript and lint pass. No live assignments or business data were changed. This review did not repeat physical-device, backend integration, dependency audit or full visual acceptance. The earnings sticky-column/date-picker gaps and broader acceptance items below remain open.


## Earnings review — 2026-10-09

Reviewed the pending service/form/transaction changes and compared Worker earnings against the website, including populated collections and visit activity, totals and expanded guidance.

- Fixed stale worker rows remaining visible after a failed refresh while totals disappeared. The whole report now follows the website's successful-response guard, with the error and retry still available. Loading/invalid/error states cannot masquerade as an empty successful report. CSV is disabled for empty filtered results, matching the website.
- Aligned visit-column order and derived headings and cells from one definition. Restored the two omitted explanations for assistant sessions and booking/prepaid coverage; existing English/Spanish/Russian translations are reused.
- Regression tests exercise cached-data refresh failure, recovery, empty/loading states, export gating, column/value ordering and help expansion.

Validation: **446 app tests**, TypeScript and lint pass. Runtime comparison on the iPhone simulator and website showed the same six worker rows and totals ($867.90 net collected, $30.00 tips, $2,199.00 booking value), both tabs and the restored guidance. Screenshot: `/tmp/dation-earnings-help-review.png`. No business data was changed, no CSV shared and no payment executed. Website restored to customer Contacts; phone development services left running. No fresh backend, dependency audit or native-build acceptance is claimed for this app-only review.

Remaining on this page: the website pins worker names during horizontal table scrolling; the native table still scrolls the entire row. Native date controls also permit selecting an invalid range before showing validation, whereas the website constrains date selection. Same-theme/width, tablet and Android visual acceptance remain open. This bounded review is not full visual parity or a security audit of every repository.


## Service secondary-panel comparison — 2026-10-09

Compared the live Haircut service in the Org website and iPhone 18 Pro simulator: Overview controls, the empty Add-ons catalog and availability state, populated Branches and populated Audit history. This exposed differences that route coverage had not captured.

- Replaced the service page's generic assignment/worker/price panels with the website's all-branch availability list: logo, status, branch duration, unassigned rows, Add, Activate/Deactivate and Remove. Detailed worker/price settings remain in the branch workflow, as on the website. Branch reads use actor/workspace scope and pagination. Each lifecycle write rechecks the actor, organization, mode, permission, branch scope and fresh attachment state. Existing shared single-flight and uncertain-result guards apply. Confirmation identifies the service/branch and explains preservation versus removal or start-fresh effects.
- Fixed a real history omission: legacy reasons stored in `changes.reason` now display, with top-level reasons taking precedence. Service history now uses the website's compact separated timeline rows, timestamps, action icons, changed-value inset, Reason block, Changed by line and event count. It loads 100 events, matching the website's initial page, and retains pagination for older entries; reads are actor-scoped.
- Added explicit confirmation footer labels and destructive button styling to the shared form without changing defaults for other callers. Modal footer cancellation uses its own visible discard prompt rather than opening a second native modal. Inline forms retain the existing navigation guard.

Runtime: both surfaces showed the same nine branch rows and 42 audit events for the inspected service. On the simulator, opened Assign, Deactivate and Remove confirmations without submitting; typed a temporary reason, verified Keep editing retained it, then discarded it. Confirmed the historical branch-removal and price-change reasons now appear. Screenshots: `/tmp/dation-service-branches-comparison.png` and `/tmp/dation-service-audit-comparison.png`. No branches, services, prices or other business data were changed. Save/Cancel's mobile footer is intentional on the website and was left in place after checking its responsive CSS.

Validation: **444 app tests**, TypeScript, lint, the 55-route inventory and all three JavaScript exports pass. New tests cover branch lifecycle payloads, paginated/scoped reads, changed access or attachment state during preflight, modal cancellation and legacy/malformed history reasons. Activation's RESTORE/START_FRESH paths are regression-tested; no inactive assignment was modified for runtime testing.

Remaining: full same-theme/same-width comparison, tablet/Android acceptance, populated add-on/translation states and the broader page/state checklist. Activation uses a native option picker rather than the website's radio cards; confirmation text fields retain native form styling. This is a verified service-panel improvement, not exact app-wide visual acceptance or live mutation acceptance.

## Live website/app comparison — 2026-10-09

Compared the responsive Org website with the authenticated iPhone 18 Pro simulator in the same Luxe workspace. Reviewed primary navigation, dashboard, branches, transactions, recovery report, services, categories, pre-visit questions, customers, team, roles, bookings, classes, waitlist, closures, cancellation recovery, follow-up, attention, organization settings, documentation and account Profile/Phones/Security controls. Worker earnings was opened, but its website capture was still loading; that is not completed runtime acceptance. These are page/control and selected visual checks, not every nested state or a same-theme pixel comparison (website dark, native light).

Two differences corrected:

- Schedule exception creation now has the website's inset form, context-specific Type/Repeats labels, blank initial dates, date placeholders, grouped fields and Cancel/Add footer without an extra confirmation checkbox. Removal and other shared modal forms retain confirmation. Selecting another calendar date while the form is open updates dates and preserves the reason; busy/uncertain requests cannot be altered. Verified on the simulator by selecting October 12, typing a temporary reason, selecting October 14, then cancelling/discarding. No exception was saved. Screenshot: `/tmp/dation-exception-comparison.png`.
- Enrollment transactions now expand/collapse associated bookings inline, matching the website, instead of navigating to the enrollment page. Appointment transactions still open booking details. The panel shows service, local date/time and timezone, worker/branch, status and a booking link, with permission-gated reads and pagination. Verified the same three demo visits in website and simulator and confirmed collapse. Screenshot: `/tmp/dation-transaction-associated-bookings.png`.

The branch's embedded Google map was verified visually in the simulator; it was absent from accessibility text, not absent from the app. An initial blank Transactions body during development refresh did not reproduce after restarting the simulator app; the fresh launch and populated expansion succeeded. Do not infer production performance from this development session.

Validation: **439 app tests**, TypeScript, lint, route inventory (55 accounted-for routes, including three browser handoffs), and iOS/Android/web JavaScript exports pass. Four new regressions cover calendar draft preservation/locking and transaction expansion/permission/query scope. No business data, schedules or payments were saved; the temporary form draft was discarded. Website tab restored to the original customer Contacts page. Metro and the API remain running for the user's physical iPhone.

Remaining: same-theme and same-width visual acceptance, all populated/error/secondary states, large-text/tablet/Android runtime, and the device/provider acceptance items below. This entry does not certify exact app-wide visual parity. Physical sign-in is confirmed in the installation entry; older installation blockers below are historical.

## Physical iPhone installation — 2026-10-09

With the user's explicit authorization, Xcode created Apple Development signing credentials and provisioned the connected iPhone under their Personal Team. The physical arm64 Debug build succeeded and `devicectl` confirms Dation Business 0.1.0 (com.dationus.orgapp) is installed. Local signature verification passes, and the provisioning profile includes this phone and expires October 16, 2026 at 9:21 PM America/New_York.

Personal Team provisioning rejected the Push Notifications capability. This installation therefore uses a temporary empty entitlement file passed only to the device build; the repository's normal push configuration is unchanged. Remote push cannot be tested with this build. The initial separate Metro server on port 8082 was replaced by the single-server setup described below; do not reuse the old 8082 connection. The API health check and bundle preparation pass. Both devices must remain on the same local network and the Mac's services must stay running.

First launch initially required the user to trust their developer profile. A subsequent device launch succeeds. The phone then reported a sign-in failure: its actual loaded JavaScript still used localhost despite a separate server process override. Consolidated to one Metro server on port 8081, changed the ignored .env.local API URL to this Mac's LAN address, and cleared the bundler cache. A temporary unauthenticated health check executed on the iPhone now returns HTTP 200 from the LAN API; removed that diagnostic immediately. The user then confirmed successful sign-in on the physical iPhone. Physical Face ID/photo/payment acceptance remains pending. Do not treat installation alone as device acceptance. No tracked application source or production signing/push configuration changed.

## Inline schedule exceptions follow-up — 2026-10-09

Worker time-off and branch special-hours creation now expands within its page above the exception list, following the website's inline flow. Type/repeat controls precede dates and custom hours. Existing exceptions use compact bordered rows. Removal keeps its confirmation sheet, and cannot replace an open creation draft. The shared inline form retains fade-out, reduced-motion handling, single-flight writes, uncertain-result protection and guarded Cancel/navigation. Added a fresh branch-scope check before submission, including global worker exceptions after branch-limited access arrives.

Verification: **435 app tests**, TypeScript, lint and all three JavaScript exports pass. Regressions cover inline placement, removal confirmation, changed branch scope, global-scope denial, invalid dates and the valid scoped request. On the simulator, opened the demo worker's form, entered an unsaved reason, verified Cancel → Keep editing preserved it, then Discard closed the form and reopening showed a clean reason. No exception or schedule was saved. Screenshot: `/tmp/dation-inline-exceptions.png`.

Remaining: exact field sizing/grouping and calendar-to-form re-selection behavior still need alignment; populated branch/worker exception states, tablet/Android and same-theme visual comparisons are not accepted yet. This closes the separate-sheet difference, not full scheduling or app-wide visual parity. Physical iPhone installation remains blocked: Xcode Apple Accounts still shows Sign In. The three dependency advisories and payment/push provider prerequisites from the preceding entry remain open.

## Native rebuild, release readiness and customer card-save follow-up — 2026-10-09

- Cleared the UUID advisory with a narrowly scoped, tested Xcode-toolchain override. **Three underlying app advisories remain (22 package entries)**; see DEPENDENCIES.md. This is not a clean audit or release approval.
- Rebuilt the iOS simulator binary after refreshing generated CocoaPods dependencies, installed it, and verified authenticated startup, customer navigation and Account & payments. The physical iPhone is connected/trusted with Developer Mode enabled; installation still needs a signed-in Xcode Apple account and development signing identity. Android native compilation is still unverified; this Mac has no Android SDK/Java runtime configured.
- Aligned customer card-save creation with the website's inline Request card save button and email toggle (off by default), removing the extra expiry form. QR details now show expiry, Open and Cancel this request; native Share remains the mobile equivalent. Request history uses compact rows. Creation rechecks current requests, actor/workspace/permission and reuses an active link rather than creating a duplicate. Existing uncertain-result and single-flight protections remain.
- Compared the actual website and rebuilt simulator customer Account & payments panels in dark mode; restored the simulator's original light appearance afterward. No customer/card/booking records, links or emails were created. Native screenshot: `/tmp/dation-card-save-native.png`. Populated request/card states have regression coverage, but still need real-provider acceptance.
- Read-only Stripe readiness: local credentials are test-mode, eight connected test accounts exist (three charge-enabled), but no enabled Connect webhook is configured. No payment/refund/reconciliation operation ran. Push remains disabled with no project/access-token configuration, so no live push delivery can be claimed. Follow PUSH_NOTIFICATIONS_SETUP.md for provider setup.

Validation: **433 app tests**, TypeScript, lint, Expo dependency compatibility and iOS/Android/web JavaScript exports pass. New regressions cover inline card-save defaults, active-link reuse, account changes during preflight and actual Xcode UUID generation/collision handling. Successful iOS simulator compilation does not prove physical Face ID, camera uploads, push delivery, Android behavior or live Stripe workflows. Full app-wide visual parity remains open; the route inventory is not visual acceptance.

## Cross-repository commit review — 2026-10-09

Reviewed the pending app/backend/Org/customer/Superadmin work, concentrating on session replacement, biometric credential storage, worker booking authorization/recovery, payment replay handling, image upload boundaries, notification destinations and CI coverage. Fixed the customer site's missing route-test CI step. Updated the app to the current compatible Expo 57 patch matrix after the online compatibility check failed; see DEPENDENCIES.md.

Fresh checks pass: app TypeScript/lint and 429 tests; all three platform JavaScript exports; all 21 Expo Doctor checks; all 55 website routes accounted for (three browser handoffs). Backend passes 428 unit tests and all 23 integration files / 607 tests against a fresh disposable PostgreSQL database. Org website build and 172 tests, customer build and 11 tests, and Superadmin build and five tests pass. The disposable database was removed. Pending source files were checked for merge markers, private-key/live-provider-secret patterns and accidental credential filenames; no matches were found. These bounded checks are not a penetration-test certificate.

Production dependency audits are clean for backend and the three websites. Four underlying app advisories remain (31 propagated entries); release is still blocked on dependency remediation and native/device/provider acceptance. Exact visual parity remains unfinished as detailed below. No live business data, payments, email delivery, production configuration, pushes or deployments were performed by this review. Local commits preserve this reviewed implementation; they do not certify release readiness.


## Customer contact, profile and booking-history refinement (2026-10-09)

Continued the page-by-page comparison against `CustomerDetailPage.tsx` and `ContactRows.tsx`, including the responsive website's Contacts view/edit states at 402px.

- Contact cards now use the website's inset headings, 20px padding, 16px section spacing and no extra header divider. Editable empty rows have dashed outlines, compact add actions and primary-contact highlighting. Shared contact groups use two columns on wider screens; sharing consent still gates account identity/contact data.
- Profile content is bounded to the website's 768px width. Header actions move beside identity on larger screens, while mobile Save/Cancel remain in the bottom bar. Profile fields, notes and contacts use the shared exit/enter transition host when toggling edit mode, respecting reduced motion. Removed the duplicate Status label.
- Account panels now use measured two-column widths at desktop size. Shared account profile contacts use the website's compact four-contact summary; the Contacts tab remains the full list. Recent invitations use bordered compact rows.
- Booking history replaces nested cards with compact date/time, service/branch, worker/price and status/action rows. Added the previously omitted recorded total, formatted in the booking's currency. Preserved pagination, branch timezone, customer/enrollment filters, actor-scoped reads, booking/rebooking permissions and the prohibition on rebooking class sessions through the appointment form. Added navigation guarding for unsaved customer edits.
- Added English, Spanish and Russian empty-booking copy.

Runtime: inspected native profile, Contacts view/edit, Account & payments and a populated customer booking row on the iPhone simulator. Added an empty local email draft, switched to Details and back, verified it remained, then Cancel restored the original empty contact list. Opened the booking row and verified the correct customer's appointment. Compared website contact read/edit structure; discarded the website's temporary blank row. No customer, booking, invitation, card or payment data was saved/sent. Screenshots: `/tmp/dation-customer-contacts-review.png` and `/tmp/dation-customer-bookings-review.png`.

Validation: TypeScript, lint and **429 app tests pass**. Booking-history regressions cover the recorded total, guarded navigation, class-session exclusion and completed-visit action. Existing sharing-consent/card-request tests pass. iOS, Android and web exports pass; all 55 website routes remain accounted for (three browser handoffs).

Remaining: same-theme pixel comparison (website dark/native light), populated shared-contact/card/invite states, large-text/tablet/Android runtime, card-save request form alignment and remaining app-wide page/state acceptance. Native touch targets, explicit Add booking and paginated booking history remain mobile adaptations; this is not a claim of exact app-wide visual parity.

## Dashboard range alignment fix (2026-10-09)

Fixed the reported off-center Month highlight. The dashboard no longer places this control in an unconstrained horizontal scroll container. Its four buttons share bounded equal-width space, center their labels, and can wrap longer labels without overlapping. The shared segmented control now measures each button's actual position/width instead of deriving the highlight from total container width. Border/padding sit outside the measurement coordinate space; geometry changes snap into place while selection changes retain the spring animation and reduced-motion behavior.

Validation: TypeScript, lint and **427 app tests pass**, including measured bounds after resizing and reduced-motion alignment. Updated the existing animation regression to use real button layout events. Verified Month and Lifetime selection alignment on the iPhone simulator and restored Month. Screenshot: `/tmp/dation-range-aligned.png`. Other phone widths are covered by layout regression tests, not additional device screenshots. This entry does not change the outstanding app-wide visual acceptance scope.


## Worker header, access and schedules follow-up (2026-10-09)

Compared the Org website's WorkerEditPage, WorkerPermissions and ScheduleTab/ExceptionsSection with the native worker panels.

- Moved worker profile Discard/Save changes into the page header. Save retains the native review confirmation. Kept one tab-transition host across worker panels and clear discarded profile drafts when changing tabs.
- Added a pending/declined worker invitation banner across tabs with the website's explanation and resend/invite-again action. Resending retains explicit confirmation, current-invitation checks, branch/actor/workspace checks and uncertain-response protection. Staff resend behavior remains in its existing editor.
- Replaced the plain worker permission checklist with the website's Appointment actions and Payment actions groups, icons, descriptions, switches and Save access control; added local Discard. Fixed this path's missing single-flight, actor/workspace/preflight and uncertain-response protections. Current server permissions are checked before overwriting, and booking/payment grant requirements remain backend-authoritative.
- Changed schedule branch selection to tabs and aligned the weekly/exception headings. Removed assignments cannot leave an editable stale branch selected; an unassigned fixed branch shows guidance. Switching branches clears a date-specific exception request and its open form. Branch-reference failures now show retry instead of an editor with incomplete reference data.
- Made exception rows compact with readable type labels, localized dates, time/reason and yearly-repeat information.
- Fixed a functional calendar gap: worker time off and custom-hour exceptions were not passed to the shared calendar. It now receives global plus selected-branch exceptions, so its preview overrides weekly hours correctly. Branch calendars retain their own exception query.

Runtime: on the iPhone simulator, inspected header Save/Discard, grouped worker access, branch tabs, weekly list and calendar. Switched schedule branches. Toggled a temporary worker permission draft and discarded it, restoring the original switch and disabled Save. Edited a temporary profession, switched tabs through the discard prompt, returned and verified the original profession and clean form. No permissions, schedules, invitations or business data were saved/sent. Preview: `/tmp/dation-worker-access-review.png`.

Validation: TypeScript and lint pass; **425 app tests pass**. Added regression coverage for real mutation guards (double tap, actor/workspace change, stale permissions, lost responses and stale invitations), draft reset, branch selection and calendar exception wiring/rendering. All 55 website routes remain accounted for. iOS, Android and web exports pass.

Remaining: same-theme side-by-side visual acceptance, live pending/declined invitation banners, populated exception/review states, detailed schedule editor/calendar layout, tablet/Android runtime and remaining app-wide page/state acceptance. Website time-off forms are inline while native still uses a sheet; this and other unverified states are not declared an exact visual match.


## Worker profile and reviews follow-up (2026-10-09)

Compared the website's `WorkerEditPage.tsx` and shared `ReviewsPanel.tsx` with the native worker editor and branch/worker reviews.

- Added the worker profile's live summary, profession/about field guidance, booking/tipping explanations and changed-source translation notice. Worker tab content uses the shared transition component.
- Replaced generic branch/worker review cards with rating summary, five-star distribution, customer feedback, appointment context, localized dates and ten-row pagination. Branch reviews name the worker; worker reviews name the branch. Aggregate scores/counts use the server summary rather than the current page. Distribution animation respects reduced motion.
- Fixed Discard resetting assigned branches in backend order instead of the primary-first order used at hydration. Both now share a non-mutating helper, preserving the primary branch and returning the form to a clean state.
- Added English, Spanish and Russian copy. Existing permissions and mutation safeguards remain in place. No backend or website files changed.

Runtime: checked the worker Profile and Reviews tabs on the iPhone simulator. Verified the empty review card, preference descriptions and summary. Typed a temporary profession draft, observed the live summary and source-change notice, then confirmed Discard restored the original profession, primary-first branches and disabled change buttons. No profile, branch, permission or other business data was saved. Screenshot: `/tmp/dation-worker-profile-review.png`.

Validation: TypeScript and lint pass; **414 app tests pass**. New tests cover review context, server aggregates/pagination, empty reviews, scoped requests/cancellation and primary-branch preservation during discard. All 55 website routes remain accounted for. iOS, Android and web exports pass.

Remaining: populated review visual acceptance, worker header action placement/invitation banner alignment, worker access/schedule secondary states, same-theme side-by-side comparisons, tablet/Android runtime and the remaining app-wide page/state acceptance. This is a focused improvement, not completion of exact app-wide visual parity.


## Shared translation panels follow-up (2026-10-09)

Compared the website's `TranslationsTab` and `TranslationStatusNotice` with the app's shared translation component.

- Replaced the nested translation editor dialog with inline editing, grouped Original/Russian/Spanish panels, source metadata, colored status badges, compact actions and responsive columns based on actual panel width. Unknown locale data falls back to a readable code instead of crashing.
- Organization-wide translations now use the website's content tabs, two-column language/status filters and primary content-language control with an explicit regeneration warning and confirmation. Regenerate all is disabled for the manual-only view; manual translations remain protected by the backend.
- Added website-style add-on notices for changed source text, pending/stale translations and failures. Status reads require translation permission; changed-source warnings still work without it.
- Translation writes now use the existing actor/workspace/permission/single-flight/uncertain-response guard. Query keys include the actor. Inline drafts are protected across filters, pagination, parent add-on tabs and modal closing; local discard prompts stay visible inside native dialogs.
- Added the worker translation panel’s missing Profession/About hints and empty-content guidance. Reused website English/Spanish/Russian copy. No backend or website files changed.

Runtime: inspected the empty service translation view, status choices and disabled Regenerate all for Manually edited. Inspected the organization-wide header, content tabs, primary-language control and populated original/Russian/Spanish cards. Opened an existing translation inline, typed a temporary draft, verified Cancel → Keep editing preserved it, then Cancel → Discard restored the original display. No translation, language setting or regeneration request was saved/submitted. The simulator's accessibility tree stopped exposing the long populated view; touch/coordinate interaction remained responsive and was verified using screenshots. This was a tooling limitation, not a reproduced app freeze.

Validation: TypeScript and lint pass; **409 app tests pass**. Added regressions cover status priority, unknown locales, draft cancel/discard, write targeting, uncertain writes, guarded filters, manual-only regeneration, nested sheet/parent-tab closing, scoped access and language confirmation. All 55 website routes are accounted for. iOS, Android and web exports pass.

Remaining: same-theme visual comparisons for all translated entity pages, populated add-on status/edit states, tablet/Android runtime and the remaining app-wide page/state acceptance. Full app-wide visual parity remains open.

## Add-on editor and modal follow-up (2026-10-09)

- Replaced the generic add-on form with the website's specialized field grouping: name, description, side-by-side additional time/price, inherited or named tax category, change reason and confirmation. Existing add-ons expose their own Details/Translations tabs when permitted.
- Tax categories load from the existing organization endpoint and can be searched by name/description, with loading, retry, empty and load-more states. Raw Stripe codes are no longer editable fields.
- Availability now exposes the Offered switch. It opens the audited override confirmation before writing, as the website does; inherited parent restrictions remain enforced.
- Editor payloads preserve the add-on's currency, accept valid zero terms, validate tax/time/price/reason, and do not accidentally reset active status or sort order.
- Specialized and shared modal forms now show their discard confirmation inside the active Sheet. This prevents iOS from hiding the global prompt behind an existing modal. Inline forms retain their existing navigation guard.

Runtime: on the iPhone simulator, opened Create add-on, selected Different tax category, searched and selected General - Services, verified Keep editing retained the temporary draft and Discard returned to the service page. Inspected and corrected field spacing. No add-ons, tax settings or other business records were saved. Populated edit/translation/Offered states are covered by component tests, not a live saved add-on.

Validation: TypeScript and lint pass; **400 app tests pass**; iOS, Android and web exports pass. Tests cover payload validation/currency/zero values, confirmation reset, local modal discard and Offered-switch confirmation behavior.

Still open: populated add-on visual acceptance, translation status/detail panels, all-theme/tablet/Android comparisons, remaining page/state alignment and physical-device acceptance. This closes the specialized editor and Offered-switch gaps listed in the previous entry, not full app-wide visual parity.

## Service add-on follow-up (2026-10-09)

Compared `ServiceAddonsTab.tsx` on the Org website with the native service tools. The app previously nested every add-on in large cards, lacked the separate Availability tab and did not expose translations for individual add-ons.

- Added website-style catalog headings, compact rows, Copy/Add actions, pricing/duration/tax captions, Retire terminology and the add-on translation action (scoped to SERVICE_ADDON and its own id).
- Added an Availability tab with branch/worker selection, inherited/effective availability, duration and price, override editing and an audited restore-inherited-settings action. An inactive parent cannot be enabled by a child override. Zero duration/price overrides remain valid; worker settings are isolated by branch assignment.
- Copy now disables submission while source data is fetching or failed, supplies loading/empty feedback, and protects unsaved source/reason/selection drafts. Its close confirmation remains inside the native modal: simulator testing caught a hidden global discard prompt when a second modal was opened over it. The corrected flow confirms before fading out.
- Added English, Spanish and Russian labels. Existing permission, audit-reason/confirmation, uncertain-write and backend authorization rules remain in place.

Runtime: inspected empty add-on catalog and copy form on actual services in the iPhone simulator. Entered a temporary reason-only draft, verified Close showed Keep editing/Discard, verified Keep editing retained the text, then discarded it and returned to the usable page. No add-ons, translations, assignments or business records were saved or changed. Populated rows, inheritance, translation target and reset payloads were tested in code; no populated add-on was available in the inspected services.

Validation: TypeScript and lint pass; **394 app tests pass**. Eight added service tests cover inheritance, branch isolation, zero values, explicit reset/audit payloads, disabled-parent validation, translation targeting and draft-close behavior. iOS, Android and web exports pass.

Remaining service visual differences: the add-on editor still uses the generic native field form (including a tax-code input) instead of the website's specialized editor; availability changes go through Edit/confirmation rather than the inline Offered switch; populated panels and all themes/devices still need visual acceptance. Full app-wide parity is not complete.

## Customer details, contacts and saved cards follow-up (2026-10-09)

Compared the responsive Org customer page at 402px with the iPhone 18 Pro native simulator. Website remained dark and native remained light; these checks establish inspected structure/behavior, not same-theme pixel equality.

- Customer headers now include the linked-account badge, business-record alias, square avatar and mobile-width Edit action. Profile fields use the website's compact labels, grouped rows and separators.
- Contacts now separate Business Emails and Business Phones from Shared Account Contacts. Business editors receive only business-owned records, never merged account rows. Shared identity, avatar and contact panels require the customer's sharing flag.
- Added the missing shared Account Profile panel. Saved cards now precede portal/invitation sections and show wallet authorization provenance, save date and booking-only restrictions. Booking-only cards cannot be offered as the default.
- An active card-save request suppresses duplicate creation. Email delivery defaults off, requiring an explicit choice. Open QR/share dialogs re-evaluate expiry and refreshed status; expired or completed requests no longer remain shareable through stale dialog state.
- Added English, Spanish and Russian copy for the new contact/account states.

Runtime checks: guest profile/notes, empty contact sections, populated business email/phone rows, editing and Cancel without changes, and linked-but-private account/saved-card empty states. No customer records, invitations, cards or payment requests were created, changed or sent. Shared-account and populated-card states are regression-tested; they were not exercised against a consent-sharing customer or real saved card in the simulator.

Validation: TypeScript and lint pass; **386 app tests pass**. Five added regressions cover business/shared contact separation, sharing consent, booking-only cards, explicit email choice, QR expiry and refreshed request status. iOS, Android and web exports pass. Route audit accounts for all 55 website routes, including three browser handoffs.

Still open: full app-wide visual acceptance, populated shared-account/card/request states, tablet/Android/native dark-mode comparisons and physical-device/live-payment testing. Card-save creation still uses a native confirmation form (including expiry) rather than the website's inline email toggle. Route coverage is not exact visual parity.

## Booking details and payment breakdown follow-up (2026-10-09)

Compared a cancelled class booking and an unpaid service booking on the actual Org website at 402px with the iPhone 18 Pro native simulator. Website retained dark theme and native retained light theme; these are representative state checks, not same-theme pixel equality.

- Appointment rows now have the website's separators, compact uppercase labels, minimum row heights and two-column divider treatment. Booking section corners/padding and customer text follow the source. Payment terms include the booking's recorded status.
- Add-ons use a compact section heading/action and separate name, duration/description and price. An empty add-ons section is hidden when adding extras is unavailable, as on the website.
- Added the missing payment breakdown: service/add-ons, tax, deposit, enrollment coverage, charged funds, tips, settled/pending refunds, net paid and remaining balance. The existing permission-gated tax-preview endpoint supplies estimates; when unavailable the app shows the same calculated-at-payment message as the website. Workers only request this endpoint with SEND_OWN_PAYMENT_LINK.
- Display accounting excludes failed/pending charges and keeps pending refunds separate from money already returned. Fully refunded allocations are not presented as new debt. Existing manual recollection-with-reason and server/payment-recovery rules are unchanged.
- Unavailable Record payment/saved-card/refund actions are hidden. Unresolved retries and eligible refunds remain available; the compact financial controls remove the empty nested Cards and refunds panel.
- Added English, Spanish and Russian labels for the breakdown.

Runtime verification: cancelled zero-fee balance, updated appointment rows, empty add-on suppression, and unpaid service summary ($45 service, $0 charged, $45 remaining) were inspected. The website and native app both returned the tax-unavailable fallback for the demo service. Opened the manual recording form without entering or submitting a payment. No bookings, payments, refunds or customer records were changed.

Validation: TypeScript and lint pass; **381 app tests pass**, including settled/pending/failed money, refund debt display, cancellation/waiver, enrollment/tax estimates, and financial action/recovery visibility. iOS, Android and web exports pass. Full app-wide visual acceptance, populated payment-history/dialog states, tablet/Android/native dark-mode comparisons and physical-device/live Stripe acceptance remain open.

## Management booking follow-up (2026-10-09)

Compared Bookings and New booking on the responsive Org website at 402px with the running iPhone 18 Pro simulator. The website retained its dark theme and native retained its light theme; this establishes inspected layout/action alignment, not same-theme pixel equality.

- New booking now uses the website's Appointment and Payment & notes grouping, descriptions, field placeholders, compact customer action and Cancel/Create footer. Payment options are available before the appointment is complete; Create remains disabled until the existing validation permits submission.
- Add booking preserves the selected calendar branch/date (or list branch). The branch is resolved through the authorized branch endpoint, only active matching records initialize it, and later user choices are not overwritten.
- Both Cancel and the in-page Bookings link use the unsaved-change guard. Payment-only drafts are included. In the simulator, an untouched form returned without a warning; selecting Record deposit only triggered the discard prompt, and Keep editing retained the choice. The temporary draft was reset; no booking, customer or payment was submitted.
- Spanish and Russian copy was added for the booking sections and remaining payment-policy/avatar descriptions from the preceding settings pass.

Validation: TypeScript and lint pass; **376 app tests pass**, including branch/date initialization and payment-only navigation regressions. iOS, Android and web exports pass. Native checks included the initial form, payment choices, deposit fields, notes and disabled Create footer. Backend and website code were unchanged.

Still outstanding: full app-wide visual acceptance, secondary/populated/error states, auth/public-link screens, native dark-mode/tablet/Android comparisons and physical-device payment/biometric/upload checks. Route coverage is not exact visual parity.

## Account, organization and worker follow-up (2026-10-09)

Continued live comparisons with the actual Org website at 402px and the iPhone 18 Pro simulator. The Mac was unlocked and runtime checks resumed. Website screenshots in this follow-up used its existing dark theme; native screenshots used its existing light theme. These checks establish layout/action alignment for the inspected states, not all-theme pixel equality.

Fixed and verified:

- Account settings: avatar/change/remove arrangement, compact email-change action, phone-number header/add action and primary/remove row, and compact save/password actions now follow the website hierarchy. Native biometric and device-notification panels remain available.
- Organization settings: contact/social icons, booking switch descriptions, payment-rule explanation, full-width logo action and compact cancellation tiers. Wrapped tier labels no longer misalign their inputs.
- Organization policy drafts: API decimal formatting and object-key order previously triggered a discard warning without any user edit. The comparison now normalizes monetary values and tier fields, while invalid nonempty drafts remain dirty. Verified untouched Policies → Booking navigation in the simulator; regression tests cover formatting, key order, empty tiers and invalid drafts.
- Worker booking: the normal form was missing its My day action (only the unavailable state had a back link). The form now has guarded My day navigation and website-style section headings. Last-name/email/phone-only drafts also participate in the unsaved-change guard. In the simulator, a temporary last-name-only draft triggered the warning, Keep editing preserved it, and clearing it allowed navigation without a warning. No booking/customer was submitted.
- Worker calendar: its hour labels previously scrolled off-screen horizontally. The hour column now stays fixed and follows vertical scrolling through a native-driven transform. Day headers, scale, legend, date range and current-time label follow the website. Verified a fresh screen mount, horizontal swiping to Sunday, vertical scrolling to evening hours, and Today returning to Friday/current time with aligned labels.

After-change native screenshots also inspected category rows, pre-visit questions, documentation, organization-logo panel, role directory and expanded built-in permission groups. No business data, credentials, permissions, payments or uploads were changed through these UI checks.

Validation: TypeScript and lint pass; **374 app tests pass**. The route audit accounts for 55 routes, including three browser handoffs. iOS, Android and web exports pass. These are code/bundle checks and representative iPhone simulator checks, not physical-device certification.

Still outstanding: remaining secondary/populated/error states and auth/public-link screens; native dark-mode, tablet and Android runtime comparisons; real-device payment/biometric/upload acceptance. Full app-wide visual acceptance remains open. Route coverage must not be described as an exact visual match.

## Responsive website-to-native comparison (2026-10-09, live simulator pass)

Compared the actual Org website at a 402px phone viewport with the running iPhone 18 Pro native simulator, using the same organization and light theme. The older localhost:5196 fixture is not evidence of native visual parity. This pass found significant differences despite complete route coverage; exact app-wide visual acceptance is still open.

Implemented in this pass:

- Shared page/card spacing, responsive header arrangement, readable Inter font weights and matching line heights. Fixed clipped report values caused by large text inheriting a small body line height.
- Dashboard financial cards and zero-data chart states, tab/range controls, financial breakdown and localized dates.
- Website-style service cards, grouped customer rows, directory filters and pagination with page counts, numbered navigation, page jump and page-size controls. Customer remove actions remain separate from row navigation.
- Branch hours controls, day-off/reset behavior, worker/service assignment filtering and row labels; service/customer detail headers, tab icons and save/cancel arrangements.
- Booking list rows with customer, service, worker, payment and policy information, inline status actions and a separate action menu. Existing payment/replay and permissions guards remain in place.
- Class program cards and enrollment form/list structure, inline payment/status actions and shared refund review. Restored Pause/Resume for course and visit-pack enrollments, which the backend supports. Enrollment refund review now uses the guarded workspace action helper.
- Team directory cards, primary-branch labels, contextual action menu and pagination. Role directory now selects an initial profile, separates system/custom roles, displays assignments and uses grouped access panels; built-in roles show granted access and custom roles keep dependency-aware permission switches.
- Transactions Stripe reconciliation banner, branch/date/channel filters; worker earnings export emphasis, metric spacing and explanatory notes; recovery report metrics and empty chart state.
- Waitlist empty state, day-closure form/history grouping, cancellation-recovery filters and empty state; customer follow-up/reminder settings actions, badges, compact interval controls and empty states.
- Pre-visit questions now use one grouped list with service icons and inline actions. Categories match the website's header wording, image placeholders and order captions while retaining the shared guarded drag/drop flow. Organization settings has the website-style logo upload panel and optional business-type label. Documentation note styling follows the website source.

Evidence: live side-by-side comparisons were made for dashboard, branch list/edit panels, customer/service lists and details, bookings, class programs/enrollments, team, transactions, worker earnings, recovery/scheduling pages, follow-up/reminder settings, roles, pre-visit questions, categories and organization settings. Updated reminder controls and the role directory were inspected in the simulator. Some final changes (including category, pre-visit, organization-logo and permission-switch refinements) still need a fresh after-change screenshot. No business bookings, payments, refunds, invitations or deletions were submitted in this pass.

Validation: TypeScript and lint pass; **372 app tests pass**. Regression coverage includes separate row actions, permission-gated shortcuts, pagination bounds, booking balances, Stripe banner states, enrollment Pause/Resume/refund selection, text line heights and system/custom permission rendering. Route audit accounts for all 55 website routes, including three browser handoffs. iOS, Android and web exports pass; exports are bundle checks, not physical-device acceptance.

Remaining acceptance: complete the after-change screenshot sweep, secondary dialogs/forms and auth/worker/public-link states; compare tablet layouts and dark mode; run physical iOS/Android interaction checks. That earlier sweep stopped when the Mac locked; the follow-up above records the checks completed after unlocking. No page is certified pixel-identical merely because its route exists or its tests pass.


## Dialog discard-guard review (2026-10-09)

Confirmed that closing ServicePrice bypassed its registered unsaved draft, while opening it without changing anything incorrectly marked it dirty. Its Sheet now uses the existing discard confirmation scoped to the price draft, and untouched values stay clean. Discarding that dialog does not approve discarding the containing service form.

CategoryEditor previously checked only its own name/color draft on Cancel, and omitted the close guard entirely when those fields were unchanged. Both close paths now check the editor's image/translation drafts as well, preventing a selected but unsaved replacement image from disappearing without confirmation. Busy operations remain blocked by the shared guard.

Verification: four regressions using the real unsaved-changes store failed before the fix and pass afterwards. TypeScript, lint and all **362 app tests pass**. Reviewed the shared FormSheet/Sheet integration and navigation guard source; this is not a new app-wide visual or physical-device certification.

## Dialog identity and service-price review (2026-10-09)

Fixed retained editor identity across rapid close/reopen: SheetPresence now changes its subtree key only on a new opening, preserving the outgoing editor during its fade but preventing the next opening from inheriting field values, confirmation state or record IDs. Ordinary field updates and exit callbacks do not change that identity. Compared the website dialog and category form lifecycle while reviewing this path; this is a native lifecycle correction, not a full visual acceptance claim.

ServicePrice now uses an immediate in-flight ref in addition to render state, preventing duplicate price POSTs from two taps before React commits a rerender. Before sending, it rechecks the active actor, organization, management mode and UPDATE_SERVICE permission; stale completions do not show success or update cached state for a changed context. Existing backend authorization remains authoritative.

Verification: all six new regressions failed against the prior code and pass with these fixes. TypeScript, lint and all **358 app tests pass**. This pass did not repeat physical-device or live-backend testing and did not submit real price changes.

## Category media and partial-save review (2026-10-09)

Fixed the inline category editor's Remove image action: it now supplies the same category PATCH with `image_url: null` as the dedicated photo screen, inside EntityImage's existing authorization, confirmation and refresh-recovery flow. Previously the absent callback reached the generic Access denied fallback.

Replaced the editor's permanent saved flag with a committed field baseline. If the category creation succeeds but its optional photo upload fails, later name/color edits once again register an unsaved draft; returning those fields to their committed values clears the draft without creating another category. A second failure while refreshing after the upload error is now caught and displayed instead of escaping as an unhandled promise rejection.

Verification: missing-removal and unsaved-draft regressions reproduced before the fixes. Four focused tests pass, as do TypeScript, lint and all **352 app tests**. Reviewed the shared photo controls and dialog/unsaved-draft integration in source. No real images were deleted, and no live upload or physical-device run was performed for this pass; broad visual acceptance remains separate.

## Accessible reorder follow-up (2026-10-09)

Confirmed that category accessibility increment/decrement actions bypassed the shared animated drop handler and its pending/read-only checks. They now resolve the item by its current key and use the same start, settlement, save and cancellation path as touch dragging. A second accessibility action cannot start another move while the first is pending; stale handlers cannot write after read-only access arrives. Unknown or unmeasured rows cannot begin dragging.

Verification: both new regressions failed before the fix and pass afterwards. TypeScript, lint and all **348 app tests pass**. This was a focused source/test review of reorder interactions; physical VoiceOver/TalkBack acceptance has not been performed in this pass.

## Gallery and category reorder follow-up review (2026-10-09)

Confirmed and fixed two lifecycle gaps in the shared reorder flow. Category sorting returned from its write before the background query invalidation supplied the new order, allowing an apparent rollback before the final order arrived. Its guarded mutation now awaits an explicit authoritative refetch, including refresh failures. Gallery drop writes queued for the next microtask now recheck mounted state, cancellation, read-only/disabled access and the expected order before calling the save handler. Existing backend authorization and expected-order conflict checks remain unchanged.

Verification: new regression tests reproduced both issues before the fixes. TypeScript and lint pass; **346 app tests pass**, including delayed category refresh, refresh/write failure and drop cancellation, unmount, permission and order-change cases. This follow-up was a focused source and regression-test review; physical-device animation/performance acceptance and the wider visual parity matrix remain separate outstanding checks.

## Gallery drop/save handoff correction (2026-10-09)

Fixed a double-positioning jump: gallery refresh could replace the physical row order while the previous order's drag transforms were still active. Reordering now retains its measured row order until both the drop animation and save finish, settles the dragged row into its exact slot, and rebases transforms before committing the refreshed order. Photo URLs are resolved by photo key, so a refreshed array cannot swap images inside retained rows. Actions stay locked through settling; refused saves animate back, and unmount, width changes and removed rows release animation waits. The shared category reorder component receives the same handoff correction. Reduce Motion skips the animation wait.

Verification: TypeScript and lint pass; **339 app tests pass**, including new cases for unequal-height drop slots, fast/slow saves, rollback, unmount, transform rebasing and removal during a pending drop. In the running iPhone simulator, dragged the second demo-service photo into the cover position, verified the saved order and unlocked controls, then dragged the original cover back and restored the starting order. This checks native interaction and persisted ordering; it is not frame-by-frame performance certification on physical iOS/Android devices.

## Dialog exit lifecycle correction (2026-10-09)

Confirmed the gallery Remove image dialog's Cancel and mutation handlers cleared parent state before its existing exit animation could run. The same lifecycle gap affected other confirmation and editor sheets. Added a shared SheetPresence boundary at 49 conditional dialog/editor locations, retaining the last rendered dialog until the panel finishes exiting. The dialog still uses the website's 200ms panel and 150ms backdrop timings. Nested editors inherit an outgoing parent; stale completion callbacks cannot remove a reopened dialog. Existing animated close paths join the same completion instead of replaying the animation or repeating callbacks.

Closing sheets, header popovers and choice dialogs are inert to touches and hidden from accessibility interaction. Busy/unsaved-change guards remain in place; clearing an entire screen/workspace still removes its overlays immediately. Reduce Motion skips retention, and native Android picker dismissal stays platform-controlled. Inline FormSheet editors also fade when dismissed.

Verification: TypeScript and lint pass; all **332 tests pass**, including six new regressions for retention through exit, nested closure, rapid reopening, reduced motion and completion observers. In the running iPhone simulator, opened the actual demo-service Remove image dialog, cancelled it, reopened it and used the close icon; both returned to the unchanged two-photo gallery without a stuck overlay. No removal or other data mutation was submitted. This is lifecycle/timing validation plus representative native checks, not a frame-rate certification for every device or proof of the separate full visual-parity acceptance matrix.

## Extended visual implementation pass (2026-10-09)

The Org website's source components and live responsive page are the reference. This pass replaces the known map, sheet, secondary-panel and generic-card differences below. It **does not certify every route/state/device as pixel-identical**. Route coverage, source comparison, simulator inspection and physical-device acceptance remain separate evidence.

### Implemented

- **Branches:** embedded 224px Google location preview, including native map isolation and retry; inline payment overrides and public-booking controls; direct date-cell exception editing; expanded worker/service rows with search and status controls; worker schedules and assignment settings/prices in the branch workspace. Details, policies, hours and secondary panels use the website's section ordering and responsive columns.
- **Services and assignments:** inline base price and policy fields; phone bottom save controls; branch/worker overrides, effective prices and assignment settings inline; simplified lifecycle-only actions. Price selection excludes expired and future rows. Details and price writes retain separate recovery behavior when only one step succeeds.
- **Customers:** portal/account and invitation panels; compact editable contact rows with primary stars, labels and remove actions; website-style creation sections and invitation choice; duplicate suggestions and explicit separate-record creation. Blank contact rows are removed from the request and a remaining contact becomes primary when the previous primary is removed.
- **Categories and media:** compact sortable image rows, inline edit-image controls and translation tab; image selection during category creation. A confirmed category ID is retained before the optional image upload, so upload failure cannot create the category twice. Organization creation also accepts a logo and retains the created organization when optional media fails.
- **Bookings:** appointment/customer/notes/outcome/timeline sections, pre-visit answers, inline add-ons and embedded payment tools; wide two-column layout and phone section ordering. Timeline values are formatted rather than rendered as raw change JSON. Existing collection/refund/replay guards remain connected.
- **Classes:** Calendar / Programs / Enrollments navigation, icon tabs, Calendar/List segmented control, bounded month calendar with Today/count/legend, phone agenda and wide grid, program metric cards, embedded three-step scheduling, compact roster and inline capacity/minimum/cutoff settings. Calendar and list now use scheduled sessions as on the website; the count covers the same selection collection rather than just visible month rows.
- **Worker pages:** three-column My day summary and compact search/empty states; weekly hours and appointments, Today/focus behavior and current-time indicator. Appointment widths are calculated per overlapping cluster, so a later isolated visit uses the full column.
- **Dashboard, payments and reports:** range/chart segmented controls, compact transactions with branch/type/status/date filters, earnings filters and summary, selectable paired recovery bars with axes and legend, compact attention items, follow-up panels and responsive waitlist/closure/recovery filters.
- **Team:** named staff/worker tabs and section groups, atomic role/branch/permission review, wider editor columns, roles sidebar, responsive team cards and debounced search. Invitations now use Identity, Staff, Worker, Personal note, Summary and What happens next sections, without a duplicate global back row.
- **Pre-visit forms:** editor/history columns on wide screens, compact question removal and phone action footer; fields are disabled while publishing.
- **Final route sweep:** Bookings now has the website's collapsible list filters, separate calendar/list scopes, service and multi-status filters, automatic customer search, Clear and filter-scoped CSV export. Account settings uses the website's 672px maximum width. Invitation cards show the organization image, role/access sections, personal message and paired actions in a centered layout. Legal pages use one article card, summary panel, effective date/version and Terms/Privacy cross-links. Customer handoff screens also use the centered layout. Square avatar images now retain square corners.
- **Account/setup/help:** website-style registration and recovery layouts, centered verification presentation and guarded resend cooldown, profile setup, organization settings widths, and the full documentation article layout with topic navigation. Native Inter weight selection is corrected centrally; static font files now render requested medium/semibold/bold weights consistently.

### Verification performed

- `npm run check`: TypeScript and lint pass; **326 tests pass**. Added or extended regressions cover policy and assignment payloads, current-price selection, customer creation/contacts, team permission review, booking history, worker overlap widths, booking-list/CSV filter scope and native JSX text placement. Existing chart/refresh checks were updated for the new segmented controls.
- `npm run audit:web-routes`: **55 routes accounted for**, including the **three existing browser handoffs**. This checks destinations, not visual similarity.
- `npm run export`: iOS, Android and web bundles all succeed. The new map module was also linked in a successful local iOS development build earlier in this pass.
- Read-only checks in the running iPhone 18 Pro simulator covered branch details/map/hours/assignment panels, service and customer workspaces, customer creation/contact rows, booking detail/payments, Classes calendar/scheduling/roster, Team invitation, dashboard controls and documentation. No bookings, customer records, invitations, permissions or payments were submitted for these visual checks.
- The real authenticated Org website was inspected at a 390px mobile viewport; the Classes comparison caught extra native filters, incorrect control style and session-count scope, all corrected. The temporary browser viewport was restored afterward.

### Acceptance still open

This is a substantially expanded implementation pass, **not a completed exhaustive visual sign-off**. The route inventory now records the actual level of evidence for each affected route instead of treating all routes as either identical or wholly untouched.

- The Mac locked before the final Bookings/invitation/legal screen changes could be inspected in the simulator. Those changes pass code checks but still need visual acceptance after unlocking.
- Every nested loading/error/empty/dirty/permission state has not been exercised side-by-side. Unreviewed routes retain an explicit unverified status in the inventory.
- iPad/Android native layout, keyboard, safe-area, large-text, landscape, light/dark and Spanish/Russian screen-by-screen acceptance still needs to be run. Responsive code and exports are not a substitute for those checks.
- Native adaptations remain explicit: image selection uses the device picker (not desktop external-file drop); some website dialogs open a native sheet/detail screen; registration verification remains an in-memory step in `/register`; new-booking payment requests still open Payments for review before sharing. Customer invitation/payment/card routes retain their website handoff boundary.
- Device biometrics, push, universal/app links and Stripe/live payment acceptance remain release work. No new assertion about current dependency advisories or backend integration results is made by this UI pass.

The October 8 list immediately below is historical. Its specific map, policy-sheet, price-sheet, footer and customer-panel implementation gaps are superseded by the changes above; its warning about exhaustive visual acceptance still applies.


## Gallery touch drag correction (2026-10-08)

Branch and service galleries now have the website's grip handles and real touch drag-to-reorder, with rows moving around the dragged photo, automatic cover selection from the first photo, and immediate persistence on drop. Arrow controls remain available. Native page scrolling is held during a grip gesture; edge scrolling uses window measurements and native scrolling is released after touch-end to prevent an iOS fling. Reduced-motion users keep direct tracking without the scale/settling animation.

The compact bordered rows, cover color, format/count line, right-aligned actions and dashed upload area follow `OrgPlatform/src/components/services/PhotoGalleryEditor.tsx`. Normal gallery views no longer show an unnecessary full-width Refresh button; refresh remains available for loading errors and uncertain writes. The native library picker and explicit upload confirmation remain; this is not a claim of desktop external-file-drop or multi-file upload parity.

Drop writes preserve the exact starting `expected` order, recheck authorization, refuse overlapping writes, and require a refresh after a lost/failed response. Cancelled, unchanged, multi-touch, resized, stale-data and newly disabled drags do not save. Tests cover geometry, persistence, gesture cancellation/access changes and scroll release. iPhone 18 Pro simulator: moved the demo service photos down and up, confirmed the cover and saved order changed, verified stable viewport after the scroll fix, and restored the original purple/teal order. Physical Android/iPad drag testing remains outstanding. This closes the missing touch-reorder interaction, not the remaining page-by-page visual audit.


## Visual parity correction — branches, customers and services (2026-10-08)

The user's branch screenshots demonstrate that route coverage and available actions were being mistaken for visual parity. **The app is not yet an exact visual copy of all Org website pages.** Earlier route/action checks do not establish that. The website's actual page source and responsive layout are the reference; generic native record summaries are not an acceptable substitute for its editors.

Implemented in this pass:

- Branch list: Add branch action, 12 rows per page, Active/Inactive groups, search-as-you-type, website-style card details/status, and Edit in the action menu. Editable cards open the full branch editor directly.
- Branch workspace: named Edit heading and contextual return arrow; Discard changes and Save changes; Details / Policies & booking / Hours / Workers / Services / Reviews / Translations. Details follows Basic info, Contact, Address, gallery and location sections. Time zones use friendly names, State is a selector, status uses the website's green treatment, and larger widths use columns.
- Branch hours: Monday-first compact rows, split ranges, add/remove, copy to weekdays/weekend/all/a specific day, reset-day, and a month calendar using branch-local dates and dated exceptions. Closures take precedence over custom hours, including recurring annual exceptions. Editing the week remains a draft until Save.
- Customer detail: actual customer heading, Details / Contacts / Account & payments / Bookings; profile and contacts edit inline with Edit/Cancel/Save. Parent drafts survive tab changes; child drafts still get a leave confirmation. Existing payment/account tools and related bookings remain connected.
- Service detail and legacy edit route: one named workspace with cover, status, metrics, Overview / Add-ons / Branches / Translations / Audit history. Overview contains the gallery and Identity / Time / Class billing (when applicable) / Pricing / Booking & publishing sections. The booking-format selector was missing and is now connected. Tablet-width cards use columns. Read-only roles can view the gallery without mutation controls.
- Shared cards now use website-style mobile/tablet padding and section headings. Page back links retain their contextual labels while still using navigation history when available. Header titles distinguish Service, Customer, Branch and Worker. Added localized screen text in English, Spanish and Russian.

Save behavior: branch edits remain on the editor after success and use the returned canonical record; service edits also remain inline and reload confirmed state. A successful service PATCH followed by a failed GET is explicitly locked for refresh, not retried. Synchronous write guards and fresh workspace/permission checks prevent duplicate submissions and writes after access changes. Customer updates retain stale-record checks and the shared guarded mutation hook.

Verification in this pass: TypeScript and lint pass; all **302 app tests** pass, including new branch/customer/service workspace and hours tests. The 55-route inventory audit passes. Expo export succeeds for iOS, Android and web. Read-only navigation/layout checks were performed in the running iPhone simulator for branch list/details, both hours views, service detail, customer detail and inline contact editing. No live customer/branch/service record was saved for these visual checks. Export is not an Android native build or physical-device validation.

**Historical remaining differences from October 8 (see October 9 update above):**

- Branch location preview still opens an external map rather than displaying the website's embedded map. Branch payment overrides still use a separate sheet; Workers/Services secondary panels retain parts of their previous native layout. Adding a dated exception from a calendar cell is not yet the website's direct flow (the existing exception editor remains below the calendar).
- Service base-price changes still use a dedicated price sheet, payment-policy changes have their own editor, and phone save controls are not yet the website's fixed bottom bar. Some branch assignment/price override panels retain their older native layout.
- Customer account/payment subpanels and create forms still need their own visual comparison; matching top-level tabs does not certify every nested state.
- All other routes still need a fresh side-by-side visual pass, including loading/error/empty/edit states, light/dark, translations and tablet layouts. They remain explicitly unverified in the route inventory's separate `visual_status` field. No page is marked visually complete by this pass.


## Self-review follow-up (2026-10-08)

Removed a literal JSX space rendered directly in the Team row's View between staff/worker chips; React Native requires text inside a Text component, and the container already supplies spacing through gap. A scan of direct literal children of View/Pressable/ScrollView/Animated.View found no other occurrences. App TypeScript, lint and all 288 tests pass. The Org website also received pre-save image validation and confirmed-service recovery fixes, documented in its USABILITY_REVIEW.md. This focused review is not a new exhaustive parity or physical-device certification.


## Dependency and GIF review fixes (2026-10-08)

Rechecked the supplied review against current npm audit output and source. Backend proxy-addr is patched to 2.0.8 and sharp to 0.35.5. Org, Superadmin **and customer** websites now use source-map-js 1.2.2; the customer site was also affected at this audit. Backend production and all three website audits report zero advisories after compatible fixes. The backend development nodemon → chokidar → braces chain remains flagged (one underlying advisory, three package entries); the app retains four underlying advisories/32 package entries. No force-fix, SDK downgrade or advisory suppression was applied. See DEPENDENCIES.md for app constraints.

App selection and the Org website upload helper now check GIF block framing before any upload request/PUT. Multi-frame GIFs receive translated still-image guidance; static GIFs retain their original bytes. Truncated GIF blocks are rejected without decoding or unbounded allocation, and frame-like bytes inside comments/color tables do not cause false positives. The server remains authoritative for image decoding and all other formats. HEIC conversion and PNG transparency are unchanged. This supersedes the earlier note about preserving GIF animation: animated uploads are not supported by the backend.

Validation: app TypeScript/lint and 288 tests pass; all 55 website routes still have destinations (three are browser handoffs). All three website builds and their test scripts pass, including new GIF and upload-order tests. Backend passes 428 unit tests and 600 integration tests across 23 suites using a fresh CI-shaped PostgreSQL database; the disposable container was removed. Patched sharp also decodes/re-encodes all four allowed formats and rejects animated GIF/mislabeled SVG in a direct smoke check. These checks do not replace real-device, production proxy, push/link or Stripe acceptance, or certify every screen's visual parity.


## Team invite return link (2026-10-06)

Confirmed the invite form only exposed its return action after sending. Added the shared PageBackLink before the form heading, matching the website's visible return action. It uses history when available, falls back to Team for direct links, and passes through the existing unsaved/pending-change guard. No invitation is sent by this action.

## Page-level back navigation (2026-10-06)

Compared Org DashboardLayout/TopBar and the back actions in booking, service, customer, branch, team, worker booking and intake pages. The native shared header no longer renders a second back/workspace row, regardless of stack history. Sidebar destinations, account settings, notifications and My calendar now have the same single header as the website. Existing detail/form content controls remain, without a duplicate header action.

Class/enrollment detail, worker booking, legal documents and service-edit loading/error content retain an explicit page-level return link, with history navigation, a direct-entry parent and the unsaved-changes gate. Intake uses the website's Services/Service settings action; reminder settings offers Customer follow-up only with the matching permissions. No website code or permissions changed.

Verification: 279 app tests, TypeScript and lint pass. Regression coverage checks top-level and detail headers with/without navigation history and the page-level draft gate/direct-entry fallback. Verified Needs attention and enrollment navigation in the running iPhone simulator. Also corrected duplicate sibling keys on enrollment details found during that check.

## Shared 404 recovery design (2026-10-06)

The app, Org website, Superadmin and customer website now share the same Dation-logo-in-a-circle/404 visual, typography hierarchy, explanation and primary/secondary recovery actions. Existing product color tokens, safe-area screen wrapper, page motion and reduced-motion settings remain in use. Layouts stack actions on phones and constrain the content width on tablets/desktops. English, Spanish and Russian copy is available in the translated products; Superadmin retains its existing English-only localization provider.

The app sends signed-out users to sign-in and signed-in users through the permission-aware workspace entry point. Back is shown only when history is available. Org recovery uses the permitted management landing or My day; Superadmin recovery falls back to account settings without dashboard permission. Customer recovery preserves business context and discards stale invitation/review query tokens. Unknown customer paths now show a real not-found screen instead of unrelated account content; missing storefronts use the same design, while network/server errors retain their error state.

Validation: web production builds and localization suites, Superadmin tests, 278 app tests/TypeScript/lint, and focused customer route checks. Visually checked the real Org/customer pages and web rendering of the native app at desktop and narrow phone sizes, including translated copy and light/dark appearance. This does not replace physical-device acceptance.

## Notification destination fixes (2026-10-06)

- Confirmed the missing `/team` and `/customer-invite/<token>` mappings. Both now resolve through the shared strict internal-link translator; customer invitations continue to use the existing browser handoff screen.
- Both the bell preview and full inbox refresh access before opening team notices. Staff with `VIEW_WORKERS` reach Team, other management staff reach their workspace landing, worker-only members reach My day, and removed members return to the available-workspace entry point. Organization selection/navigation remain behind the unsaved-draft gate and recheck permissions/account before continuing.
- Fixed another invitation dead end: token links can open before organization membership exists. The invitation/handoff screen still enforces token/account access; unrelated organization links remain blocked.
- Tests now run the real translator and resolver from both notification surfaces. They cover staff/invitation and attention URL shapes, permission changes, worker-only access, removed access, refresh failures, malformed/external links and deferred navigation. No new native page was added.

Verification: 278 app tests, TypeScript, ESLint and the 55-route audit pass. iOS, Android and web JavaScript bundles export successfully. Physical-device notification acceptance remains outstanding.

## Shared animation alignment (2026-10-06)

Compared the website's DashboardLayout, Sidebar, TopBar, CSS popover rules, AnimatedTabPanel, TabBar, SegmentedControl, Switch, Dialog, Toast, NoRecords and StaggerItem with their native counterparts.

- Page entry remains 180 ms / 10 px; drawer 200 ms; account/workspace popovers 150 ms. Language/notification dropdowns now follow the CSS variant: 150 ms entry, 120 ms ease-in exit, 0.96 scale and -4 px offset. Dialogs keep 200 ms panels and 150 ms backdrops; backdrop opacity matches the website's 40%.
- Tab content now uses the website's 160 ms ease-out exit/entry with +6/-4 px travel. Customer/service/branch detail tabs use that shared panel. Outgoing content stays inert and rapid selection changes retain the latest target.
- Tab underlines and segmented selections appear at the correct initial position instead of sliding from zero. Subsequent spring settings match the website; transform-only segmented animation uses the native driver on phones.
- Toasts now animate out as well as in, including the website's 0.98 scale and 24 px slide at 180 ms. Interrupted exits cannot remove a newer toast; changing organization hides old content immediately.
- Directory items enter over 220 ms with 35 ms stagger capped at 400 ms; refreshes do not replay them. Shared empty states use the website's 250 ms content and 350 ms icon entrances.
- Shared loading placeholders and notification loading use a 1.5 s gradient sweep. One non-interactive loop is shared per loading group and stops on blur/unmount. Reduced-motion mode keeps static placeholders and immediate transitions.

Verification: 269 app tests, TypeScript, ESLint and the 55-route audit pass. Seven added animation regressions cover transition order, timing/easing, rapid selection, interrupted exits, initial positioning, reduced motion and cleanup. All-platform JavaScript export passed during this batch. An isolated 390 px web rendering of native components verified loading/empty tab changes and toast dismissal; its test-only missing browser global shim was corrected before completing checks. This is shared-component/source parity, not a physical-device frame-rate certification or a claim that every bespoke chart animation is identical.

## Notification badge count (2026-10-06)

The bell displays unread notifications plus permitted management attention items, with exact counts through 99 and `99+` above that; its accessibility value retains the full count. Zero hides the badge. Regression cases cover unread-only, attention-only, combined totals, disabled attention and zero. All 262 app tests, TypeScript and lint pass. A missing badge on a running device was not independently reproduced; the prior preview change already introduced the badge.

## Header notification preview (2026-10-06)

- The header bell opens a native animated popover instead of navigating immediately. It matches the website's unread preview: actor avatars/initials, localized title/body/time, unread badge, read controls, attention items and **See all notifications** footer.
- Preview queries use account/locale keys; attention data is scoped to account, organization and permissions. The bell includes unread and attention counts. Opening refreshes both queries. Read mutations invalidate both preview and full-inbox data; failures remain visible in the preview.
- Virtual invites are never marked read through a nonexistent database row. Customer link requests stay unread when opened. Unknown destinations and inaccessible organizations produce a visible error. Leaving a draft is approved before organization selection/navigation.
- Popup width/height respect viewport and safe-area limits; content scrolls between the fixed header/footer. It uses the existing 150 ms popover animation and reduced-motion support.

Verification: 261 app tests, TypeScript and lint pass. Component regressions cover bell behavior, draft protection, account-scoped queries, inaccessible links, virtual notices, empty/error states and duplicate read taps. An isolated web rendering of the native components was checked at desktop and 390 px phone width, including light/dark styling; no live notifications were modified. Physical-device acceptance remains outstanding.

## Rebooking entry points (2026-10-06)

- Bookings list and customer booking history now expose **Book again / Schedule next visit**, using the same creation permissions and linked rebooking form as booking details. Class sessions remain in class reservation flows.
- The customer Bookings tab offers **Add booking** with that customer preselected, including when history is empty. The customer is editable for this unlinked new booking; linked rebookings retain the original customer.
- Customer lookup failures show retry instead of silently opening an unselected form. Previously interrupted requests retain their customer, body and operation key regardless of the new entry point.

Verification: all 254 app tests, TypeScript, ESLint and the 55-route audit pass; iOS, Android and web JavaScript bundles export successfully. Four additional component regressions cover customer prefill/editing, failed lookups, persisted recovery and permission-gated entry points. Physical-device and live-backend acceptance remain outstanding.

## Booking workflow review fixes (2026-10-06)

- Booking extras use the effective add-on response contract. Branch/worker-resolved rows do not include `is_active`; the backend already excludes unavailable rows. Existing booking extras remain excluded from selection.
- Appointment detail now offers permission-gated **Book again / Schedule next visit**. It opens a fresh form with the original customer, branch, service and worker; requires a newly selected available time; and sends `rebooked_from_booking_id`. Payments, deposits, overrides, notes, add-ons and historical prices are not copied. The customer remains tied to the original visit. Both visits expose navigation to related bookings. Class sessions continue through class reservation tools rather than the appointment form.
- Source-loading errors block an unlinked fallback booking. Existing persisted booking requests take precedence and retain their original body and retry key, even when arriving through another rebooking link. Background refreshes do not reset an edited draft.
- Saved-card charge and refund submission errors are visible inside the active payment dialog as well as on the underlying recovery card.

Verification: 250 app tests, TypeScript, ESLint and the 55-route audit pass. Eight new regressions exercise the actual components and booking form with mocked API/storage: effective add-ons, both payment dialogs, rebooking prefill/new payload, source failure, preserved recovery, unsupported sources, permissions and related-visit navigation. Physical-device and live-backend/Stripe acceptance remain separate; no live bookings or financial mutations were submitted.

## Saved-card recovery and booking CSV review (2026-10-06)

Confirmed and fixed both findings from the attached review:

- Recovered saved-card requests are released on `NOTHING_OWED`, `CHARGE_TOTAL_CHANGED`, `CARD_NOT_AVAILABLE`, `NO_CARD_ON_FILE`, and `ACTIVE_PAYMENT_REQUEST`. These refusals occur after payment/reservation replay and before a new charge is submitted. The rule is scoped to the saved-card endpoint, so it cannot discard a refund request.
- The backend booking CSV now uses the reports' formula detection: initial tab/line breaks, normalized compatibility characters and leading whitespace are inspected, while the original text is preserved and prefixed. Numeric negatives remain numeric.

Correction to the review's proposed recovery fallback: a 403/404 cannot prove whether a previous charge occurred, and `GUEST_IDENTITY_UNVERIFIED` can occur **before** replay. Those responses retain the original request. No unchecked discard was added. An authorized operator must resolve access/identity or reconcile the charge before retrying with the original key; an unavailable result must not become a new charge attempt.

Verification: all 242 app tests and 428 backend unit tests pass; app TypeScript/ESLint and backend compilation pass. All 55 website routes still have destinations, including three documented browser handoffs. New regressions cover recovered charge refusals, uncertain/access responses, refund isolation, CSV whitespace/Unicode detection and numeric preservation. No fresh-database integration, physical-device or live Stripe tests were run in this focused round; route coverage does not establish visual or end-to-end parity.

## Review fixes (2026-10-06)

Five issues from the subsequent review are fixed:

- Enrollment payment/refund rejections known to occur **after operation-key replay** release rejected requests, including requests frozen by an earlier app version. Unknown errors, lost responses and idempotency conflicts preserve the exact operation for recovery; no blanket 409 clearing was added.
- Cancelled-course refunds require the affected session and allow an editable partial amount bounded by both that session's outstanding allocation and the selected payment. This permits one session refund across multiple original payments. Visit-pack allocation remains exact and based on the number of visits.
- Manual enrollment refunds have a return-method selector; Stripe refunds stay tied to the original payment and cannot be relabeled as cash. Editing the amount, method or other confirmation details requires confirmation again.
- Closing a nested form scopes discard approval to that form. The enclosing booking remains dirty and still prompts before navigation. Any active save still blocks discard.
- Explicit pre-request validation errors keep forms editable. Network failures, unknown exceptions and server errors retain the uncertain-write guard. This covers class capacity, service/add-on settings, schedule exceptions, card-request expiry, Stripe reconciliation allocation and inline customer validation.

Verification: 239 app tests pass (13 new regressions), TypeScript and ESLint pass, and all 55 website route entries still map to app destinations. Tests exercise the actual refund component, payment and mutation hooks, and draft store with stubbed API/storage. No live payment, refund, invitation or account mutation was submitted. Physical-device and Stripe end-to-end acceptance remain outstanding.

## Current implementation batch (2026-10-06)

This section and `WEB_ROUTE_INVENTORY.json` supersede the historical missing-feature lists below. All 55 website route entries have existing app destinations. Three customer-facing routes intentionally hand off to the website/storefront; they are not native customer Checkout implementations. Route coverage alone does not prove complete functional or visual parity.

Implemented against the existing Org website and backend contracts:

- **Bookings and money:** appointment add-ons, inline customer creation, deposit/full-payment selection and payment-request handoff; readable booking history and pre-visit answer review; saved-card charge preview and refund selection alongside the existing record-payment and request-payment flows. Financial operations persist their exact payload and idempotency key before sending, recheck account/workspace/permission, and recover uncertain requests without generating another payment. New non-idempotent administrative writes remain blocked after ambiguous responses until the user verifies the record.
- **Classes:** month calendar/list, sessions/programs/enrollments, single/daily/weekly/weekly-pattern/custom scheduling with eligible branch instructors, capacity and cutoff editing, rescheduling/cancellation, attendee reservation, enrollment creation and deadlines, membership lifecycle, manual collection and proportional enrollment refunds. Pack/course refund allocation uses integer arithmetic.
- **Services and branches:** add-on CRUD/copy/assignment overrides, branch/worker price overrides and history, service audit presentation, translations, branch workers/services, reviews, dated closures/special hours, payment policy overrides, address autocomplete with manual fallback and map links. Existing photos and gallery controls remain available.
- **Customers and team:** customer portal invitations, saved cards/default/removal, expiring card-save requests with QR/sharing, worker weekly schedules and time off, weekly worker calendar with schedule shading, worker reviews/translations, and grouped role permissions/audit filtering. Worker manual booking remains enabled by default as requested; workers may override working hours but not appointment overlaps.
- **Reports and setup:** dashboard comparison badges/inline confirmation, booking CSV, worker-earnings filters/all metrics/CSV, transaction filters and Stripe reconciliation, missing-tax-category warnings and first-branch setup shortcut.
- **Shared behavior:** website colors/type/icons and existing motion primitives, native form sheets, contextual detail tabs, leave guards, permission-aware controls, stale-workspace protection, explicit retry/error states and English/Spanish/Russian labels.

### Verification in this batch

- 226 app tests pass, including actual-hook payment recovery tests covering lost responses, remounts, double taps, storage failures, workspace changes, declines, pending responses and rejected recovery payloads. Pure regression tests cover CSV formula escaping, proportional refund rounding, schedule exceptions, recurring class dates and readable service-history prices/inherited overrides.
- TypeScript and ESLint pass. iOS, Android and web JavaScript bundles export; this is not an Android native build.
- iPhone 18 Pro simulator: authenticated dashboard and complete drawer load; class calendar fetches actual sessions; scheduling form opens with required selections/disabled submission and closes without writes. Worker mode, its New booking action and the weekly calendar loaded against the actual backend. Isolated rendered native components exercise charge/refund previews, selection clearing, class month controls and customer-card layouts without live money mutations.
- No real booking, card charge, refund, invitation email or account-security mutation was submitted in this batch. No backend or website source was changed for this batch. No commits were made.

### Release acceptance still outstanding

The connected workflows need physical iOS/Android and iPad acceptance with real API responses, including keyboard/accessibility, small/large screens, all languages/themes and permission changes during edits. Stripe test-mode success/failure/refunds, real image sharing/uploads, verified HTTPS invitation links and production push credentials/delivery remain separate acceptance work. Existing toolchain dependency advisories must be reassessed before release. Native Tap to Pay is a separate integration and is not implemented by this parity work.

The implementation does not silently weaken payment guarantees: the website's staff-created appointment flow does not require the public customer card-guarantee Checkout flow, so the app follows that same behavior. Customer card setup remains explicit secure Checkout with consent.

## Historical implementation notes

The entries below describe earlier snapshots. Their old counts and missing-feature lists are retained as history, not the current implementation inventory.


## Account phone review fixes

The app and Org website now accept a pasted complete US number with `+1` without dropping a digit. Foreign and overlong input stays visible and cannot be submitted as a truncated local number. Regression coverage exercises the actual native input handler and the website normalization helper.

The shared backend reactivates a removed contact number instead of trying to insert a duplicate. Reactivation clears historical verification and preserves the current primary number unless no active number remains. Add, remove and primary changes take the same account lock and commit atomically; integration tests cover restoration, concurrent requests and cross-account IDs. No database migration is needed.

The backend CI database is now `dation_waitlist_test_ci_test`, accepted by both the biometric suite and the other disposable-database guards. This changes neither production configuration nor database safety checks. These fixes do not complete the feature-parity gaps listed below.

## Current account-settings and route review (2026-10-05)

This section supersedes earlier account-settings and missing-route counts below. Account settings now follows the website's Profile / Phone numbers / Security tabs, page description, semantic theme, cards and animated tab transitions. Profile includes avatar upload/removal, first/last names, and two-step email replacement. Phones includes listing, adding a US contact number, choosing primary and confirmed removal. Security includes current/new/confirm password fields, password visibility and validation, confirmed sign out everywhere, and the app-specific biometric/push settings.

Email replacement verifies the current address and then the new one with separate challenges. Password changes, confirmed email changes and logout-all revoke native sessions; the app clears local session/device credentials and returns to password sign-in. It does not pretend that the website's cookie-session renewal also happens for bearer-authenticated native requests. Duplicate submissions and stale-account responses are guarded. Uncertain security writes require signing in again rather than blindly repeating a mutation; uncertain phone writes require refreshing the list. Account form changes use the shared leave-confirmation guard.

The optional first-login profile-photo setup now has its own native route, with Continue/Skip and the original pending-staff-invitation destination preserved. The three public customer routes (`/pay/:token`, `/save-card/:token`, `/customer-invite/:token`) now have explicit native entry screens and user-initiated browser handoffs through the configured Org website. This follows the website's customer-storefront boundary. These are **not native customer payment, card setup or invitation implementations**, and verified iOS universal/Android app links are still not configured.

Validation: 201 app tests pass, TypeScript and lint pass, and iOS/Android/web JavaScript bundles export. Fourteen added tests exercise email challenge stages, invalid-code and duplicate submissions, account changes during requests, ambiguous results, password validation including UTF-8 limits, logout confirmation, phone mutations and safe customer handoff paths. The iPhone simulator displayed all three tabs, fetched the actual phone list, and opened/cancelled input/dialog controls. No live email, phone, password, session revocation or payment mutation was submitted. Real email delivery and physical-device acceptance remain release checks.

### Whole-route comparison and remaining work

All 55 website route entries are accounted for and mapped to app destinations; three are explicitly browser handoffs. This verifies navigation coverage, **not full feature or visual parity**. `WEB_ROUTE_INVENTORY.json` is the route-by-route record; existing `partial` entries remain partial. Previously identified functional gaps still require implementation and acceptance, including:

- Dashboard previous-period comparisons and inline booking confirmation.
- Booking CSV, creation add-ons/deposits/guarantees, detail add-ons/refunds/saved-card charges and pre-visit answers.
- Transaction branch filtering and Stripe reconciliation; earnings filters/export.
- Class session lifecycle and enrollment management.
- Service add-ons, translations, history and branch/worker pricing; category translations.
- Branch dated hours/closures, worker/service pricing views, reviews, translations and address/map assistance.
- Customer saved cards, card-save requests and invitation management.
- Worker schedules/time off, weekly calendar, reviews and translations.

Existing image, directory and booking-management improvements are described in later historical entries. Do not read an old missing-feature list as current proof that an implemented feature is absent, or read route coverage as proof that these gaps are closed. Android/iPad native acceptance, real push delivery and real Stripe flows remain unverified.


The website remains the functional reference. “Connected” means code uses real APIs; it does not mean a workflow has passed physical-device acceptance. Recent account, session-recovery and biometric-settings screens have been checked in the iOS simulator. Full native workflow coverage, Android device testing and Tap to Pay testing remain pending.

| Area | Connected native work | Remaining work |
|---|---|---|
| Design | Website colors, Inter, logo, icons, themed native controls | Full responsive/accessibility/device review |
| Account | Login, challenge, registration/OTP, password reset, legal documents/acceptance, refresh/logout, profile names, staff invitation acceptance | Verified HTTPS invitation links, email/phone/password settings, avatars |
| Navigation | Direct sign-in entry, automatic workspace entry, web-style mode switch and organization dropdown, complete main sidebar groups, guarded routes | Device acceptance, live external permission revocation handling |
| Dashboard | Overview/Operations/Team & services tabs; financial trend and cumulative charts, service mix, currency/branch/range filters, financial breakdown, operational counts, worker utilization and top services | Previous-period comparison badges, inline booking confirmation, live API and native-device acceptance |
| Bookings | Native Calendar/List switch, horizontal worker timeline, branch/date/status/worker filters, complete-day pagination, grouped class events, list search/date range, detail with confirm/start/complete/undo/no-show/arrival actions, policy-aware cancellation and availability-based rescheduling, appointment creation with actual worker availability | Full list reporting/export, add-ons, deposits, guarantees and other booking modes |
| Business/people | Branch/service/customer lists and details; customer create/contact editing and scoped booking history; branch create/edit with Details/Policies/Hours tabs and native time inputs; service creation and core editing, separate base-price changes, branch/worker assignment; category CRUD/order; native Team with invitations/profiles/access/history; intake forms | Service add-ons, media, assignment overrides and price history; customer cards/invitations; branch dated exceptions and payment policy overrides; worker schedules; galleries and uploads |
| Classes | Sessions/Programs tabs, program creation/core editing with all four billing modes, program branch/worker assignment, attendee detail, enrollment detail/payment ledger, scoped booking links and cancellation/refund-review resolution | Program add-ons/media, session creation, enrollment management, session capacity editing and refund workflows |
| Notifications | Website All/Unread tabs with URL state and animated content, mark read, type-colored rows, unresolved attention section and allowlisted record destinations with organization switching | Remaining action destinations, booking/payment event push coverage, production push credentials and physical-device delivery acceptance |
| Payments | Payment hub with balance/history; cash, external-card and other manual recording; exact/percentage/fixed/unknown fees; durable retry and server-operation recovery; management/worker payment links with partial amounts, tips/email choices, QR/sharing and reasoned cancellation; transaction-to-booking navigation | Saved-card collection, refunds, receipts, Terminal; live API/Stripe and device acceptance |
| Worker workspace | Management/worker switch, worker-only organization selection, My day, date-based My calendar agenda, class attendee grouping, start/complete/no-show/late-arrival actions, no-show financial preview, payment ledger/recovery, external-terminal/other manual recording with fee inputs, shareable checkout links and QR/email choices | Weekly time-grid and schedule shading, device acceptance |
| Worker earnings | Date range and real worker totals | Branch/worker filters, CSV sharing, full report parity |
| Recovery/settings/help | Recovery/closures/waitlist/follow-up/reports, seven organization settings tabs, organization creation, 24 searchable help sections | Logo upload/removal, full tax warnings, physical-device and live API acceptance |

## Verification recorded for this batch

- Mobile typecheck, lint and unit tests; iOS simulator build.
- Backend unit suite and native authentication integration tests.
- Native build installed on the booted iPhone simulator; UI interaction not yet verified because Device Hub control times out.
- All-platform JS export is a bundling check, not an Android build or device test.

## Acceptance still required

Test every flow on iOS and Android with real API responses: success, validation, revoked permissions, branch scope, organization switching, offline/retry, duplicate taps, long text, all three languages, both themes, keyboard and screen-reader behavior. Payment success must come from the backend. Preserve all website routes in WEB_ROUTE_INVENTORY.json until each workflow reaches native parity.

## Motion alignment

`src/design/motion.tsx` centralizes the Org website timings: 180 ms page entrance with a 10 px rise, 200 ms sidebar slide, 150 ms popover fade/scale/offset, 200 ms dialog entrance, and the primary button’s 0.98 press scale. Page/popover/dialog easing is cubic-bezier(0.22, 1, 0.36, 1). Stack slides are disabled to avoid competing with page transitions. Overlays stay mounted until closing finishes; navigation waits for drawer dismissal. System reduced-motion preferences disable movement and transition durations. These are native Animated transforms/opacity, with no extra dependency or native rebuild required. Component tests cover repeated close taps and reduced motion; simulator visual verification remains pending.

## Worker/navigation batch

Worker accounts come from `/orgs/me.worker_orgs`; they are never converted into management memberships. Worker screens exclusively use `/worker/:org_id` routes. Management and worker selection are separate, and both clear on logout. Assistant class instructors can view attendees but only the lead worker gets mutation controls. No-show confirmation loads the backend financial preview before applying or waiving fees. Cash payments share the existing durable idempotency/recovery implementation; checkout creation is hidden while cash recovery is unresolved.

`My calendar` currently provides a date-based agenda, not the website's full weekly time grid. Category image uploads/translations and many management workflows still require porting. Documentation reproduces the web copy; text without a website translation retains its existing English fallback. Do not describe this batch as full platform parity.

Validation: TypeScript, lint, 18 tests, and iOS/Android/web JS exports pass. The worker drawer switch was exercised in an isolated browser rendering of the actual native component, with fixture access and no business API data. Native simulator control still times out; device workflow verification remains outstanding.

## Page styling comparison pass

Compared Notifications with the live Org website at phone width and inspected the website service, branch, customer, and team components. Native shared controls now use an ordinary Pressable for state-dependent styles and a separate animated wrapper for motion; page padding also lives outside the animated view. Added shared page headers, tabs, empty/error states, outlined date/choice controls, and removed page-one pagination when no additional results exist.

Notifications now uses the website's title, description, All/Unread tabs, compact rows, empty-state copy, and incremental loading. Services and branches now have their respective image/card layouts; customers and workers have compact avatar rows. Bookings, classes, transactions, and worker earnings use the common page styling. Worker earnings has collection/activity tabs and a horizontally scrollable table.

Validation: TypeScript, lint, 20 tests, and iOS/Android/web JavaScript exports pass. Notifications was inspected in light and dark browser renderings of the actual native components with fixture data. This is not simulator verification: the latest computer-control attempt reports that the Mac is locked. Attention items, notification action destinations, missing workflows listed above, and page-by-page device comparisons remain outstanding. These changes do not establish exact or complete website parity.

Organization entry now opens an authorized workspace automatically instead of presenting a separate chooser. The drawer's organization control expands an inline list for the current Management/Worker view. Existing in-session selections are retained, worker-only accounts enter My day, and accounts without access see an empty state. Switching modes remains in the drawer; organization selection no longer appears in the profile menu. Selections are not persisted across sign-out.

## Sidebar, recovery, settings, and team comparison pass

The current drawer uses the website's compact gray Management / My work switch above the organization selector, avatar/name/role row, animated organization dropdown, grouped navigation, active-row treatment, and legal footer. Worker mode contains My day and Calendar without management search. Organization settings and organization creation are reachable from the selector; organization-wide permission checks control their visibility and routes. The original separate workspace chooser is bypassed when authorized access is available.

New connected native destinations in this pass:

- Needs attention: category filters, pagination, automatic refresh, and allowlisted native action destinations. Notification lists show unresolved attention items. Unsupported action destinations are explicitly identified rather than silently ignored.
- Waitlist: search/filter/list, creation, removal, and matching-booking navigation.
- Day closures: preview, digest/idempotency-protected closure creation, closure history, and explicit confirmation before canceling remaining visits.
- Cancellation recovery: affected visits, closure deep links, available-worker/date/time selection, replacement offers, and confirmed rescheduling. Times come from the backend, with the picker initially positioned near the original time.
- Customer follow-up and settings: follow-up list and service reminder intervals.
- Pre-visit questions: service forms, revision-aware editing, preview, and publication.
- Recovery report: period/branch filters, summary, and offer breakdowns.
- Enrollment detail: payment ledger, cancellation, and refund-review resolution. This does not replace the remaining program/enrollment management work.
- Organization settings: General, Contact, Social, Policies, Booking, Payments, and Translations tabs. Identity/contact/policy/booking edits, Stripe status/onboarding/fee acknowledgement, manual payment fee inputs, tax head-office and registration controls, translation filtering/manual edits/retries. Hosted Stripe onboarding remains Stripe's external flow; returning requires refreshing its status. Logo uploads/removal, branch shortcuts and several tax warnings remain to be ported.
- Organization creation: three-step form, slug availability, review, current legal versions, and payment setup/dashboard next steps. Logo upload and first-branch setup remain outstanding.
- Team: All/Staff/Workers/Pending tabs, search, role/status filters, pagination, combined staff/worker cards, invitation form, separate staff and worker profiles, role/branch changes, individual permission exceptions, access history, activation/removal/resend confirmation, and worker permissions. Staff invitation requires Assign role; branch-limited assignments cannot default to all branches. Backend checks still decide all changes. Worker schedules, exceptions, images, service assignments and full review panels remain outstanding.
- Roles: creation/editing/retirement/restoration and audit history. Mutation controls require organization-wide access. Custom role names retain their capitalization. The web's permission grouping and audit filters still need parity work.

Shared form safeguards cover the new settings, creation, intake, roles, and team editors: native back/route removal, sidebar organization/mode changes, tab changes, and sign-out ask before discarding edits. Pending writes cannot be discarded. Existing older forms still need the same review. Settings PATCH responses are sparse; the cache combines the acknowledgement with the submitted settings and then reloads the authoritative GET response. Failed background refreshes retain loaded settings and drafts.

Tabs, switches, cards, overlays, and form controls use the website's spacing, colors and spring/timing values. The new settings/team copy is included in English, Spanish, and Russian. This does not establish full translation coverage for older native screens or untranslated reference documentation.

Verification for this pass: typecheck, lint, 29 tests, and all-platform export. Mobile-width browser renderings of the actual native components (isolated fixtures, no real business writes) exercise management/worker switching, dropdowns, team tabs, form discard/cancel behavior, and light/dark layouts. Device Hub still times out, so native gestures, keyboard behavior and live API/payment acceptance on iOS/Android are not verified. The export initially caught an SDK 57 navigation-import incompatibility; the hook now imports from `expo-router/react-navigation`, as required by the installed Expo version.

The earlier verification notes describe prior milestones; the table, this section, and `WEB_ROUTE_INVENTORY.json` record the current connected workflows. Full website parity is still unfinished: notably complete branch/service/customer editing, class programs and enrollment management, weekly calendars, report export, uploads, customer-facing payment/setup pages, and Terminal. Do not equate a route being connected with full workflow parity or device acceptance.


## Booking calendar and notification tab pass

Compared the live Org website at 390px width and its BookingCalendar, SegmentedControl, TabBar and NotificationsPage source. Management bookings now opens on the native day timeline, with the same 148px worker column, 132px hourly scale, 24-hour grid, service colors, buffer outlines and grouped class attendees. Worker labels remain fixed during horizontal scrolling; overlapping events get separate lanes so none become untappable. The view starts near opening hours or the first appointment and does not snap back on background refresh. Every page of the selected day's bookings and workers is fetched; incomplete pagination is an error rather than a silently truncated calendar. Inactive workers with historical bookings remain visible. A class event opens its native class detail; an appointment opens booking detail.

The toolbar uses stacked branch/date/status/worker fields and the website's Calendar/List segmented switch. Shared page gutters now follow the website's 12/20/24/32px responsive spacing. List search and optional date bounds remain available; full website report filters/export and booking mutation controls are still incomplete.

Notifications respects `?filter=unread`, updates the route on tab changes, animates its underline and content, and uses the website's empty-state spacing and notification-type colors. Known action URLs open native records under the matching accessible organization. Unsupported destinations show a clear message instead of silently doing nothing. Invitation acceptance and customer-link consent still need native screens.

Validation: typecheck, lint and 33 tests pass, including branch-local dates, DST, overnight clipping, overlapping bookings, class grouping, historical workers, and complete pagination. Actual native components were exercised through an isolated React Native Web preview with fixture data: Calendar/List switching, worker filtering, horizontal scrolling, All/Unread switching, direct unread entry, and mark-as-read count/empty-state updates. This is not live API or simulator acceptance. Device Hub still times out; iOS/Android gesture and complete workflow acceptance remain pending. No business data was modified by the preview.

## Shared motion and functional review

Reviewed the shared screen, drawer, popover, dialog, tab, switch and button controls against the website motion specifications. Dialogs now fade their backdrop over 150 ms and animate their panel over 200 ms, with the website's entrance/exit scale and vertical offset. Picker selections wait for dismissal and duplicate close taps cannot apply a second choice. Guarded translation editors request discard approval before fading; cancelling discard keeps the editor visible. Confirmation buttons use the same exit path. Notification and settings tab panels retain the outgoing content for its exit before showing the latest requested tab; outgoing content cannot be pressed. Reduced motion removes these transitions. Shared tab bars scroll horizontally and bring the selected tab into view.

Functional fixes: organization/worker changes remount protected forms; native AppState pauses React Query focus while backgrounded and restores it on foreground; notification unread counts no longer flash zero between filters; mark-read and payment acknowledgement actions have immediate duplicate-tap guards. Booking and cash-payment drafts protect navigation while edited or saving. Failed local recovery reads offer retry without discarding their saved request. Failed availability refreshes disable cached worker/time selection and booking submission. Booking validation cleanup preserves the retry request if deleting local storage fails.

Validation: TypeScript, lint, 38 tests, and iOS/Android/web JavaScript export. Isolated browser renderings of the actual native components at 390 px verified notification filters/read actions, booking worker selection, scrolling settings tabs, and keep-editing/discard navigation. Fixture data was used; no business payment or configuration was submitted. Device Hub control still times out. Native iOS/Android workflow acceptance and the remaining parity items above are outstanding; this review does not certify every workflow or establish full website parity.

## Payment and recovery follow-up review

Management payment screens now load the booking before showing cash controls. Management and worker views share allocation/balance rules: service collections subtract class coverage and prior service payments; cancelled/no-show bookings use the policy fee and its own ledger; waived or zero fees cannot be collected. Disabled tips are hidden and sent as zero. Amounts use the booking/ledger currency. Booking refresh failures retain the draft, display an error and block a new cash request until refreshed. Server-side transaction checks remain authoritative.

Recovery reads no longer rerun when the display language changes, preventing a late read from replacing an in-flight booking/payment request. Profile edits now have an unsaved-change and in-flight guard. Notification/attention link parsing rejects malformed, backslash and control-character URLs without throwing.

Validation: typecheck, lint, 46 tests and all-platform JavaScript export. New tests cover management booking loading and refresh errors, service/class/fee balances, waived fees, missing ledgers, recovery across language changes, and malformed action URLs. A phone-width browser rendering of the actual Payments component with fixture data confirmed a $20 remaining policy fee, disabled tips, $30 rejected and $20 enabled. No payment was submitted. Native device workflow acceptance and the feature-parity gaps listed above remain pending.

## Dashboard graphs and adaptive device layouts

- Native SVG financial activity and cumulative business earnings graphs use the website's brand/info/success/danger colors. Toggle series, select a period by touch or previous/next controls, and expand a readable data list. The service mix groups the top five services and the remainder without merging currencies or dividing by zero.
- Analytics use the existing `/dashboard/analytics` API, only for members with billing access. Operations and Team & services use the booking-permission endpoints. All data stays scoped by organization, user, branch and filters in query keys. No preview data is shipped in authenticated screens.
- Week/month/lifetime/custom ranges, separate currencies, branch filters, settlement/fee warnings, the financial breakdown and real worker/service metrics are connected. Custom dates are validated before fetching; API failures show retry instead of zero totals.
- Dashboard grids use measured content width and font scaling rather than device names. Cards stack on narrow phones/split windows and use columns on tablets. Shared page headers adapt to available width. Calendar height adapts to shorter landscape windows; menus account for safe-area insets and available height.
- `orientation: default`, `ios.supportsTablet: true`, and `ios.requireFullScreen: false` configure phone/tablet rotation and permit iPad multitasking. **Rebuild the native development client** for these configuration changes; a Metro reload alone does not change the installed app's orientation settings.

Verification: typecheck, lint and 51 unit tests pass. Browser checks use actual native components through React Native Web and isolated fixtures: 320×700 phone, 820×1180 tablet portrait, 1194×834 tablet landscape, 844×390 phone landscape, and 507×768 split-window widths. Tested tab switching, currency selection, cumulative view, chart tapping, invalid dates, billing-restricted visibility, API errors and Spanish/light appearance. Fresh preview has no console errors. SVG/data helpers cover negative/zero values, invalid date windows, grouped services, invalid touch coordinates and larger text grid thresholds.

Still required: rebuilt iOS and Android device runs, real iPad split-screen/rotation, VoiceOver/TalkBack and dynamic-type acceptance, real API dashboard fixtures, and full-screen workflow acceptance. Device Hub control still times out; browser resizing and JavaScript exports are not native-device certification. Support is bounded by the project's Expo SDK/native minimum OS requirements, not every OS/device ever released.

### Dashboard follow-up review

Fixed duplicate refresh requests when the branch list and today panel observe the same query; refresh now uses React Query's active cache entries, preserving disabled/permission-restricted queries. Zero-valued chart series stay plotted instead of being presented as missing data. Selected periods and the data list show full years; cross-year axes include the year.

Validation: TypeScript, lint, all 55 tests and iOS/Android/web JavaScript exports pass. New tests render the actual chart with zero refunds and cross-year dates, and exercise dashboard refresh against a real QueryClient with both billing-enabled and billing-restricted users. Native-device acceptance remains pending; this review did not rerun device interactions.

### Account and language header parity

The shared native header now uses the website's Account settings wording and Settings icon, a compact avatar/name/email row, section dividers, and red sign-out row. Existing profile photos render with initials as the missing/failed-image fallback. At tablet widths the trigger includes name and email. The native account page and its header use the same Account settings label; the route remains `/profile`. The route inventory now correctly maps the website's personal `settings` page there, not to organization settings. Remaining account features remain marked partial.

The language trigger always shows EN/ES/RU beside its icon. Its compact menu anchors to the trigger and matches the website's language names, uppercase heading and selected checkmark. Popovers follow measured header height, respect safe areas and scroll at limited heights; wider text settings increase their width within viewport bounds. Native touch targets remain at least 44 pixels for menu rows.

Also fixed hidden sign-out failures (the account menu now reopens with the error) and rapid header taps that could interrupt dismissal and leave an invisible modal. Unsaved-change approval still precedes sign-out. Validation: TypeScript, lint, 59 tests, and isolated previews of the actual native components at 320, 390 and 834 pixels, covering all three languages and sign-out failure. Preview accounts are fixtures; native-device acceptance remains pending.

### Worker-created appointments

Added `/my-bookings/new`, reached from My day and My calendar when `CREATE_OWN_BOOKING` is enabled. Native and web use Walk-in/Phone booking tabs, assigned branch/service selectors, branch customer search or minimal new customer, available slots, price review and optional customer-visible notes. Creation is pay-on-completion; starting a walk-in is a separate permission-gated action. The team worker-access editor includes the default-enabled permission, with an explicit disable option.

The native form stores uncertain creation requests in SecureStore and reuses their UUID on retry. The web form does the same within tab session storage. Worker/branch authorization and schedules are rechecked by the API, and no worker/payment override inputs are accepted. API integration tests cover creation, scope, races and replay. Full native-device acceptance remains pending.

Validation for worker booking creation: 414 backend unit tests and 560 integration tests passed; the dedicated worker booking suite has 13 cases. Native typecheck, lint, 62 tests and all-platform JavaScript export passed. Web build, 14 localization tests and 8 other script tests passed. Isolated actual-component browser previews exercised web walk-in/create/start, native phone/existing customer/lost-response retry, native walk-in/new customer, and translated layouts at phone/tablet widths. These use fixtures, not live customer data, and do not replace iOS/Android device acceptance. The additive migration was applied to the verified localhost development database; API health and unauthenticated-route rejection were checked.

Worker booking recovery now checks the original request with the server before clearing it. A completed request shows confirmation; an uncompleted request is durably cancelled before editing. Pending requests remain recoverable after CREATE_OWN_BOOKING is revoked. Transport failures preserve the retry identity. Requires backend migration `20261008000700_worker_booking_recovery`.

## Recovery review

Fixed a concurrent CREATE_OWN_BOOKING revocation race by locking the permission tuple inside the Serializable booking transaction; stale snapshots retry and recheck access. Recovery receipts serialize creation and cancellation and prevent a delayed request from creating a second booking after editing. The endpoint verifies the original actor, worker, organization and payload and returns only an outcome, including after permission/branch access is removed. Clients never discard an uncertain request solely from an HTTP status.

Validation: 414 backend unit tests and the full 564-test integration run passed; the final targeted worker suite has 18 passing tests, including one subsequently added cross-worker/organization recovery test. Web build, 14 localization tests and 9 script tests passed. Native typecheck, lint, 63 tests and iOS/Android/web JavaScript exports passed. Isolated browser previews of the actual components verified web recovery from a removed customer and native recovery from a lost creation response. Native device acceptance remains pending. Recovery migration `20261008000700_worker_booking_recovery` was applied to the verified localhost development database; health returned OK and unauthenticated recovery returned 401.


## Phone notification preparation and booking discovery

Added native opt-in settings, Expo notification listeners, cold-start tap handling and account-bound inbox routing. Added backend authenticated device registration, a disabled-by-default delivery worker, retry/receipt handling and an additive migration. Only persisted staff inbox events are eligible; booking-wide push and dynamic attention alerts are not implemented by this batch. Configuration and device delivery are pending; see PUSH_NOTIFICATIONS_SETUP.md. New native dependencies require a rebuilt development client.

My day and My calendar now explain when Create own bookings is disabled, on both app and website. Native Refresh reloads worker access as well as appointments; web access refreshes periodically. Worker permission defaults and backend authorization are unchanged.


Validation for push preparation: 418 backend unit tests and a full 572-test integration run passed. The final push integration suite passed 8 tests after adding the device bound; final backend build and 10 targeted policy/localization checks passed. Native typecheck, lint, all 70 tests and iOS/Android/web JS exports passed; Expo dependency compatibility check passed. Org web build and 4 worker-booking tests passed; the backend worker-booking suite passed 18 tests. The additive push migration was applied to verified localhost:5433/dationus; API health returned OK and unauthenticated push configuration returned 401. The disposable test container was removed.

No real phone push was sent. Apple/Firebase/Expo credentials are not configured, and Device Hub control still times out. These checks do not certify physical-device UI, APNs/FCM delivery or public-release readiness. Existing dependency advisories remain tracked separately in DEPENDENCIES.md.


### Invitation safe-area and spacing review

The headerless invitation route now shares the sign-in layout, including top, side and bottom safe-area protection, the Dation wordmark and appearance/language controls. Invitation content and actions stay in one padded card on phones and tablets. Invalid/expired links explain how to obtain a replacement and provide a return action; temporary load failures offer retry. Workspace screens retain their header-owned top inset and now use at least 16pt horizontal page spacing.


### Worker hours override and availability clarity

Native and Org web now offer an explicit hours-only override with a required reason and a distinct final confirmation. The backend enforces appointment/class/hold conflicts, explicit time off and closures, daily limits, assignment scope and pricing. No double bookings are allowed. Both clients hide empty time selectors, explain blocked availability and offer Schedule for later for walk-ins. Override details survive pending-request recovery.


### Validation-error recovery

The recovery endpoint can cancel a schema-invalid draft (for example an invalid email or short phone number), allowing web and native forms to return to editing. Cancellation still locks and tombstones the original request UUID. Invalid drafts use a separate, actor/worker/organization-bound hash and cannot resolve or cancel a valid request with the same UUID. Edited submissions use a new UUID; uncertain requests remain stored until a server-confirmed outcome.


## Attached review verification

Default-enabled worker manual booking and reasoned hours-only overrides are intentional product decisions. An explicit disabled CREATE_OWN_BOOKING setting remains authoritative. Overrides can extend regular branch and worker hours, but cannot bypass explicit closures/time off, conflicts, reserved slots, breaks, limits, or assignments. Adding an off-by-default switch or forbidding all branch-hours overrides would change the approved behavior.

Worker customer selection now returns names and masked `email_hint`/`phone_hint` fields, never raw contact values. Partial names remain searchable; email lookups require the full stored value (case-insensitive), and phone lookups require the complete digits while ignoring formatting. Both native and web pickers use these hints. Booking permission does not grant the management customer directory.

The management booking detail still lacks status/reschedule/cancellation/add-on/refund/card-charge actions. Worker start/complete/no-show, cash recording and payment links already exist separately. Branch/service/customer editors, worker schedules and the weekly worker grid, full account/security settings, uploads, CSV/QR output and Stripe reconciliation remain incomplete. The image-picker plugin now has explicit photo/camera purpose strings and disables microphone permission; this prepares the native build only, and does not implement uploads. Rebuild the native client before testing those permissions. [Expo SDK 57 image-picker configuration](https://docs.expo.dev/versions/v57.0.0/sdk/imagepicker/).

Staff push currently covers persisted staff inbox notices. New-booking/cancellation/payment events still need recipient, permission, deduplication and delivery implementation. Staff invitations work through `dation-org://invite/<token>`; HTTPS email links continue to the website. iOS Universal Links and Android App Links need the production Org domain, Apple application identity, Android signing fingerprints, hosted association files, app configuration and device verification. Do not switch email URLs to a custom scheme that breaks recipients without the app. Follow [iOS Universal Links](https://docs.expo.dev/linking/ios-universal-links/) and [Android App Links](https://docs.expo.dev/linking/android-app-links/) when those deployment values are available.

These are outstanding implementation/setup items, not completed parity. No real push delivery or complete iOS/Android workflow acceptance has been verified. See DEPENDENCIES.md for the remaining advisory gate.

Validation for this review: 421 backend unit tests; 27 worker-booking and 8 staff-push integration tests on a fresh disposable database; native typecheck, lint and 73 tests; Org web build, 5 worker-booking and 14 localization tests. Expo config introspection confirms iOS photo/camera purpose strings and Android RECORD_AUDIO removal. This is not a native binary rebuild, real push delivery, or physical-device acceptance. The test container was removed.


### Formatted phone lookup

The shared worker customer-search API now ignores spaces, brackets, dots and hyphens in both stored and entered phone numbers. Full digits and country codes must match; short/suffix matching stays blocked. Native and web inherit this behavior without UI changes, and contact hints remain masked. Original contact data is unchanged; backend migration `20261008000900_customer_phone_lookup` adds the lookup index.

Phone-lookup validation: backend build, 423 unit tests and all 29 worker-booking integration tests passed on a fresh disposable database with the new index migration applied. Tests cover format variants on both sides, full-number matching, masked output, scope, inactive/deleted customers, duplicate contact rows and pagination. No frontend runtime code changed in this batch. The test container was removed. The index migration has not been applied to shared development or production databases.

## Native management booking actions

Booking detail now exposes status actions using UPDATE_BOOKING and cancellation using CANCEL_BOOKING. Cancellation and no-show dialogs fetch the backend's financial previews; fee waivers, restored visits, accidental-start undo and cancellation require audit reasons. Class reservations cannot enter appointment rescheduling. Rescheduling uses branch-local dates and backend worker slots, retains frozen appointment terms, and requires an explicit reason for closing/customer-conflict overrides. These management controls do not change worker permissions or the hours-only worker override policy.

The management payments screen supports payment-link creation for partial or remaining pre-tax balances, optional permitted tips and customer email delivery, shareable URLs, high-contrast QR codes, and cancellation with a reason. Creation/cancellation requires RECORD_PAYMENT; the route still requires VIEW_BOOKINGS and VIEW_BILLING. Fully refunded balances and waived fees cannot be collected. Active/processing links block replacement, status changes refresh booking/ledger data, and unresolved cash operations hide link creation. Cash and link writes interlock. Unknown link outcomes require an authoritative refresh before retry; unknown booking writes require a booking refresh. These operations use the existing backend endpoints and transaction protections.

New wording is provided in English, Spanish and Russian. Shared Sheet, OptionPicker, buttons, typography and motion remain the website-aligned native controls. Refunds, saved-card charges and booking add-ons still require porting. Nothing in this batch enables Terminal or changes consent defaults.

Validation: native typecheck, lint, 82 tests, and iOS/Android/web JavaScript exports pass. Actual native components were exercised in an isolated browser fixture: no-show waiver reason and payload, rescheduling slot/closing override and payload, payment amount ceiling, partial-balance link creation with QR, link cancellation reason/payload, Russian light-theme cancellation, and recovery of an existing checkout after a lost creation response. The fixture sends no real payment or email. Native simulator control still returns a timeout; iOS/Android gesture, share-sheet delivery and live API/Stripe acceptance are not verified by these checks.

## Booking detail design refinement

The native booking detail now groups customer/service identity, a semantic status badge, branch-local date/time, location and worker in one appointment card. The current lifecycle action is primary; a secondary menu orders rescheduling before exceptions and explains each action. Cancellation appears as a separated text action in the menu and retains its explicit fee/reason confirmation. A separate payment summary has one View payments entry and is visible only with VIEW_BILLING. Existing permission checks, backend previews and transaction/retry behavior are unchanged. The preview now renders the actual booking detail route with sample data instead of an isolated button panel.

Design validation: typecheck, lint, 82 tests and iOS/Android/web exports pass. Browser rendering of the actual route checked at 320 px phone width and 768 px tablet width, in dark English and light Russian; More actions → Reschedule opens the existing guarded form. Physical-device gesture testing remains pending. Corrected untranslated payment-status labels found during the Russian review.

## Route coverage and native setup review

Compared all 55 explicit routes in `../DationUS_OrgPlatform/src/routes/AppRoutes.tsx` against `WEB_ROUTE_INVENTORY.json`. Run `npm run audit:web-routes` with that sibling checkout available (or set `ORG_WEBSITE_PATH`). The command detects newly untracked website routes, stale inventory entries and mappings to missing native files. CI's unit tests also verify every mapped native destination exists. A mapping is **not** evidence of feature parity.

This pass connects customer creation and business-contact editing, service/class-program creation, service branch/worker assignment, and branch creation/editing. Lists now separate appointment services from class programs; Classes has Sessions/Programs tabs. Denied/unknown routes and record pages provide return navigation. Branch creation remains restricted to organization-wide members, and mutation controls require their specific permissions. No worker permission defaults changed.

Creation stops after an unknown server/transport result and directs staff to check records before creating another. Editors check for a changed record before submitting; this is a client preflight, **not** atomic server concurrency control. Branch edits send only changed fields so renaming a location does not resubmit the address to geocoding. Account-shared contacts are never copied into the editable customer business-contact list. Branch policies distinguish inherited values from an explicit zero fee. Opening-hours validation rejects overlaps and reversed ranges, and copy correctly explains that absent weekly hours provide no regular slots (dated opening exceptions remain backend-controlled).

Verification: typecheck, lint and 93 unit/regression tests; all-target JavaScript export; nine payload cases checked against the actual backend Zod schemas without database writes. Isolated native-component browser checks exercised customer creation, lost-response duplicate prevention, class-program tabs, course setup and branch creation with inherited policies. Responsive checks include 320/390px phones and a tablet viewport; no physical-device claim is made. Fixtures contain sample data only.

Still entirely missing: public customer-invitation, payment-link and save-card screens, and profile-photo onboarding. Existing mapped screens still have the workflow gaps in the table above. Do not describe the app as a full website replacement until these and native-device acceptance are completed.

Backend follow-up from branch-form verification: explicit `null` values in branch policy PATCH requests previously fell back to stored values during required-policy validation. The controller now validates the values that will actually be saved. Backend build and all 426 unit tests pass; the branch-scope API suite passes 52/52 on a freshly migrated disposable PostgreSQL database. The regression verifies rejected clears preserve both stored policies, a zero fee is accepted, and clearing both values succeeds when organization defaults exist. Other integration suites were not rerun for this narrow backend change.


## Payment navigation and manual collection review

Both management and worker payment screens now share the website’s manual methods (cash, card collected on an external terminal, other) and fee modes (unknown, none, exact, percentage + fixed). The payment hub keeps the balance, Record payment, Request payment and history together. Back links are available during loading/errors, and booking transactions link to their payment screen when the viewer can access bookings. Manual card recording never initiates a card charge or enables Tap to Pay.

A themed review dialog explains that money must already have been received. Processing fees do not reduce the customer’s credited payment; tips are included in the entered total. Cancellation/no-show fees cannot include tips. Collecting again after a full refund requires a reason. Exact payloads and UUIDs survive retries; server-side outstanding operations can be retried or acknowledged in the app. Known record-request rejection codes can return to editing; transport, authentication, unknown errors and acknowledgement failures retain recovery data.

Worker requests now reuse the same guarded link UI as management: partial/remaining balances, permitted tips, optional email, QR/share and cancellation reasons. Worker APIs and SEND_OWN_PAYMENT_LINK remain mandatory. Raw customer email is not needed or exposed in the worker form; if the server cannot queue email, the UI says to share the created link. Active links prevent filling the manual form; uncertain link outcomes require refresh. Request status changes invalidate booking, ledger and tax-preview balances.

Validation: native typecheck/lint and 99 tests pass. Twelve manual-payment payload combinations pass the actual backend Zod schema without database writes. iOS/Android/web JavaScript exports pass. Isolated native-component browser checks cover external-card fees, partial payment links, cancellation, manual-collection blocking and a lost-response retry that keeps the same UUID and one ledger entry. No real funds or emails were sent. These checks do not replace native-device or live Stripe acceptance. The route audit still accounts for 55 website routes, with 51 mapped destinations and four wholly missing native screens; mappings do not mean complete workflow parity.


## Payment discoverability and back navigation

Booking details now show explicit Record payment and Request payment buttons for members with RECORD_PAYMENT (and the existing VIEW_BOOKINGS/VIEW_BILLING access). The buttons open the corresponding native form directly; View payments still opens history. These links select a screen only and never submit a payment. The payment page retains all three destinations and recovery controls.

Shared workspace headers now have a 44-point return row below the main toolbar on secondary pages, keeping the hamburger, language, notifications and account controls available at narrow widths. It uses stack history when available and an explicit parent destination for direct/sidebar entry. Examples: payments → booking; customer edit → customer; team invite/roles → team; intake detail → intake list; worker payment/new booking → My day. Account, notification and settings screens return to the current workspace. Unsaved changes and in-progress mutations remain guarded. Payment-page return buttons also use history first to avoid replacing a payment with a duplicate booking screen. Entry/home/legal-acceptance routes deliberately do not add a competing return loop.

Verification: typecheck, lint and 102 tests pass, including new direct-link parent, stack-back and dirty-form guard regressions. Isolated browser checks verify Booking details → Record payment opens the actual manual form, Payment → Booking returns successfully, and a profile opened without stack history still exposes the shared Workspace return action. The browser fixture now uses versioned assets and implements its own booking/payment navigation; it is not evidence of physical-device acceptance.


## Navigation and shared-controls audit follow-up

Checked the supplied static audit against the current source. Some observations were already stale: manual payment recording and acknowledgement, searchable branch time zones, create-organization entry for accounts without organizations, class-program opening through the generic service detail, and inline save confirmations already existed. `/module/[id]` already redirects; Appearance now uses the shared option pickers. A separate OTP route is not required for the existing inline challenge flow.

This batch adds:

- Shared initial-loading skeletons across the screens that previously rendered a bare `Loading…`. They are static for reduced-motion users and expose one accessible busy label. Booking/class/enrollment/transaction badges use the website's semantic tones; completed bookings are neutral, cancellations/no-shows are danger, and in-progress is info.
- Optional pull-to-refresh on Screen, enabled for directories, booking/calendar, class sessions, transactions, recovery, record details and notifications. Accessible explicit refresh/retry controls remain. Calendar refresh reuses the guarded existing refresh function to include branch/worker data and honor invalid-range checks. Program lists keep their embedded refresh action.
- Permission-gated Services → Categories/Pre-visit questions, service detail → its own questions, Recovery report → Cancellation recovery, Customer follow-up → Recovery report, organization Payments → Services, Stripe Tax → its documentation, branch policies → organization settings, and transaction → Booking details. The existing transaction-to-payment shortcut remains.
- Customer and enrollment booking lists use exact customer/enrollment IDs and the existing branch-scoped booking API. They require VIEW_BOOKINGS, are paginated, and use organization/actor-specific query keys. They never load an unfiltered organization history when the source identifier is missing.
- Branch forms now have Details, Policies & booking and Hours tabs. Values remain in the parent draft; validation exposes the relevant tab. Time inputs keep branch wall-clock HH:MM strings; iOS uses a full-width sheet around the native picker, Android its native dialog, and the browser fixture a time input.
- Service and class-program core editing reuses the validated creation form with Details/Pricing/Class billing/Booking rules tabs. The route and entry button require organization-wide UPDATE_SERVICE plus VIEW_SERVICES. Edits send changed fields only, never lifecycle/price/booking-format changes, and retain unedited proration/policy settings. Billing transitions explicitly clear incompatible cycle fields. A preflight catches already-changed records; this is not an atomic server version check. Unknown writes require verification rather than an automatic replay.
- A separate base-price action on service detail uses the existing temporal-price endpoint, an audit reason and exact cents. It preserves the saved currency, bounds price ranges, and requires a refresh after uncertain results. Existing bookings retain their price snapshots. Price history, future scheduling and branch/worker price overrides remain unported.

Validation: 109 native regression tests, TypeScript and lint pass. Six representative native edit payloads pass the backend service-update Zod schema with no database writes. Browser checks use isolated actual-native-component fixtures: branch draft preservation and time inputs; class-program rename sends only `name`, with a visible save confirmation. These are not authenticated end-to-end or physical-device checks. The route inventory still explicitly identifies the four wholly missing screens; route mappings do not imply full feature parity.

Remaining from the supplied audit: public customer-invite/payment/save-card and profile-photo onboarding screens; booking add-ons/refunds/saved-card charging/intake answers; customer cards/invites/removal/duplicate resolution; branch dated exceptions/workers/reviews/translations/media/payment overrides; class session/enrollment management; worker schedules and weekly time grid; full account contact/security/avatar settings; CSV exports; address autocomplete; Stripe reconciliation/dashboard access. Existing inline confirmations should remain when toasts are added. Production verified links, push expansion, advisory remediation, physical-device and live Stripe acceptance remain separately outstanding.


### Follow-up: shared feedback and refresh polish

- `/appearance` now resolves through the normal entry redirect. Theme and language remain in the shared header, including authentication pages; old links respect session and legal gates.
- Worker payment loading uses the shared skeleton. Class sessions/attendees, worker appointment rows, unresolved payment operations and active payment links use translated semantic status badges. The calendar event's translated status in its accessibility label is intentional and preserved; its visible event styling already carries status colors.
- Dashboard, My day, My calendar, booking detail, class detail, enrollment detail, worker earnings and Categories now support pull-to-refresh. Dashboard uses the existing active/scoped query refresh. Worker refresh also reloads access. Invalid earnings date ranges disable the gesture; category editing/removal and enrollment review temporarily disable refresh. Explicit buttons remain available outside those editing states.
- A shared native success notification matches the website's compact surface, border, success icon, typography and 180ms entrance. It respects safe areas and reduced motion, has a 44pt dismiss target, translates at display time, and remains dismissible without a timer for screen-reader users. Notices are scoped to the active organization and cleared on account changes; an old timer cannot dismiss a newer notice.
- Confirmed customer, branch, service, base-price, organization-settings and category saves use the notification layer. Recorded payments notify only after the server write, acknowledgement and local recovery cleanup succeed. Inline confirmation and durable failure/recovery messages remain. Other actions can adopt this shared layer as their native workflows are ported.

Validation: TypeScript and lint pass without findings; all 114 app tests pass, including uncertain payment/acknowledgement outcomes and scoped dashboard refresh. iOS, Android and web JavaScript exports pass. The route audit still accounts for 55 website routes, with 51 mapped and 4 unimplemented. Browser checks used real native components through React Native Web with isolated sample APIs at 390pt dark/English and 320pt light/Spanish. No real payments or emails were made; native-device and live-backend acceptance were not rerun. Backend and website code were unchanged in this follow-up.

Worker manual booking remains enabled by default and the hours-only override remains available to workers who can create their own bookings, following the owner's explicit decisions. Overlap protection remains mandatory. Those decisions are not unresolved regressions.

## Directory controls parity follow-up

The supplied 55-page review is useful as a backlog, but endpoint-string matching does not prove complete workflow or visual parity. Its customer-list tab claim was incorrect: the website uses All / With account / Guests, not activity tabs. The Appearance redirect already existed before this batch. The checked route inventory continues to identify four wholly unimplemented routes, not five.

This batch adds the website's All / Active / Inactive tabs to Services and Branches, service-category filtering, and All / With account / Guests plus 10/20/50 page sizes to Customers. Filters run through the existing scoped server queries; actor, organization, search, filters and pagination remain in query keys. Empty filtered results have recovery guidance, and deleting the final result on a later page moves back to a valid page. Branch cards respond to available width, with multiple columns on tablets. Customer identity uses the website's account-name/contact fallback.

Accessible row action menus expose only permitted lifecycle actions. Service activation explicitly chooses Restore previous setup or Start fresh; deactivation requires an audit reason. Branches can be activated, deactivated or removed, and customers can be removed with an optional reason. Confirmation copy explains retained history and that deleting a service does not cancel or refund existing bookings. Service lifecycle actions require organization-wide access; branch actions respect branch scope. Existing server constraints remain authoritative. Writes recheck the current actor, workspace, permissions and record state, prevent repeat taps, and require refresh after uncertain outcomes rather than replaying a mutation blindly.

Also corrected success-notification scope selection in worker mode: a previously selected management organization no longer hides a worker organization's confirmation. New list controls and confirmations are translated in English, Spanish and Russian, including previously untranslated list descriptions.

Validation: TypeScript, lint and all 120 tests pass. Six new directory tests cover server filter contracts, permissions/scopes, lifecycle payloads, required reasons, repeated submissions, workspace changes and uncertain-response recovery. iOS, Android and web JavaScript exports pass; the route audit and whitespace checks pass. Browser checks used actual native components through React Native Web with isolated sample APIs at phone and tablet sizes, including Spanish/light and English/dark views. They verified filtering, service activation and customer removal without changing real records. Browser console errors were absent. Physical-device, authenticated live-backend and Stripe acceptance were not performed in this batch. Backend and website source are unchanged.

This completes the directory-control subset of the supplied review, not full application parity. Uploads, booking add-ons/refunds/saved-card charging/intake review, class session/enrollment management, worker schedules and weekly grid, customer cards/invites, service history and scoped pricing, account contact/security/avatar settings, exports and reconciliation remain outstanding as described above. Customer removal is now implemented. Manual worker booking defaults and hours-only override remain the explicitly requested behavior.

## Image upload foundation: account and organization settings

Account settings now supports selecting, previewing, replacing and removing the signed-in user's avatar. Organization settings General supports the equivalent logo controls, with organization-wide MANAGE_ORG_SETTINGS required. Both use a shared native image control and the existing request → signed storage PUT → confirmation API contract. Preview selection does not upload automatically. The system library picker is image-only; JPEG, PNG, WebP and GIF are supported up to 5 MB, matching the website. The initial version rejected unsupported originals such as HEIC; the HEIC compatibility follow-up below supersedes that behavior. Actual local file size and bytes are checked before requesting an upload.

The storage client is separate from the authenticated API client and sends only the image content type, with credentials disabled. Signed URLs must use HTTPS and contain no embedded credentials. Upload metadata is captured once. Repeated taps are blocked, storage retries reuse the same signed URL, and an uncertain confirmation retries the same file ID/key without uploading again. User/workspace/permission checks run before each network stage. Definitive validation failures permit choosing a replacement; uncertain confirmation retains its recovery action. Uncertain removal requires a read refresh before another mutation and never displays a false saved message. Confirmed image updates refresh the profile/header or organization/sidebar image. Organization refresh preserves unrelated unsaved identity fields; name/settings saves and image work disable one another. Navigation retains the shared unsaved/in-progress guard.

New labels and feedback have English, Spanish and Russian translations. The image control uses the existing shared cards, buttons, semantic colors, typography and confirmation sheet. No dependency was added.

Validation: TypeScript and lint pass; all 132 tests pass. Twelve upload regressions cover invalid/oversized/changed files, picker cancellation, immutable metadata, lost PUT/confirmation responses, duplicate submission, account/workspace changes, HTTPS validation, storage credential isolation and uncertain removal. All iOS/Android/web JavaScript exports pass. An isolated actual-component React Native Web preview at 390pt verified select → preview → failed confirmation → retry → saved state; no real files were uploaded. Physical photo-library selection, a real storage upload and device acceptance remain unverified. Backend and Org website code were not changed in this batch.

Remaining image parity: creation-form logos, service/category/branch/worker photos and galleries are not wired yet. This is the reusable upload foundation plus account and organization-settings integrations, not completion of all upload surfaces. Other previously listed workflow gaps remain open. Changes are uncommitted.


## HEIC photo compatibility follow-up

Confirmed the review finding: the original picker could return HEIC that the upload allowlist refused. The picker now requests Expo's Compatible iOS representation. If a native selection still returns HEIC/HEIF (including Android), it is decoded and saved as JPEG through the SDK-compatible expo-image-manipulator module before upload validation. Compatible JPEG camera photos exceeding 5 MB use the same conversion path. Converted previews, MIME type, filename and measured byte size all refer to the converted file, never the original HEIC metadata. No upload is requested during selection or conversion.

Conversion preserves aspect ratio and limits the long edge to 2048 pixels at JPEG quality 0.9. Original native conversion inputs are limited to 32 MB and 64 megapixels before decoding; final uploads retain the existing 5 MB limit and exact-byte checks. Already-supported images within the upload limit are left unchanged, preserving PNG transparency and static GIF bytes (animated GIFs are rejected by the later 2026-10-08 preflight). Unsupported device decoders report translated guidance to select JPEG or PNG. Native image/context references are released after conversion. Browser HEIC decoding is not introduced.

Validation: TypeScript, lint and all 140 tests pass. Eight new regression tests cover iOS/Android conversion, missing HEIC MIME metadata, oversized converted output, source bounds, decoder failure/resource release, preserving accepted formats and oversized compatible JPEGs. The conversion tests mock the native codec and do not establish real-device codec support. iOS/Android/web JavaScript exports pass. Expo's offline bundled dependency map reports aligned versions; this is not an online dependency/advisory clearance. Existing dependency advisories remain outstanding.

The new native module requires rebuilding the development app before testing. Device acceptance: on both platforms, select a real HEIC camera photo for an avatar/logo, verify the preview and save, reopen the screen and verify the saved image; also check PNG transparency, cancellation and interrupted confirmation. No real photo-library selection or storage upload has been performed for this fix. Full application parity remains incomplete.

Native build follow-up: CocoaPods linked ExpoImageManipulator 57.0.20, and an unsigned Debug build for the booted iPhone 18 Pro / iOS 27 simulator succeeded with xcodebuild. The rebuilt development app was installed into that simulator. This verifies native compilation/linking and installation, not photo-picker behavior or a successful real HEIC upload. Android native compilation and physical-device acceptance remain outstanding; Android JavaScript export passed.

## Entity photos and galleries

Service and branch details now open native photo-management pages. These pages use the existing gallery API to add photos, choose a cover, move photos earlier/later and remove them with confirmation. Limits remain six service photos and ten branch photos. Every reorder/removal submits the exact previously read order; a conflict or uncertain response requires a refresh before another change. Full-gallery upload rejection has read recovery rather than endless confirmation retries. A filled last slot disables new selection without disabling confirmation/read recovery for the existing upload. Refreshed photos also invalidate active detail/list queries.

Categories now display their image and offer replacement/removal. Worker profiles offer upload/replacement using the worker image endpoint; worker-photo removal is not implemented because the current backend has no matching removal action. All entity photo pages require both read and update permission. Services/categories require organization-wide access; branch/worker images respect branch scope and active worker assignments. The current actor, organization and permissions are checked again around upload stages, and the backend remains authoritative. Direct links have explicit parent destinations and unsaved/in-progress navigation protection.

Service/branch creation success screens offer Add photos when authorized. Organization creation offers Add organization logo after opening the newly created organization's General settings. These are explicit post-create steps; photos are not selected before creation. Native gallery reordering uses accessible arrow buttons rather than the website's drag interaction, and the picker adds one image at a time. Controls use the shared theme, typography, buttons and confirmation sheet, with English/Spanish/Russian labels.

Validation: TypeScript and lint pass without warnings; all 149 app tests pass. Nine additional tests cover photo permissions/scope, immutable conflict payloads, duplicate submissions, fresh authorization, uncertain-response recovery, removal confirmation, full-gallery recovery and asynchronous permission revocation. Parent-route coverage includes every photo kind. iOS/Android/web JavaScript exports pass. The route audit remains 55 website routes accounted for, 51 mapped, four unimplemented. Isolated actual-component browser checks at phone/tablet sizes verified selection/save, cover changes, removal confirmation and stale-edit refresh recovery, including dark English and light Spanish controls; no browser errors were observed. The preview uses sample images and mock API/storage responses. No real upload, physical-device photo-library test or new native build was performed for this batch.

Backend and website code are unchanged by this batch. All work remains uncommitted. The review's remaining account/contact/security flows, first-login/customer invite pages, booking/payment actions, class management, schedules/calendar, translations/scoped pricing, exports and reconciliation remain open. Deep-link/push deployment, real-device/backend/Stripe acceptance and dependency advisories are still release work; this photo batch does not establish full app parity or release readiness.

## Session restoration recovery

The startup error screen now offers Back to sign in alongside Retry. Retry preserves the saved session; the explicit return action removes this device's saved credential without requiring a reachable logout endpoint, clears local workspace/query state, and navigates only after the root navigator is mounted. This is local recovery, not server-side session revocation; ordinary sign-out retains its existing revocation behavior. Storage deletion failure stays on the error screen with retry guidance. Generation checks prevent late restore responses from reviving the discarded session or clearing a newer refresh operation.

Validation: TypeScript/lint and all 152 app tests pass, including three offline/storage/race regressions. In the running iPhone 18 Pro simulator, pressing Back to sign in returned from the actual failed-restoration screen to Welcome back. No credentials were entered and successful login/server connectivity was not tested.


## Simulator Keychain signing correction

The earlier HEIC simulator build used CODE_SIGNING_ALLOWED=NO. It launched with only a linker signature and no simulated application-identifier entitlement, causing Expo SecureStore writes to fail. Rebuilt the existing Debug simulator target with CODE_SIGNING_ALLOWED=YES and CODE_SIGN_IDENTITY=-. Xcode generated the simulator application identifier and linked the simulated entitlements into the executable. No generated native source, production signing credentials or app entitlement configuration was changed. Installed the corrected build over the existing app without uninstalling it.

SecureStore write failures now produce a translated, readable sign-in error instead of exposing Swift module paths and exception details. A failed secure write never publishes an authenticated session; there is no plaintext fallback. TypeScript/lint and all 153 app tests pass, including the new storage-failure regression. The native simulator build succeeded. The app opened the signed-in dashboard after installation, and a second cold restart also restored the dashboard, verifying secure-session persistence on this simulator. Physical-device signing/Keychain and Android remain separate acceptance checks. README records the simulator build requirement to prevent recurrence.

## Navigation review follow-up

Rechecked the supplied navigation review against the current header fallback routes, account/legal/organization gates, startup recovery, photo pages, sheets and unsaved-change guard. Found and fixed stale leave-dialog feedback: the dialog previously captured busy state when opening and could continue saying Please wait after a save finished. It now reads the current registered drafts. Successful saves offer Leave page; failed saves retain the discard warning; a newly started save removes the leave/discard action. The final navigation callback still checks live busy state, including a tap racing the sheet's close animation.

Validation: TypeScript and lint are clean, all 155 app tests pass, and the route inventory remains 55 website routes accounted for / 51 mapped / four without native implementations. Two new actual-component tests cover save completion and failure/restart transitions. No live business records or simulator UI were changed for this review, and no additional feature-parity work is claimed.

The external review's universal claims are stronger than the evidence: static fallback checks do not prove every screen/state is free of navigation problems, and the existing 20-second API / 30-second upload timeouts apply per network request, not to an entire multi-request action or native picker/Keychain operation. Exact visual parity on every supported device has not been established. Missing account/setup/invite flows, booking/payment/class/admin features and previously documented release validation remain open.


## Optional native biometric sign-in

Account settings and the post-password-login offer provide opt-in biometric sign-in on supported, enrolled iOS/Android devices. Cold starts automatically attempt the OS-protected biometric login once when the login screen is visible and the app is active. The biometric button and password login remain available after cancellation or failure; no protected account is restored without the existing OS-protected credential read. Signing out ends the active server session but retains the separately enrolled device credential. An expired normal session also retains it. A successful OS-protected read uses that credential to establish a fresh backend session, including the current legal-acceptance state.

Device access has a fixed 90-day deadline. It is revoked sooner by turning biometrics off, signing out everywhere, password change/reset, confirmed email replacement, or account deactivation/verification changes. Server revocation is discovered at the next biometric attempt; the app then removes the local credential and requests password login. Password login to the same account preserves existing device enrollment; changing accounts forgets the previous device credential locally. Removing local data is not remote revocation: use sign out everywhere to invalidate all trusted devices.

The server stores only a domain-separated SHA-256 credential hash. Enrollment requires a live session established by password/OTP within five minutes; a biometric-origin session cannot enroll a new device. Registration retries reuse the same random secret and cannot extend its deadline. There are at most ten active devices per account. Biometric login replaces older sessions created by that same device. This is a bearer credential protected by OS storage, not a passkey or server-verifiable hardware attestation.

The device credential and any persisted active refresh token are encrypted with Expo Crypto AES-256-GCM. The key uses SecureStore requireAuthentication, a dedicated service, and device-only/passcode protection. Enabling confirms a protected read before enrollment; iOS creation alone does not prompt. There is no plaintext persisted refresh-token copy after opt-in. Same-account password fallback keeps its active refresh only in memory until biometric unlock. Passwords and biometric templates are never stored. This gates cold-start login, not every return from the background.

Cancellation, changed enrollment, corrupt ciphertext and authentication failure leave password login available without silently weakening storage. Offline retries preserve the encrypted credential and prompt again. Older refresh-token-only biometric installations require password sign-in and re-enrollment to obtain persistent device trust; their legacy unlock remains supported until then.

Deploy backend migration `20261008001000_staff_biometric_devices` and native authentication endpoints before the updated app. Production runtime-role grants must cover the new table. No additional native dependency or rebuild is needed beyond the previously installed SecureStore/Crypto build.

Automated verification uses real AES-GCM with mocked native prompts and a disposable PostgreSQL database for device/session lifecycle and HTTP checks. It does not prove physical biometric enforcement. Before release, test Face ID, supported Touch ID and Android fingerprint on physical devices, including cancellation, logout/relogin, expiry, revocation and changed biometric enrollment. No opt-in was enabled on the user's behalf.

### Biometric offer after sign-in

A successful password sign-in (including the email challenge when required) now offers “Enable biometrics” / “Not now” before continuing to the original workspace or pending invitation. The offer only appears when this device supports enrolled biometrics and the new session does not already use them. It does not appear for failed sign-in, an unfinished email challenge, automatic session restoration or biometric unlock. Skipping is local to this sign-in unless “Don’t ask again for 30 days” is selected. That preference persists separately from session credentials, per account on this device, across logout and app restart. It expires after 30 days without extending on later logins. Enabling biometrics from this offer clears the preference; Account settings remains available during the snooze. Read failures show the offer rather than blocking login; write failures allow retry or unchecking the option. Cancelling or failing the system prompt keeps the authenticated session and provides retry or skip. No enrollment happens until the user taps Enable.

Validation: TypeScript, lint and all 176 app tests pass, including seven tests of the actual login/offer components for the session-publication redirect race, invitation continuation, unsupported/restored/biometric sessions, failed/challenged login, cancel/retry, duplicate taps and account changes. This is a JavaScript-only update; no new native configuration or dependencies. Physical-device prompt acceptance remains pending.

Persistent biometric credential verification: 181 app tests, TypeScript and lint pass; iOS, Android and web bundles export successfully. Backend verification passes 426 unit tests, 11 biometric integration tests, 18 authentication tests and 36 security tests against a disposable database with every migration. Local development migrations 00900 and 01000 are applied. Physical biometric enforcement remains unverified.

Post-login reminder preference verification: TypeScript, lint and all 187 app tests pass, including persistence across app instances, per-account isolation, exact 30-day expiry, delayed preference reads, duplicate taps and storage failure recovery. The preference does not alter session duration or biometric device trust.

### Compact biometric login action

The login form now keeps biometric unlock beside the primary Sign in action as a compact, accessible icon button. The oversized top banner and explanatory paragraph were removed. Password login retains the website's field order. The biometric action appears only for saved device enrollment, has its own progress indicator, blocks concurrent submissions, and leaves password fallback available after cancellation. Authentication/storage rules and opt-in are unchanged. TypeScript, lint and all 203 tests pass; the final layout was checked in the iPhone simulator after normal sign-out, which preserved biometric enrollment.

### Automatic biometric sign-in

Saved biometric enrollment now arms one automatic attempt at cold startup or when an expired active session requires sign-in. Only a ready, focused login screen in the active app can consume that attempt. Starting password entry consumes a delayed attempt without interrupting typing. Cancellation, errors, focus changes, OS prompt active/inactive events and route remounts do not rearm it. The compact biometric action remains available for manual retry. Explicit sign-out keeps the current launch on the login screen and preserves enrollment; a fresh app launch can prompt again. This does not add a foreground lock to an already authenticated session or change the 90-day server trust deadline.

Validation: all 209 tests, TypeScript and lint pass. Six new tests cover foreground/focus readiness, one-shot prompting, typing precedence, explicit logout versus fresh startup, session expiry/revocation, and manual/password login precedence. The existing cold-start credential test also verifies atomic prompt consumption and repeated restore behavior. Simulator reload automatically reached the workspace; ordinary sign-out remained on login. Physical Face ID/Touch ID/Android prompt behavior still requires device acceptance.


## Tap to Pay implementation — 2026-10-10

Booking Payments now includes the native Terminal panel for staff with Record payment and workers with Record own payment. The server owns the total, tax, branch/account scope and ledger settlement. A persisted operation key survives uncertain responses; pending collection cannot expire into a second checkout. Status and cancellation remain available if preparing the total fails. Card collection, confirmation and cancellation use Stripe Terminal; no local success marks a booking paid. Only organization owners may accept Apple's merchant terms in the native SDK.

Backend routes, signed webhook settlement, recovery polling and original-account refunds are connected. The environment flag defaults off. No live activation, deployment or commits have been performed. A new migration is required before running the new backend. US locations and USD bookings only. No tips, partial custom amounts or platform application fee are collected by this initial Terminal flow; online payment fee behavior is unchanged.

Validation: backend unit suite, isolated PostgreSQL integration tests with Stripe doubles (reservation/retry/scope/expiry/settlement/recovery/refund) and app checks pass; all-platform JavaScript export passes. This is not evidence of a physical tap or a Stripe test-mode end-to-end payment. Native rebuilds, iPhone entitlement/paid Apple membership, compatible Android device testing, merchant terms and connected-account Terminal location configuration remain required. See backend docs/TAP_TO_PAY.md for configuration and release checks.


### Tap to Pay reader lifecycle review

Closing checkout attempts reader cancellation, disconnection and credential cleanup even if an earlier cleanup step rejects. The checkout lock remains held until cleanup completes. Development effect replay restores mounted guards and avoids duplicate cleanup or premature lock release. Four regressions cover cleanup failures, effect replay, immediate unmount and asynchronous lock release. Native Stripe/device testing remains required; these tests exercise lifecycle logic with SDK doubles.


### Paid no-show credit (uncommitted development)

Customer arrived now offers applying a collected no-show fee to the same appointment, off by default and available to staff with the required payment permissions. The organization website has the same choice. Keeping it separate is supported. The server preserves the original payment/refund identity, includes tax in the credited amount, and records the transfer. Pending payments/refunds, previously refunded fees and fees above the remaining service balance are refused without changing the booking. No live collection is enabled by this work. Stripe test-mode tax/refund completion and physical-device confirmation still need validation.


### Local phone update and booking list filter polish

Rebuilt the physical iPhone Debug client with Stripe Terminal and installed it over the existing app using the approved Personal Team signing setup. Device launch succeeded. Real iPhone Tap to Pay remains entitlement-gated; this installation is not proof of card acceptance. Booking list filters now share one bordered header/body with an interruptible 180 ms height/fade transition and rotating chevron. Reduced Motion is respected; collapsed controls are excluded from accessibility navigation. Opening and closing were checked in Device Hub; TypeScript, lint and all 480 app tests pass.

### Tap to Pay optional tipping and total breakdown

The native checkout now offers No tip, 15%, 20%, 25% and custom gratuity where the booking allows tips. Percentages use the outstanding pretax amount. The sheet shows amount due before tax (or cancellation/no-show fee), tax, tip and total, using the app locale and shared sheet/button motion. The sheet prepares the breakdown on opening. Pay validates an edited tip against a fresh server quote and proceeds only when it matches the displayed total, currency and tip; changed totals require another explicit Pay tap. Started attempts keep the locked total on recovery. Cancellation/no-show fees do not offer tipping. Native visual validation is still pending: the simulator was on profile onboarding during this pass.

Tipping verification: app TypeScript/lint and 483 tests pass; backend build and 439 unit tests pass; isolated integration suites pass (Terminal 23, add-on tax 4, worker booking 29, enrollment payments 23, wallet 52). No real card payment was initiated in this pass.

### Device Hub payment verification — October 10, 2026

Verified the live native UI against Stripe’s simulated reader: breakdown opened automatically, selecting 20% changed the $65 service payment to $78, the reader displayed the same total and the resulting ledger showed $13 tip and Paid. Stripe confirmed test mode. Fixed stale refund controls by sharing the payment ledger query, and replaced the paid booking’s Tap to Pay button with “No payment is due.” Refund entry correctly separated the $13 tip; its final submission is awaiting the user after an automatic approval-review block. Nonzero-tax and partial/full-refund regression scenarios passed on disposable databases.

User completed the prepared tip-only refund on October 10, 2026. Verified in Device Hub, the ledger and Stripe: $13 refunded, all allocated to tip, $0 tax refunded; refund succeeded, Stripe Tax reversal recorded, no reconciliation pending. The $65 service balance remains Paid and the app shows no payment due. Test mode only.

## Review follow-up — 2026-10-12 (uncommitted)
- Replaced in-memory booking/class/enrollment scan cursors with atomic durable event receipts. Startup skips historical events; restart, no-recipient events, late commits and rolled-back writes are covered. Each stream drains up to 2,000 pending events per scan.
- Removed browser-owned customer invitation paths from Android/Apple claims to prevent handoff loops. Updated claims still require a native rebuild and published association files.
- Single eligible workspace opens automatically using fresh permission checks. Rebooking links retain the source and require booking creation permission.
- Added a separate device setting to mute booking/class pushes, preserving invitations and the inbox. Server-side checks cover queued deliveries; re-enabling does not replay muted-period notices.
- Added the missing worker flag to the backend environment example and removed the unused booking recovery import.
- Existing physical-device, hosting and full visual acceptance limits above remain; these code checks do not prove those complete.

Validation for this follow-up: backend 439 unit tests and all 634 integration tests passed together on a fresh disposable database using the CI command; app 503 tests, TypeScript and lint passed; organization website build and 3 association/notification-link tests passed. The two new follow-up migrations were tested only on the disposable database. No commits, staging, production changes or real push sends were made.

## Service lifecycle and translation visual follow-up — 2026-10-12 (uncommitted)

- Replaced the app's service activation dropdown with the website's explanatory Restore previous setup / Start fresh choice cards. Shared by service activation, branch activation and branch attachment. Restore remains the default; Start fresh shows a destructive-scope warning. Busy/uncertain writes remain locked, and choices use the existing reduced-motion-aware press animation.
- Compared Haircut's populated translations on the authenticated Luxe website and iOS simulator at phone width. Language/status filters now stack; translation actions share a compact header, regeneration has an accessible icon button on phones, and the editor/save button and body typography follow the website. The existing stale-content explanation is presented once with the website's warning treatment.
- Simulator check: opened a translation editor, entered a temporary draft, cancelled, kept editing, then discarded. The original wording returned; no translation save or regeneration was submitted. Website temporary viewport/theme changes were restored.
- Validation: 505 app tests pass; TypeScript, lint and diff whitespace checks pass. New regressions cover disabled destructive activation choices, scope descriptions, one stale warning and accessible compact regeneration controls. Existing draft/save guards also pass.
- Limits: activation cards were checked through component regressions and source comparison, not by changing a real service's active status. This pass covers service lifecycle and populated translations, not complete all-page/all-state visual acceptance. Android, authenticated Release performance, external association hosting and real provider/device delivery checks remain open as recorded above. No commits or staging.
