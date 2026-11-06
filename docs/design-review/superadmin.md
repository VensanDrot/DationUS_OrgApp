# DationUS_SuperadminPlatform: route and state checklist

Source snapshot: 2026-11-06. **Inventory, not visual acceptance.** Generated from route declarations, native route files, imports, state hooks and interactive components. Dynamic branches and declarative tab arrays still require the route's manual state audit. Re-run the generator to discover new surfaces; record acceptance separately in EVIDENCE.md.

## Every route's acceptance gate

- Inventory: inspect all reachable components and enumerate tabs, query-driven views, nested editors, menus and dialogs (including role-only actions). Source marker list below is a discovery aid, not proof of exhaustiveness.
- Data: loading, empty, populated, pagination/filter/search, stale/deleted record, read failure and retry. Mark genuinely inapplicable cases with a reason.
- Editing: validation, dirty/back/cancel, pending/double submit, success, failure before submission, uncertain response after submission, retry/recovery. Never fabricate payment success.
- Access: signed out/expired, restricted role/branch, deep link, revoked permission and account change.
- Visual: website 320/430/768/1280; native phone portrait and tablet portrait/landscape. Normal text by default; controlled large-text check then restore. en/es/ru; light/dark; keyboard focus, reduced motion and screen reader.
- Evidence: exact URL/state/role/locale/theme/viewport, screenshot, observed result and fix/check. A redirect to login does not verify the protected page.

## Routes (26)

### SUPERADMIN-001 — `/`

