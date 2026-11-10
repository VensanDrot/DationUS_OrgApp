# Pagination consistency — 2026-11-07

Scope: organization website, customer website, Superadmin website and organization app. No commits. This is a pagination audit, not whole-page visual acceptance.

## Contract

- First/previous/next stay on one row. Narrow containers use a compact current/total indicator; larger layouts retain numbered buttons. App navigation targets remain 44 points.
- Requested page and displayed page are separate. Page indicators/counts advance only after a successful settled response; failures retain the previous successful metadata and allow retrying the same destination.
- Account, organization, access scope and filter changes must not reuse another scope's retained metadata. Page-size changes reset the scope where applicable.
- Numbered app/organization-web lists retain rows with metadata. Customer/Superadmin retain only metadata while preserving their existing loading/error behavior, so stale admin actions are not exposed.
- Infinite/load-more lists append only successful responses and retain previously fetched pages; they do not invent numbered-page totals.

## Inventory

Call sites include nested panels and dialogs; shared components can serve multiple routes.

### DationUS_OrgApp

| File | Numbered pagination sites |
|---|---:|
| `src/app/action-inbox.tsx` | 1 |
| `src/app/booking-recovery.tsx` | 1 |
| `src/app/bookings.tsx` | 1 |
| `src/app/classes.tsx` | 1 |
| `src/app/day-closures.tsx` | 1 |
| `src/app/team/index.tsx` | 1 |
| `src/components/BookingExtras.tsx` | 1 |
| `src/components/BranchTools.tsx` | 1 |
| `src/components/Choice.tsx` | 1 |
| `src/components/ClassManagement.tsx` | 1 |
| `src/components/Directory.tsx` | 1 |
| `src/components/IntakeForms.tsx` | 2 |
| `src/components/OrganizationTranslations.tsx` | 1 |
| `src/components/RecordActivity.tsx` | 1 |
| `src/components/RelatedBookings.tsx` | 2 |
| `src/components/Retention.tsx` | 1 |
| `src/components/ReviewsPanel.tsx` | 1 |
| `src/components/ServiceAuditHistory.tsx` | 1 |
| `src/components/Waitlist.tsx` | 1 |

### DationUS_OrgPlatform

| File | Numbered pagination sites |
|---|---:|
| `src/components/branches/BranchServicesTab.tsx` | 1 |
| `src/components/org-settings/TranslationsTab.tsx` | 1 |
| `src/components/reviews/ReviewsPanel.tsx` | 1 |
| `src/pages/bookings/ActionInboxPage.tsx` | 1 |
| `src/pages/bookings/BookingRecoveryPage.tsx` | 3 |
| `src/pages/bookings/BookingsPage.tsx` | 1 |
| `src/pages/bookings/DayClosuresPage.tsx` | 1 |
| `src/pages/bookings/RetentionPage.tsx` | 1 |
| `src/pages/branches/BranchesPage.tsx` | 1 |
| `src/pages/classes/ClassSessionsPage.tsx` | 3 |
| `src/pages/customers/CustomerDetailPage.tsx` | 1 |
| `src/pages/customers/CustomersPage.tsx` | 1 |
| `src/pages/intake/BookingIntakePanel.tsx` | 1 |
| `src/pages/intake/IntakeFormsPage.tsx` | 2 |
| `src/pages/payments/EnrollmentBookings.tsx` | 1 |
| `src/pages/services/ServicesPage.tsx` | 1 |
| `src/pages/team/TeamPage.tsx` | 1 |

### DationUS_CustomerPlatform

| File | Numbered pagination sites |
|---|---:|
| `src/AccountBookings.tsx` | 1 |
| `src/CustomerWaitlist.tsx` | 3 |
| `src/VisitPackPlanner.tsx` | 1 |

### DationUS_SuperadminPlatform

| File | Numbered pagination sites |
|---|---:|
| `src/components/ui/SearchSelect.tsx` | 1 |
| `src/pages/CatalogPages.tsx` | 1 |
| `src/pages/PlatformPages.tsx` | 1 |

## Verification

- App: TypeScript, full lint and 738 tests pass, including real-hook delayed/error/identity/permission/placeholder/clamped-page regressions. Existing component tests retain their business/permission assertions through updated query mocks.
- iPhone simulator at normal text: actual shared controls and actual pagination hook in a private QueryClient with synthetic local responses.20-second page2 fetch retained page1/5 and124total, success advanced to2/5, page3 failure retained2/5. No business writes or network calls from this preview. Temporary preview route removed after capture.
- Customer and Superadmin: actual shared components with compiled site CSS visually checked at320/390/1280px and Superadmin280px panel. Controls share a row with no page overflow; busy controls disabled. Customer 18 tests and Superadmin 21 tests/builds pass. These were isolated component browser checks, not all authenticated consumer flows.
- Organization website: all 27 surfaces reviewed (22 numbered sites in 17 files plus 5 load-more consumers). All 324 tests, localization 50+1, build and typecheck pass. Actual shared components checked at 320/390/1280px and in a 280px panel; actual hook plus React Query verified with delayed success, failure and retry using isolated local responses. Unauthorized or disabled queries clear retained snapshots. These browser checks do not imply every authenticated route was clicked.
- iPad: Metro connection repaired and normal `large` text restored. Authenticated Customers page 1→2 verified in Russian: 1–20→21–40 of 48, single-row arrows/numbered controls. Restarting the app cleared a blocking iOS save-password prompt; the final Maestro flow passed. Android runtime not checked in this pass.

Organization website screenshots and delayed/error checks: `/Users/vensandrot/.codex/visualizations/2026/09/05/01a06f38-bd0a-71b0-b096-9b7610e16196/pagination/org/`.

Evidence: `/Users/vensandrot/.codex/visualizations/2026/09/05/01a06f38-bd0a-71b0-b096-9b7610e16196/pagination-all-platforms/`.
