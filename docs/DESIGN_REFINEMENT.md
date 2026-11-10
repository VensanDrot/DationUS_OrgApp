# Dation design refinement

Cross-platform route/state audit: [full worklist](design-review/README.md) and [current evidence and pending checks](design-review/EVIDENCE.md).

Status: implementation started November 6, 2026. No commits authorized.

## Direction
Calm, precise appointment management. Keep Dation purple, Inter, Lucide and semantic status colors. Improve hierarchy before adding decoration. Feature parity means equivalent capability, not identical desktop and phone composition. Preserve accessible text scaling and touch targets.

## Execution order
Each pass covers the organization website, customer website, Superadmin and org app where applicable. Record source changes, automated checks and observed screenshots separately. Never mark an unobserved native layout visually verified.

1. [x] Establish direction and record the cross-platform checklist.
2. [ ] Headers and dashboards: remove repeated titles, shorten introductions, compact secondary controls and bring useful information into the first screen.
3. [ ] Booking journeys: service selection, worker/time choice, review and payment; reduce scrolling and keep the next action obvious.
4. [ ] Lists and filters: consistent row density, status badges, search, applied-filter summaries, pagination and responsive behavior.
5. [ ] Forms and dialogs: shared action hierarchy, validation, pending/error/recovery states, concise help and consistent controls.
6. [ ] Final visual acceptance: normal/large text, English/Spanish/Russian, light/dark, phone/tablet/desktop and available native platforms.

## Platform checklist
| Platform | First focus | Following focus | Acceptance |
| --- | --- | --- | --- |
| Org website | Dashboard title/control hierarchy | Booking calendar, lists, settings | 320/430/1280px, translated labels, dark theme, keyboard |
| Customer website | Booking header and progress density | Service cards, appointment empty states, account controls | Service choice visible sooner; no default browser controls; clear primary action |
| Superadmin | Operational hierarchy and small text | Tables, filters, record details, confirmations | Readable metadata; clear scope and destructive actions; keyboard |
| Org app | Duplicate dashboard heading and oversized navigation CTA | Header utilities, compact filters, booking list/detail | Normal/large text, phone/tablet; touch and screen-reader access retained |

## Rules for every pass
- Preserve permissions, API contracts, totals and payment/authentication behavior.
- Keep pre-existing uncommitted work intact; do not stage, commit, push or deploy.
- Reuse shared components. Avoid broad restyling of unrelated screens in a single pass.
- Use existing QA records or intercepted preview responses; do not modify business data for styling.
- Verify loading, empty, populated and error states, not only ideal screenshots.
- Run relevant checks after each functional slice. Record unavailable device coverage explicitly.

## Work log
### First slice: app dashboard hierarchy
- On narrow layouts, removed the body-level duplicate Dashboard title and explanatory sentence. The persistent workspace header still supplies the page title.
- Replaced the oversized primary Go to Bookings CTA with a compact secondary Bookings shortcut; tablet/wide layout retains the existing page header.
- All tabs, branch/range selectors, permissions and data queries remain unchanged.
- Native visual acceptance pending; do not count source/test review as a simulator screenshot.