Entry: [src/pages/PlatformPages.tsx](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/PlatformPages.tsx) (OverviewPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/PlatformPages.tsx](#src-pages-platformpages-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/components/security/SecurityControls.tsx](#src-components-security-securitycontrols-tsx), [src/auth.tsx](#src-auth-tsx)

### SUPERADMIN-002 — `/organizations`

Entry: [src/pages/PlatformPages.tsx](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/PlatformPages.tsx) (OrganizationsPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/PlatformPages.tsx](#src-pages-platformpages-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/components/security/SecurityControls.tsx](#src-components-security-securitycontrols-tsx), [src/auth.tsx](#src-auth-tsx)

### SUPERADMIN-003 — `/branches`

Entry: [src/pages/PlatformPages.tsx](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/PlatformPages.tsx) (BranchesPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/PlatformPages.tsx](#src-pages-platformpages-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/components/security/SecurityControls.tsx](#src-components-security-securitycontrols-tsx), [src/auth.tsx](#src-auth-tsx)

### SUPERADMIN-004 — `/support`

Entry: [src/pages/PlatformPages.tsx](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/PlatformPages.tsx) (SupportPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/PlatformPages.tsx](#src-pages-platformpages-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/components/security/SecurityControls.tsx](#src-components-security-securitycontrols-tsx), [src/auth.tsx](#src-auth-tsx)

### SUPERADMIN-005 — `/health`

Entry: [src/pages/PlatformPages.tsx](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/PlatformPages.tsx) (HealthPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/PlatformPages.tsx](#src-pages-platformpages-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/components/security/SecurityControls.tsx](#src-components-security-securitycontrols-tsx), [src/auth.tsx](#src-auth-tsx)

### SUPERADMIN-006 — `/payments`

Entry: [src/pages/PlatformPages.tsx](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/PlatformPages.tsx) (PaymentsPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/PlatformPages.tsx](#src-pages-platformpages-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/components/security/SecurityControls.tsx](#src-components-security-securitycontrols-tsx), [src/auth.tsx](#src-auth-tsx)

### SUPERADMIN-007 — `/users`

Entry: [src/pages/PlatformPages.tsx](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/PlatformPages.tsx) (UsersPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/PlatformPages.tsx](#src-pages-platformpages-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/components/security/SecurityControls.tsx](#src-components-security-securitycontrols-tsx), [src/auth.tsx](#src-auth-tsx)

### SUPERADMIN-008 — `/users/:id`

Entry: [src/pages/PlatformPages.tsx](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/PlatformPages.tsx) (UserDetailPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/PlatformPages.tsx](#src-pages-platformpages-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/components/security/SecurityControls.tsx](#src-components-security-securitycontrols-tsx), [src/auth.tsx](#src-auth-tsx)

### SUPERADMIN-009 — `/audit`

Entry: [src/pages/PlatformPages.tsx](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/PlatformPages.tsx) (AuditPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/PlatformPages.tsx](#src-pages-platformpages-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/components/security/SecurityControls.tsx](#src-components-security-securitycontrols-tsx), [src/auth.tsx](#src-auth-tsx)

### SUPERADMIN-010 — `/flags`

Entry: [src/pages/PlatformPages.tsx](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/PlatformPages.tsx) (FeatureFlagsPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/PlatformPages.tsx](#src-pages-platformpages-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/components/security/SecurityControls.tsx](#src-components-security-securitycontrols-tsx), [src/auth.tsx](#src-auth-tsx)

### SUPERADMIN-011 — `/plans/new`

Entry: [src/pages/CatalogPages.tsx](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx) (PlansPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/CatalogPages.tsx](#src-pages-catalogpages-tsx), [src/components/ui/SearchSelect.tsx](#src-components-ui-searchselect-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/auth.tsx](#src-auth-tsx), [src/components/security/SecurityControls.tsx](#src-components-security-securitycontrols-tsx)

### SUPERADMIN-012 — `/plans/:id/edit`

Entry: [src/pages/CatalogPages.tsx](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx) (PlansPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/CatalogPages.tsx](#src-pages-catalogpages-tsx), [src/components/ui/SearchSelect.tsx](#src-components-ui-searchselect-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/auth.tsx](#src-auth-tsx), [src/components/security/SecurityControls.tsx](#src-components-security-securitycontrols-tsx)

### SUPERADMIN-013 — `/plans/:id/assign`

Entry: [src/pages/CatalogPages.tsx](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx) (PlanAssignmentPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/CatalogPages.tsx](#src-pages-catalogpages-tsx), [src/components/ui/SearchSelect.tsx](#src-components-ui-searchselect-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/auth.tsx](#src-auth-tsx), [src/components/security/SecurityControls.tsx](#src-components-security-securitycontrols-tsx)

### SUPERADMIN-014 — `/platform-roles/:id/assign`

Entry: [src/pages/CatalogPages.tsx](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx) (RoleAssignmentPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/CatalogPages.tsx](#src-pages-catalogpages-tsx), [src/components/ui/SearchSelect.tsx](#src-components-ui-searchselect-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/auth.tsx](#src-auth-tsx), [src/components/security/SecurityControls.tsx](#src-components-security-securitycontrols-tsx)

### SUPERADMIN-015 — `/configuration/:type/:id/history`

Entry: [src/pages/CatalogPages.tsx](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx) (ConfigurationHistoryPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/CatalogPages.tsx](#src-pages-catalogpages-tsx), [src/components/ui/SearchSelect.tsx](#src-components-ui-searchselect-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/auth.tsx](#src-auth-tsx), [src/components/security/SecurityControls.tsx](#src-components-security-securitycontrols-tsx)

### SUPERADMIN-016 — `/plans`

Entry: [src/pages/CatalogPages.tsx](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx) (PlansPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/CatalogPages.tsx](#src-pages-catalogpages-tsx), [src/components/ui/SearchSelect.tsx](#src-components-ui-searchselect-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/auth.tsx](#src-auth-tsx), [src/components/security/SecurityControls.tsx](#src-components-security-securitycontrols-tsx)

### SUPERADMIN-017 — `/org-roles`

Entry: [src/pages/CatalogPages.tsx](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx) (RolesPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/CatalogPages.tsx](#src-pages-catalogpages-tsx), [src/components/ui/SearchSelect.tsx](#src-components-ui-searchselect-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/auth.tsx](#src-auth-tsx), [src/components/security/SecurityControls.tsx](#src-components-security-securitycontrols-tsx)

### SUPERADMIN-018 — `/platform-roles`

Entry: [src/pages/CatalogPages.tsx](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx) (RolesPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/CatalogPages.tsx](#src-pages-catalogpages-tsx), [src/components/ui/SearchSelect.tsx](#src-components-ui-searchselect-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/auth.tsx](#src-auth-tsx), [src/components/security/SecurityControls.tsx](#src-components-security-securitycontrols-tsx)

### SUPERADMIN-019 — `/transaction-fee`

Entry: [src/pages/CatalogPages.tsx](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx) (TransactionFeePage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/CatalogPages.tsx](#src-pages-catalogpages-tsx), [src/components/ui/SearchSelect.tsx](#src-components-ui-searchselect-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/auth.tsx](#src-auth-tsx), [src/components/security/SecurityControls.tsx](#src-components-security-securitycontrols-tsx)

### SUPERADMIN-020 — `/settings`

Entry: [src/pages/PlatformPages.tsx](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/PlatformPages.tsx) (SettingsPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/PlatformPages.tsx](#src-pages-platformpages-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/components/security/SecurityControls.tsx](#src-components-security-securitycontrols-tsx), [src/auth.tsx](#src-auth-tsx)

### SUPERADMIN-021 — `*`

Entry: [src/pages/NotFoundPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/NotFoundPage.tsx) (NotFoundPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/auth.tsx](#src-auth-tsx)

### SUPERADMIN-022 — `/login`

Entry: [src/pages/CustomerStyleLoginPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CustomerStyleLoginPage.tsx) (LoginPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/CustomerStyleLoginPage.tsx](#src-pages-customerstyleloginpage-tsx), [src/components/Legal.tsx](#src-components-legal-tsx), [src/auth.tsx](#src-auth-tsx), [src/components/ui/OtpInput.tsx](#src-components-ui-otpinput-tsx)

### SUPERADMIN-023 — `/terms`

Entry: [src/components/Legal.tsx](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/Legal.tsx) (LegalDocumentPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/components/Legal.tsx](#src-components-legal-tsx), [src/auth.tsx](#src-auth-tsx)

### SUPERADMIN-024 — `/privacy`

Entry: [src/components/Legal.tsx](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/Legal.tsx) (LegalDocumentPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/components/Legal.tsx](#src-components-legal-tsx), [src/auth.tsx](#src-auth-tsx)

### SUPERADMIN-025 — `/forgot-password`

Entry: [src/pages/PasswordResetPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/PasswordResetPage.tsx) (PasswordResetPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/PasswordResetPage.tsx](#src-pages-passwordresetpage-tsx), [src/components/ui/OtpInput.tsx](#src-components-ui-otpinput-tsx)

### SUPERADMIN-026 — `/*`

Entry: [src/App.tsx](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/App.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/auth.tsx](#src-auth-tsx), [src/components/Legal.tsx](#src-components-legal-tsx), [src/pages/CatalogPages.tsx](#src-pages-catalogpages-tsx), [src/components/ui/SearchSelect.tsx](#src-components-ui-searchselect-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/components/security/SecurityControls.tsx](#src-components-security-securitycontrols-tsx), [src/components/layout/AppShell.tsx](#src-components-layout-appshell-tsx), [src/pages/CustomerStyleLoginPage.tsx](#src-pages-customerstyleloginpage-tsx), [src/components/ui/OtpInput.tsx](#src-components-ui-otpinput-tsx), [src/pages/PasswordResetPage.tsx](#src-pages-passwordresetpage-tsx), [src/pages/PlatformPages.tsx](#src-pages-platformpages-tsx)

## State and dialog discovery index

Includes shared UI even when it is not reachable from a sidebar. State hooks may include internal implementation state; classify during page inspection. URL-driven and imperative dialogs may require additional manual cases.

<a id="src-auth-tsx"></a>

### src/auth.tsx

- [ ] State [line 39](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/auth.tsx:39): `[logoutError, setLogoutError] = useState("")`
- [ ] State [line 40](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/auth.tsx:40): `[session, setSession] = useState<PlatformSession &#124; null>(null)`
- [ ] State [line 41](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/auth.tsx:41): `[challenge, setChallenge] = useState<Challenge &#124; null>(null)`
- [ ] State [line 42](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/auth.tsx:42): `[loading, setLoading] = useState(true)`

<a id="src-components-layout-appshell-tsx"></a>

### src/components/layout/AppShell.tsx

- [ ] State [line 74](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/layout/AppShell.tsx:74): `[open, setOpen] = useState(false)`
- [ ] UI [line 165](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/layout/AppShell.tsx:165): `<Dialog.Root open={open} onOpenChange={setOpen}>`
- [ ] UI [line 166](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/layout/AppShell.tsx:166): `<Dialog.Trigger asChild>`
- [ ] UI [line 171](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/layout/AppShell.tsx:171): `<Menu className="h-5 w-5" />`
- [ ] UI [line 174](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/layout/AppShell.tsx:174): `<Dialog.Portal>`
- [ ] UI [line 175](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/layout/AppShell.tsx:175): `<Dialog.Overlay className="fixed inset-0 z-40 bg-black/45 backdrop-blur-sm" />`
- [ ] UI [line 176](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/layout/AppShell.tsx:176): `<Dialog.Content className="navigation-drawer fixed inset-y-0 left-0 z-50 w-[min(19rem,88vw)] outline-none">`
- [ ] UI [line 177](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/layout/AppShell.tsx:177): `<Dialog.Title className="sr-only">`
- [ ] UI [line 180](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/layout/AppShell.tsx:180): `<Dialog.Description className="sr-only">`
- [ ] UI [line 184](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/layout/AppShell.tsx:184): `<Dialog.Close aria-label="Close navigation" className="absolute right-2 top-[72px] rounded-lg bg-[var(--surface)] p-2" >`
- [ ] UI [line 211](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/layout/AppShell.tsx:211): `<DropdownMenu.Root>`
- [ ] UI [line 212](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/layout/AppShell.tsx:212): `<DropdownMenu.Trigger className="flex items-center gap-2 rounded-lg p-1.5 outline-none hover:bg-[var(--surface-hover)]" aria-label="Account menu" >`
- [ ] UI [line 230](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/layout/AppShell.tsx:230): `<DropdownMenu.Portal>`
- [ ] UI [line 231](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/layout/AppShell.tsx:231): `<DropdownMenu.Content align="end" sideOffset={10} className="z-50 w-60 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1.5 shadow-xl" >`
- [ ] UI [line 236](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/layout/AppShell.tsx:236): `<DropdownMenu.Label className="truncate px-3 py-2 text-xs text-[var(--text-muted)]">`
- [ ] UI [line 239](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/layout/AppShell.tsx:239): `<DropdownMenu.Item asChild>`
- [ ] UI [line 248](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/layout/AppShell.tsx:248): `<DropdownMenu.Separator className="my-1 h-px bg-[var(--border)]" />`
- [ ] UI [line 249](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/layout/AppShell.tsx:249): `<DropdownMenu.Item onSelect={() => void auth.logout()} className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-500 outline-none focus:bg-[var(--surface-hover)]" >`

<a id="src-components-legal-tsx"></a>

### src/components/Legal.tsx

- [ ] State [line 57](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/Legal.tsx:57): `[acceptedKey, setAcceptedKey] = useState<string &#124; null>(null)`
- [ ] State [line 58](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/Legal.tsx:58): `[busy, setBusy] = useState(false)`
- [ ] State [line 59](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/Legal.tsx:59): `[error, setError] = useState("")`
- [ ] UI [line 76](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/Legal.tsx:76): `<RadixDialog.Root open>`
- [ ] UI [line 76](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/Legal.tsx:76): `<RadixDialog.Portal>`
- [ ] UI [line 76](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/Legal.tsx:76): `<RadixDialog.Overlay asChild>`
- [ ] UI [line 77](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/Legal.tsx:77): `<RadixDialog.Content asChild onEscapeKeyDown={(event) => event.preventDefault()} onPointerDownOutside={(event) => event.preventDefault()}>`
- [ ] UI [line 79](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/Legal.tsx:79): `<RadixDialog.Title asChild>`
- [ ] UI [line 80](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/Legal.tsx:80): `<RadixDialog.Description asChild>`

<a id="src-components-security-securitycontrols-tsx"></a>

### src/components/security/SecurityControls.tsx

- [ ] State [line 64](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/security/SecurityControls.tsx:64): `[sessions, setSessions] = useState<Session[]>([])`
- [ ] State [line 65](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/security/SecurityControls.tsx:65): `[currentId, setCurrentId] = useState("")`
- [ ] State [line 66](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/security/SecurityControls.tsx:66): `[passkeys, setPasskeys] = useState<Passkey[]>([])`
- [ ] State [line 67](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/security/SecurityControls.tsx:67): `[busy, setBusy] = useState("")`
- [ ] State [line 68](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/security/SecurityControls.tsx:68): `[error, setError] = useState("")`
- [ ] State [line 69](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/security/SecurityControls.tsx:69): `[approvals, setApprovals] = useState<Approval[]>([])`
- [ ] State [line 70](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/security/SecurityControls.tsx:70): `[currentAdminId, setCurrentAdminId] = useState("")`
- [ ] State [line 71](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/security/SecurityControls.tsx:71): `[feeType, setFeeType] = useState<"NONE" &#124; "FIXED" &#124; "PERCENT">("NONE")`
- [ ] State [line 72](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/security/SecurityControls.tsx:72): `[feeValue, setFeeValue] = useState("")`
- [ ] State [line 73](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/security/SecurityControls.tsx:73): `[requestReason, setRequestReason] = useState("")`
- [ ] State [line 74](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/security/SecurityControls.tsx:74): `[decisionReasons, setDecisionReasons] = useState< Record<string, string> >({})`
- [ ] URL state [line 81](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/security/SecurityControls.tsx:81): `api.get<{ current_session_id: string; sessions: Session[] }>("/platform/auth/sessions")`

<a id="src-components-ui-dialog-tsx"></a>

### src/components/ui/Dialog.tsx

- [ ] UI [line 19](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/ui/Dialog.tsx:19): `<RadixDialog.Root open={open} onOpenChange={onOpenChange}>`
- [ ] UI [line 22](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/ui/Dialog.tsx:22): `<RadixDialog.Portal forceMount>`
- [ ] UI [line 23](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/ui/Dialog.tsx:23): `<RadixDialog.Overlay asChild forceMount>`
- [ ] UI [line 33](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/ui/Dialog.tsx:33): `<RadixDialog.Content asChild forceMount>`
- [ ] UI [line 51](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/ui/Dialog.tsx:51): `<RadixDialog.Title className="text-base font-bold text-gray-900 dark:text-white">`
- [ ] UI [line 55](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/ui/Dialog.tsx:55): `<RadixDialog.Description className="mt-0.5 text-sm text-gray-500 dark:text-slate-400">`
- [ ] UI [line 60](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/ui/Dialog.tsx:60): `<RadixDialog.Close aria-label="Close dialog" className="text-gray-400 hover:text-gray-600 dark:hover:text-slate-300 transition-colors flex h-10 w-10 shrink-0 items-center justify-center rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 -mt-1 -mr-1">`

<a id="src-components-ui-otpinput-tsx"></a>

### src/components/ui/OtpInput.tsx

- [ ] State [line 19](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/ui/OtpInput.tsx:19): `[internal, setInternal] = useState("")`

<a id="src-components-ui-pagination-tsx"></a>

### src/components/ui/Pagination.tsx

- [ ] State [line 48](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/ui/Pagination.tsx:48): `[pageInput, setPageInput] = useState("")`
- [ ] UI [line 168](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/ui/Pagination.tsx:168): `<Select aria-label="Rows per page" value={String(pageSize)} disabled={busy} onValueChange={(value) => { if (!busy) onPageSizeChange(Number(value)); }} options={pageSizeOptions.map((size) => ({ label: String(size), value: String(size), }))} />`

<a id="src-components-ui-searchselect-tsx"></a>

### src/components/ui/SearchSelect.tsx

- [ ] State [line 14](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/ui/SearchSelect.tsx:14): `[open, setOpen] = useState(false)`
- [ ] State [line 15](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/ui/SearchSelect.tsx:15): `[chosen, setChosen] = useState<Option>()`
- [ ] UI [line 21](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/ui/SearchSelect.tsx:21): `<Popover.Root open={open} onOpenChange={setOpen}>`
- [ ] UI [line 22](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/ui/SearchSelect.tsx:22): `<Popover.Trigger asChild>`
- [ ] UI [line 23](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/ui/SearchSelect.tsx:23): `<Popover.Portal>`
- [ ] UI [line 23](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/ui/SearchSelect.tsx:23): `<Popover.Content align="start" sideOffset={6} onOpenAutoFocus={event => {event.preventDefault(); input.current?.focus();}} className="z-50 w-[var(--radix-popover-trigger-width)] max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-xl">`

<a id="src-components-ui-select-tsx"></a>

### src/components/ui/Select.tsx

- [ ] UI [line 34](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/ui/Select.tsx:34): `<RadixSelect.Root value={value} onValueChange={onValueChange} disabled={disabled}>`
- [ ] UI [line 35](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/ui/Select.tsx:35): `<RadixSelect.Trigger id={id} aria-label={ariaLabel &#124;&#124; id &#124;&#124; placeholder} aria-invalid={Boolean(error) &#124;&#124; undefined} className={cn( "disabled:opacity-35 disabled:cursor-not-allowed w-full h-10 flex items-center justify-between gap-2 rounded-xl border px-4 text-sm whitespace-nowrap outline-none transition-all duration-150 text-left shadow-xs", "border-gray-200 bg-white text-gray-900 hover:border-gray-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20", "dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-600 dark:focus:bo … (read source)`
- [ ] UI [line 48](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/ui/Select.tsx:48): `<RadixSelect.Value placeholder={t(placeholder)}>`
- [ ] UI [line 51](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/ui/Select.tsx:51): `<RadixSelect.Icon>`
- [ ] UI [line 56](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/ui/Select.tsx:56): `<RadixSelect.Portal>`
- [ ] UI [line 57](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/ui/Select.tsx:57): `<RadixSelect.Content position="popper" sideOffset={6} className={cn( "z-50 min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-xl border shadow-lg", "bg-white border-gray-200 dark:bg-slate-900 dark:border-slate-700", "animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95", )} >`
- [ ] UI [line 66](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/ui/Select.tsx:66): `<RadixSelect.ScrollUpButton className="flex items-center justify-center py-1 text-gray-400 dark:text-slate-500">`
- [ ] UI [line 70](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/ui/Select.tsx:70): `<RadixSelect.Viewport className="p-1 max-h-60">`
- [ ] UI [line 72](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/ui/Select.tsx:72): `<RadixSelect.Item key={val} value={val} className={cn( "relative flex items-center gap-2 px-3 py-2 rounded-xl text-sm whitespace-nowrap cursor-pointer select-none outline-none", "text-gray-700 dark:text-slate-300", "data-[highlighted]:bg-gray-100 data-[highlighted]:text-gray-900", "dark:data-[highlighted]:bg-slate-800 dark:data-[highlighted]:text-slate-100", "data-[state=checked]:font-medium data-[state=checked]:text-gray-900 dark:data-[state=checked]:text-white", )} >`
- [ ] UI [line 83](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/ui/Select.tsx:83): `<RadixSelect.ItemText>`
- [ ] UI [line 84](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/ui/Select.tsx:84): `<RadixSelect.ItemIndicator className="ml-auto">`
- [ ] UI [line 91](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/ui/Select.tsx:91): `<RadixSelect.ScrollDownButton className="flex items-center justify-center py-1 text-gray-400 dark:text-slate-500">`

<a id="src-components-ui-toast-tsx"></a>

### src/components/ui/Toast.tsx

- [ ] State [line 35](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/components/ui/Toast.tsx:35): `[toasts, setToasts] = useState<ToastMessage[]>([])`

<a id="src-pages-catalogpages-tsx"></a>

### src/pages/CatalogPages.tsx

- [ ] State [line 173](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx:173): `[page, setPage] = useState(1)`
- [ ] State [line 251](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx:251): `[page, setPage] = useState(1)`
- [ ] State [line 252](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx:252): `[search, setSearch] = useState("")`
- [ ] State [line 253](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx:253): `[editing, setEditing] = useState<Plan &#124; null &#124; undefined>(undefined)`
- [ ] State [line 254](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx:254): `[form, setForm] = useState(emptyPlan)`
- [ ] State [line 255](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx:255): `[bannerFile, setBannerFile] = useState<File &#124; null>(null)`
- [ ] State [line 256](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx:256): `[bannerPreview, setBannerPreview] = useState("")`
- [ ] State [line 257](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx:257): `[bannerCleared, setBannerCleared] = useState(false)`
- [ ] State [line 258](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx:258): `[busy, setBusy] = useState(false)`
- [ ] State [line 259](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx:259): `[error, setError] = useState("")`
- [ ] UI [line 408](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx:408): `<Select value={form.billing_interval} onValueChange={(billing_interval) => setForm({ ...form, billing_interval }) } options={[ { value: "MONTHLY", label: "Monthly" }, { value: "YEARLY", label: "Yearly" }, ]} />`
- [ ] UI [line 439](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx:439): `<Select value={form.is_active ? "active" : "archived"} onValueChange={(v) => setForm({ ...form, is_active: v === "active" }) } options={[ { value: "active", label: "Active" }, { value: "archived", label: "Archived" }, ]} />`
- [ ] State [line 572](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx:572): `[search, setSearch] = useState("")`
- [ ] State [line 573](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx:573): `[org, setOrg] = useState("")`
- [ ] State [line 574](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx:574): `[reason, setReason] = useState("")`
- [ ] State [line 575](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx:575): `[error, setError] = useState("")`
- [ ] State [line 576](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx:576): `[busy, setBusy] = useState(false)`
- [ ] State [line 577](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx:577): `[page, setPage] = useState(1)`
- [ ] UI [line 618](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx:618): `<SearchSelect label="Organization" placeholder="Choose organization" value={org} onValueChange={setOrg} search={search} onSearchChange={value => {setSearch(value); setPage(1);}} page={page} total={orgs.data?.total ?? 0} onPageChange={setPage} loading={orgs.isFetching} options={orgs.data?.items.map(o => ({value:o.id,label:o.company_name})) ?? []} />`
- [ ] State [line 656](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx:656): `[page, setPage] = useState(1)`
- [ ] State [line 657](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx:657): `[search, setSearch] = useState("")`
- [ ] State [line 658](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx:658): `[editing, setEditing] = useState<Role &#124; null &#124; undefined>()`
- [ ] State [line 659](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx:659): `[name, setName] = useState("")`
- [ ] State [line 660](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx:660): `[description, setDescription] = useState("")`
- [ ] State [line 661](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx:661): `[permissions, setPermissions] = useState<string[]>([])`
- [ ] State [line 662](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx:662): `[active, setActive] = useState(true)`
- [ ] State [line 663](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx:663): `[reason, setReason] = useState("")`
- [ ] State [line 664](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx:664): `[busy, setBusy] = useState(false)`
- [ ] State [line 665](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx:665): `[error, setError] = useState("")`
- [ ] State [line 709](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx:709): `[expanded, setExpanded] = useState<string[]>(["Bookings", "Organizations"])`
- [ ] State [line 828](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx:828): `[page, setPage] = useState(1)`
- [ ] State [line 829](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx:829): `[search, setSearch] = useState("")`
- [ ] State [line 830](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx:830): `[target, setTarget] = useState("")`
- [ ] State [line 831](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx:831): `[selected, setSelected] = useState<{id:string;role_id:string} &#124; undefined>()`
- [ ] State [line 832](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx:832): `[reason, setReason] = useState("")`
- [ ] State [line 833](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx:833): `[error, setError] = useState("")`
- [ ] State [line 834](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx:834): `[busy, setBusy] = useState(false)`
- [ ] UI [line 876](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CatalogPages.tsx:876): `<SearchSelect label="Administrator" placeholder="Choose administrator" value={target} onValueChange={value => {setTarget(value); setSelected(q.data?.items.find(a => a.id === value));}} search={search} onSearchChange={value => {setSearch(value); setPage(1);}} page={page} total={canViewAdmins && !q.isError ? q.data?.total ?? 0 : 0} onPageChange={setPage} loading={q.isFetching} options={canViewAdmins && !q.isError ? q.data?.items.filter(a => a.id !== auth.session?.platform_admin.id).map(a => ({value:a.id,label:'${a.first_name} ${a.last_name}'})) ?? [] : []} />`

<a id="src-pages-customerstyleloginpage-tsx"></a>

### src/pages/CustomerStyleLoginPage.tsx

- [ ] State [line 16](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CustomerStyleLoginPage.tsx:16): `[email, setEmail] = useState("")`
- [ ] State [line 17](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CustomerStyleLoginPage.tsx:17): `[password, setPassword] = useState("")`
- [ ] State [line 18](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CustomerStyleLoginPage.tsx:18): `[showPassword, setShowPassword] = useState(false)`
- [ ] State [line 19](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CustomerStyleLoginPage.tsx:19): `[code, setCode] = useState("")`
- [ ] State [line 20](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CustomerStyleLoginPage.tsx:20): `[busy, setBusy] = useState(false)`
- [ ] State [line 21](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CustomerStyleLoginPage.tsx:21): `[error, setError] = useState("")`
- [ ] State [line 22](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CustomerStyleLoginPage.tsx:22): `[notice, setNotice] = useState("")`
- [ ] State [line 23](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CustomerStyleLoginPage.tsx:23): `[resendIn, setResendIn] = useState(0)`
- [ ] UI [line 54](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/CustomerStyleLoginPage.tsx:54): `<OtpInput value={code} onChange={setCode} autoFocus invalid={Boolean(error)} />`

<a id="src-pages-passwordresetpage-tsx"></a>

### src/pages/PasswordResetPage.tsx

- [ ] State [line 13](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/PasswordResetPage.tsx:13): `[email, setEmail] = useState("")`
- [ ] State [line 14](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/PasswordResetPage.tsx:14): `[challenge, setChallenge] = useState("")`
- [ ] State [line 15](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/PasswordResetPage.tsx:15): `[resetToken, setResetToken] = useState("")`
- [ ] State [line 16](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/PasswordResetPage.tsx:16): `[code, setCode] = useState("")`
- [ ] State [line 17](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/PasswordResetPage.tsx:17): `[password, setPassword] = useState("")`
- [ ] State [line 18](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/PasswordResetPage.tsx:18): `[confirmation, setConfirmation] = useState("")`
- [ ] State [line 19](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/PasswordResetPage.tsx:19): `[visible, setVisible] = useState(false)`
- [ ] State [line 20](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/PasswordResetPage.tsx:20): `[busy, setBusy] = useState(false)`
- [ ] State [line 21](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/PasswordResetPage.tsx:21): `[error, setError] = useState("")`
- [ ] State [line 22](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/PasswordResetPage.tsx:22): `[done, setDone] = useState(false)`
- [ ] UI [line 53](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/PasswordResetPage.tsx:53): `<OtpInput value={code} onChange={setCode} autoFocus invalid={Boolean(error)} ariaLabel="Reset code" />`

<a id="src-pages-platformpages-tsx"></a>

### src/pages/PlatformPages.tsx

- [ ] UI [line 334](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/PlatformPages.tsx:334): `<Select id="status-filter" value={dir.status} onValueChange={(v) => dir.update("status", v)} options={[ { value: "all", label: "All statuses" }, { value: "active", label: "Active" }, { value: "inactive", label: "Inactive" }, ]} />`
- [ ] State [line 399](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/PlatformPages.tsx:399): `[days, setDays] = useState("30")`
- [ ] UI [line 410](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/PlatformPages.tsx:410): `<Select id="overview-period" value={days} onValueChange={setDays} options={["7", "30", "90"].map((value) => ({ value, label: 'Last ${value} days', }))} />`
- [ ] UI [line 777](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/PlatformPages.tsx:777): `<Select id="transaction-kind" value={kind} onValueChange={(v) => dir.update("kind", v)} options={[ { value: "all", label: "All types" }, { value: "PAYMENT", label: "Payments" }, { value: "REFUND", label: "Refunds" }, ]} />`
- [ ] UI [line 789](/Users/vensandrot/Documents/repositories/DationUS_SuperadminPlatform/src/pages/PlatformPages.tsx:789): `<Select id="settlement-status" value={settlement} onValueChange={(v) => dir.update("settlement", v)} options={["all", "SUCCEEDED", "PENDING", "FAILED"].map( (value) => ({ value, label: value === "all" ? "All settlements" : words(value), }), )} />`
