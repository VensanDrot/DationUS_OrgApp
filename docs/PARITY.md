# Full Org platform parity

Reference: DationUS_OrgPlatform main, revision recorded in WEB_ROUTE_INVENTORY.json. Initialization preserves the complete target; it does not mark preview module pages as implemented features.

| Area | Native status | Required work |
|---|---|---|
| Design foundation | Implemented | Exact semantic themes, logo, Inter, icons, reusable controls, safe areas |
| Navigation | Preview implemented | Authenticated org/branch switching, permission-filtered routes, worker workspace |
| Account | Planned | Login, OTP/challenge, refresh/logout, registration, password reset, invitations, profile, legal acceptance |
| Dashboard & inbox | Planned | Real metrics, scoped attention items, notifications, push opt-in |
| Scheduling | Planned | Calendar, create/edit/rebook, availability, status changes, booking details, class programs/enrollments |
| Recovery | Planned | Waitlists/offers, closures, worker replacements, retention/reminder controls |
| Business | Planned | Branch forms/hours, services/add-ons, categories, AI translations, galleries, intake forms |
| People | Planned | Customers/history/cards, team, assignments, schedules, permissions and audit reasons |
| Payments | Planned | Transactions, charge preview, payment links, refunds, receipts, worker earnings, CSV sharing |
| Settings & help | Planned | Organization policies, Stripe/tax, preferences, docs, legal documents |
| Tap to Pay | Planned | Terminal SDK compatibility spike, connected accounts, device registration, PaymentIntent lifecycle, tips, receipts, recovery |

## Delivery sequence

1. Native auth contract and organization selection with branch/permission enforcement; review refresh, challenge and legal flows first.
2. Read-only real bookings, classes and customers, then audited mutations and availability flow.
3. Payment ledger and Terminal proof of concept on real iOS and Android devices, followed by booking checkout integration.
4. Port all remaining business/settings/report routes; retain the full route inventory as acceptance criteria.
5. End-to-end tests for each web/native workflow, accessibility and physical-device QA in all languages and themes.

## Acceptance for each screen

Use real API contracts; never hardcode successful payment or booking states. Verify loading/empty/error/offline states, permission denial, tenant switching, localized server validation, long content, keyboard/screen reader support, 320px width, tablets, safe areas and large font settings. Cache keys include org/branch identity. Sensitive mutations are not queued offline. Test request retries and duplicate taps. Report totals, dates and currency retain web/backend semantics.
