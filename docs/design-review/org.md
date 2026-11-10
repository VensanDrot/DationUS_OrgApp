# DationUS_OrgPlatform: route and state checklist

Source snapshot: 2026-11-06. **Inventory, not visual acceptance.** Generated from route declarations, native route files, imports, state hooks and interactive components. Dynamic branches and declarative tab arrays still require the route's manual state audit. Re-run the generator to discover new surfaces; record acceptance separately in EVIDENCE.md.

## Every route's acceptance gate

- Inventory: inspect all reachable components and enumerate tabs, query-driven views, nested editors, menus and dialogs (including role-only actions). Source marker list below is a discovery aid, not proof of exhaustiveness.
- Data: loading, empty, populated, pagination/filter/search, stale/deleted record, read failure and retry. Mark genuinely inapplicable cases with a reason.
- Editing: validation, dirty/back/cancel, pending/double submit, success, failure before submission, uncertain response after submission, retry/recovery. Never fabricate payment success.
- Access: signed out/expired, restricted role/branch, deep link, revoked permission and account change.
- Visual: website 320/430/768/1280; native phone portrait and tablet portrait/landscape. Normal text by default; controlled large-text check then restore. en/es/ru; light/dark; keyboard focus, reduced motion and screen reader.
- Evidence: exact URL/state/role/locale/theme/viewport, screenshot, observed result and fix/check. A redirect to login does not verify the protected page.

## Routes (55)

### ORG-001 — `/forgot-password`

Entry: [src/pages/auth/ForgotPasswordPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/auth/ForgotPasswordPage.tsx) (ForgotPasswordPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/auth/ForgotPasswordPage.tsx](#src-pages-auth-forgotpasswordpage-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/ui/OtpInput.tsx](#src-components-ui-otpinput-tsx), [src/components/layout/LanguageMenu.tsx](#src-components-layout-languagemenu-tsx)

### ORG-002 — `/login`

Entry: [src/pages/auth/LoginPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/auth/LoginPage.tsx) (LoginPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/auth/LoginPage.tsx](#src-pages-auth-loginpage-tsx), [src/components/legal/Legal.tsx](#src-components-legal-legal-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/layout/LanguageMenu.tsx](#src-components-layout-languagemenu-tsx), [src/components/ui/Toast.tsx](#src-components-ui-toast-tsx), [src/components/ui/OtpInput.tsx](#src-components-ui-otpinput-tsx)

### ORG-003 — `/register`

Entry: [src/pages/auth/RegisterPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/auth/RegisterPage.tsx) (RegisterPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/auth/RegisterPage.tsx](#src-pages-auth-registerpage-tsx), [src/components/legal/Legal.tsx](#src-components-legal-legal-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/layout/LanguageMenu.tsx](#src-components-layout-languagemenu-tsx), [src/components/ui/Toast.tsx](#src-components-ui-toast-tsx)

### ORG-004 — `/verify-otp`

Entry: [src/pages/auth/VerifyOtpPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/auth/VerifyOtpPage.tsx) (VerifyOtpPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/auth/VerifyOtpPage.tsx](#src-pages-auth-verifyotppage-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/ui/OtpInput.tsx](#src-components-ui-otpinput-tsx), [src/components/layout/LanguageMenu.tsx](#src-components-layout-languagemenu-tsx)

### ORG-005 — `/invite/:token`

Entry: [src/pages/invite/InvitePage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/invite/InvitePage.tsx) (InvitePage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/invite/InvitePage.tsx](#src-pages-invite-invitepage-tsx), [src/components/legal/Legal.tsx](#src-components-legal-legal-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/layout/LanguageMenu.tsx](#src-components-layout-languagemenu-tsx), [src/components/ui/Toast.tsx](#src-components-ui-toast-tsx), [src/components/skeletons/PagePreviews.tsx](#src-components-skeletons-pagepreviews-tsx), [src/components/skeletons/PageSkeletons.tsx](#src-components-skeletons-pageskeletons-tsx)

### ORG-006 — `/customer-invite/:token`

Entry: [src/pages/invite/CustomerInvitePage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/invite/CustomerInvitePage.tsx) (CustomerInvitePage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/invite/CustomerInvitePage.tsx](#src-pages-invite-customerinvitepage-tsx), [src/i18n.tsx](#src-i18n-tsx)

### ORG-007 — `/terms`

Entry: [src/components/legal/Legal.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/legal/Legal.tsx) (LegalDocumentPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/components/legal/Legal.tsx](#src-components-legal-legal-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/layout/LanguageMenu.tsx](#src-components-layout-languagemenu-tsx), [src/components/ui/Toast.tsx](#src-components-ui-toast-tsx)

### ORG-008 — `/privacy`

Entry: [src/components/legal/Legal.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/legal/Legal.tsx) (LegalDocumentPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/components/legal/Legal.tsx](#src-components-legal-legal-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/layout/LanguageMenu.tsx](#src-components-layout-languagemenu-tsx), [src/components/ui/Toast.tsx](#src-components-ui-toast-tsx)

### ORG-009 — `/pay/:token`

Entry: [src/pages/payment/PaymentRequestPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/payment/PaymentRequestPage.tsx) (PaymentRequestPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: No markers detected; inspect page manually.

### ORG-010 — `/save-card/:token`

Entry: [src/pages/payment/SaveCardPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/payment/SaveCardPage.tsx) (SaveCardPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/i18n.tsx](#src-i18n-tsx)

### ORG-011 — `/profile/setup`

Entry: [src/pages/profile/SetupProfilePage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/profile/SetupProfilePage.tsx) (SetupProfilePage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/profile/SetupProfilePage.tsx](#src-pages-profile-setupprofilepage-tsx), [src/i18n.tsx](#src-i18n-tsx)

### ORG-012 — `/`

Entry: [src/components/layout/DashboardLayout.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/layout/DashboardLayout.tsx) (DashboardLayout).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/components/layout/DashboardLayout.tsx](#src-components-layout-dashboardlayout-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/skeletons/PagePreviews.tsx](#src-components-skeletons-pagepreviews-tsx), [src/components/skeletons/PageSkeletons.tsx](#src-components-skeletons-pageskeletons-tsx), [src/components/layout/OrganizationOnboardingShell.tsx](#src-components-layout-organizationonboardingshell-tsx), [src/components/layout/LanguageMenu.tsx](#src-components-layout-languagemenu-tsx), [src/components/ui/Toast.tsx](#src-components-ui-toast-tsx), [src/components/layout/Sidebar.tsx](#src-components-layout-sidebar-tsx), [src/components/legal/Legal.tsx](#src-components-legal-legal-tsx), [src/components/layout/TopBar.tsx](#src-components-layout-topbar-tsx), [src/components/layout/NotificationsDropdown.tsx](#src-components-layout-notificationsdropdown-tsx)

### ORG-013 — `/dashboard`

Entry: [src/pages/DashboardPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/DashboardPage.tsx) (DashboardPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/DashboardPage.tsx](#src-pages-dashboardpage-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/layout/DashboardLayout.tsx](#src-components-layout-dashboardlayout-tsx), [src/components/skeletons/PagePreviews.tsx](#src-components-skeletons-pagepreviews-tsx), [src/components/skeletons/PageSkeletons.tsx](#src-components-skeletons-pageskeletons-tsx), [src/components/layout/OrganizationOnboardingShell.tsx](#src-components-layout-organizationonboardingshell-tsx), [src/components/layout/LanguageMenu.tsx](#src-components-layout-languagemenu-tsx), [src/components/ui/Toast.tsx](#src-components-ui-toast-tsx), [src/components/layout/Sidebar.tsx](#src-components-layout-sidebar-tsx), [src/components/legal/Legal.tsx](#src-components-legal-legal-tsx), [src/components/layout/TopBar.tsx](#src-components-layout-topbar-tsx), [src/components/layout/NotificationsDropdown.tsx](#src-components-layout-notificationsdropdown-tsx), [src/components/ui/DatePicker.tsx](#src-components-ui-datepicker-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/components/dashboard/DashboardAnalyticsCharts.tsx](#src-components-dashboard-dashboardanalyticscharts-tsx)

### ORG-014 — `/my-bookings/new`

Entry: [src/pages/worker/WorkerBookingPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/worker/WorkerBookingPage.tsx) (WorkerBookingPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/worker/WorkerBookingPage.tsx](#src-pages-worker-workerbookingpage-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/components/ui/DatePicker.tsx](#src-components-ui-datepicker-tsx)

### ORG-015 — `/my-day`

Entry: [src/pages/worker/MyDayPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/worker/MyDayPage.tsx) (MyDayPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/worker/MyDayPage.tsx](#src-pages-worker-mydaypage-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/worker/WorkerAppointmentStatusActions.tsx](#src-components-worker-workerappointmentstatusactions-tsx), [src/components/ui/Dialog.tsx](#src-components-ui-dialog-tsx), [src/components/ui/Toast.tsx](#src-components-ui-toast-tsx), [src/components/worker/WorkerPaymentActions.tsx](#src-components-worker-workerpaymentactions-tsx), [src/components/bookings/TerminalPaymentStatus.tsx](#src-components-bookings-terminalpaymentstatus-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx)

### ORG-016 — `/my-calendar`

Entry: [src/pages/worker/WorkerCalendarPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/worker/WorkerCalendarPage.tsx) (WorkerCalendarPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/worker/WorkerCalendarPage.tsx](#src-pages-worker-workercalendarpage-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/ui/Dialog.tsx](#src-components-ui-dialog-tsx), [src/components/worker/WorkerPaymentActions.tsx](#src-components-worker-workerpaymentactions-tsx), [src/components/bookings/TerminalPaymentStatus.tsx](#src-components-bookings-terminalpaymentstatus-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/components/ui/Toast.tsx](#src-components-ui-toast-tsx), [src/components/worker/WorkerAppointmentStatusActions.tsx](#src-components-worker-workerappointmentstatusactions-tsx)

### ORG-017 — `/bookings`

Entry: [src/pages/bookings/BookingsPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx) (BookingsPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/bookings/BookingsPage.tsx](#src-pages-bookings-bookingspage-tsx), [src/components/bookings/RestoreNoShow.tsx](#src-components-bookings-restorenoshow-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/ui/Dialog.tsx](#src-components-ui-dialog-tsx), [src/components/bookings/AvailabilityPicker.tsx](#src-components-bookings-availabilitypicker-tsx), [src/components/ui/DatePicker.tsx](#src-components-ui-datepicker-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/components/ui/TimePicker.tsx](#src-components-ui-timepicker-tsx), [src/components/bookings/BookingPaymentsLedger.tsx](#src-components-bookings-bookingpaymentsledger-tsx), [src/components/bookings/TerminalPaymentStatus.tsx](#src-components-bookings-terminalpaymentstatus-tsx), [src/components/skeletons/PageSkeletons.tsx](#src-components-skeletons-pageskeletons-tsx), [src/components/ui/Toast.tsx](#src-components-ui-toast-tsx), [src/components/bookings/AddBookingAddonsDialog.tsx](#src-components-bookings-addbookingaddonsdialog-tsx), [src/components/bookings/CreateBookingDialog.tsx](#src-components-bookings-createbookingdialog-tsx), [src/components/customers/CustomerPicker.tsx](#src-components-customers-customerpicker-tsx), [src/utils/useDebouncedValue.tsx](#src-utils-usedebouncedvalue-tsx), [src/components/bookings/PaymentRequestsPanel.tsx](#src-components-bookings-paymentrequestspanel-tsx), [src/components/layout/DashboardLayout.tsx](#src-components-layout-dashboardlayout-tsx), [src/components/skeletons/PagePreviews.tsx](#src-components-skeletons-pagepreviews-tsx), [src/components/layout/OrganizationOnboardingShell.tsx](#src-components-layout-organizationonboardingshell-tsx), [src/components/layout/LanguageMenu.tsx](#src-components-layout-languagemenu-tsx), [src/components/layout/Sidebar.tsx](#src-components-layout-sidebar-tsx), [src/components/legal/Legal.tsx](#src-components-legal-legal-tsx), [src/components/layout/TopBar.tsx](#src-components-layout-topbar-tsx), [src/components/layout/NotificationsDropdown.tsx](#src-components-layout-notificationsdropdown-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx)

### ORG-018 — `/bookings/:bookingId`

Entry: [src/pages/bookings/BookingDetailPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingDetailPage.tsx) (BookingDetailPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/bookings/BookingDetailPage.tsx](#src-pages-bookings-bookingdetailpage-tsx), [src/components/bookings/RestoreNoShow.tsx](#src-components-bookings-restorenoshow-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/ui/Dialog.tsx](#src-components-ui-dialog-tsx), [src/pages/intake/BookingIntakePanel.tsx](#src-pages-intake-bookingintakepanel-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/components/layout/DashboardLayout.tsx](#src-components-layout-dashboardlayout-tsx), [src/components/skeletons/PagePreviews.tsx](#src-components-skeletons-pagepreviews-tsx), [src/components/skeletons/PageSkeletons.tsx](#src-components-skeletons-pageskeletons-tsx), [src/components/layout/OrganizationOnboardingShell.tsx](#src-components-layout-organizationonboardingshell-tsx), [src/components/layout/LanguageMenu.tsx](#src-components-layout-languagemenu-tsx), [src/components/ui/Toast.tsx](#src-components-ui-toast-tsx), [src/components/layout/Sidebar.tsx](#src-components-layout-sidebar-tsx), [src/components/legal/Legal.tsx](#src-components-legal-legal-tsx), [src/components/layout/TopBar.tsx](#src-components-layout-topbar-tsx), [src/components/layout/NotificationsDropdown.tsx](#src-components-layout-notificationsdropdown-tsx), [src/components/bookings/BookingPaymentsLedger.tsx](#src-components-bookings-bookingpaymentsledger-tsx), [src/components/bookings/TerminalPaymentStatus.tsx](#src-components-bookings-terminalpaymentstatus-tsx), [src/components/bookings/AddBookingAddonsDialog.tsx](#src-components-bookings-addbookingaddonsdialog-tsx), [src/components/bookings/PaymentRequestsPanel.tsx](#src-components-bookings-paymentrequestspanel-tsx)

### ORG-019 — `/intake-forms`

Entry: [src/pages/intake/IntakeFormsPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/intake/IntakeFormsPage.tsx) (IntakeFormsPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/intake/IntakeFormsPage.tsx](#src-pages-intake-intakeformspage-tsx), [src/components/ui/Toast.tsx](#src-components-ui-toast-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/ui/Dialog.tsx](#src-components-ui-dialog-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx)

### ORG-020 — `/intake-forms/:serviceId`

Entry: [src/pages/intake/IntakeFormsPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/intake/IntakeFormsPage.tsx) (IntakeFormsPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/intake/IntakeFormsPage.tsx](#src-pages-intake-intakeformspage-tsx), [src/components/ui/Toast.tsx](#src-components-ui-toast-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/ui/Dialog.tsx](#src-components-ui-dialog-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx)

### ORG-021 — `/action-inbox`

Entry: [src/pages/bookings/ActionInboxPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/ActionInboxPage.tsx) (ActionInboxPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/bookings/ActionInboxPage.tsx](#src-pages-bookings-actioninboxpage-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx)

### ORG-022 — `/customer-follow-up`

Entry: [src/pages/bookings/RetentionPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/RetentionPage.tsx) (RetentionPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/bookings/RetentionPage.tsx](#src-pages-bookings-retentionpage-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/pages/bookings/BookingRecoveryPage.tsx](#src-pages-bookings-bookingrecoverypage-tsx), [src/components/ui/DatePicker.tsx](#src-components-ui-datepicker-tsx), [src/components/ui/Dialog.tsx](#src-components-ui-dialog-tsx)

### ORG-023 — `/customer-follow-up/settings`

Entry: [src/pages/bookings/RetentionPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/RetentionPage.tsx) (RetentionPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/bookings/RetentionPage.tsx](#src-pages-bookings-retentionpage-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/pages/bookings/BookingRecoveryPage.tsx](#src-pages-bookings-bookingrecoverypage-tsx), [src/components/ui/DatePicker.tsx](#src-components-ui-datepicker-tsx), [src/components/ui/Dialog.tsx](#src-components-ui-dialog-tsx)

### ORG-024 — `/recovery-report`

Entry: [src/pages/bookings/RecoveryReportPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/RecoveryReportPage.tsx) (RecoveryReportPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/bookings/RecoveryReportPage.tsx](#src-pages-bookings-recoveryreportpage-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/pages/bookings/BookingRecoveryPage.tsx](#src-pages-bookings-bookingrecoverypage-tsx), [src/components/ui/DatePicker.tsx](#src-components-ui-datepicker-tsx), [src/components/ui/Dialog.tsx](#src-components-ui-dialog-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx)

### ORG-025 — `/worker-earnings`

Entry: [src/pages/payments/WorkerEarningsPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/payments/WorkerEarningsPage.tsx) (WorkerEarningsPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/payments/WorkerEarningsPage.tsx](#src-pages-payments-workerearningspage-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/ui/DatePicker.tsx](#src-components-ui-datepicker-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx)

### ORG-026 — `/waitlist`

Entry: [src/pages/bookings/BookingRecoveryPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingRecoveryPage.tsx) (BookingRecoveryPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/bookings/BookingRecoveryPage.tsx](#src-pages-bookings-bookingrecoverypage-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/components/ui/DatePicker.tsx](#src-components-ui-datepicker-tsx), [src/components/ui/Dialog.tsx](#src-components-ui-dialog-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx)

### ORG-027 — `/waitlist/new`

Entry: [src/pages/bookings/BookingRecoveryPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingRecoveryPage.tsx) (BookingRecoveryPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/bookings/BookingRecoveryPage.tsx](#src-pages-bookings-bookingrecoverypage-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/components/ui/DatePicker.tsx](#src-components-ui-datepicker-tsx), [src/components/ui/Dialog.tsx](#src-components-ui-dialog-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx)

### ORG-028 — `/day-closures`

Entry: [src/pages/bookings/DayClosuresPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/DayClosuresPage.tsx) (DayClosuresPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/bookings/DayClosuresPage.tsx](#src-pages-bookings-dayclosurespage-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/ui/DatePicker.tsx](#src-components-ui-datepicker-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/components/ui/Dialog.tsx](#src-components-ui-dialog-tsx), [src/pages/bookings/BookingRecoveryPage.tsx](#src-pages-bookings-bookingrecoverypage-tsx)

### ORG-029 — `/booking-recovery`

Entry: [src/pages/bookings/BookingRecoveryPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingRecoveryPage.tsx) (BookingRecoveryPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/bookings/BookingRecoveryPage.tsx](#src-pages-bookings-bookingrecoverypage-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/components/ui/DatePicker.tsx](#src-components-ui-datepicker-tsx), [src/components/ui/Dialog.tsx](#src-components-ui-dialog-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx)

### ORG-030 — `/classes`

Entry: [src/pages/classes/ClassSessionsPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx) (ClassSessionsPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/classes/ClassSessionsPage.tsx](#src-pages-classes-classsessionspage-tsx), [src/pages/classes/EnrollmentMaintenance.tsx](#src-pages-classes-enrollmentmaintenance-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/ui/Dialog.tsx](#src-components-ui-dialog-tsx), [src/components/ui/PriceInput.tsx](#src-components-ui-priceinput-tsx), [src/components/ui/Toast.tsx](#src-components-ui-toast-tsx), [src/components/layout/DashboardLayout.tsx](#src-components-layout-dashboardlayout-tsx), [src/components/skeletons/PagePreviews.tsx](#src-components-skeletons-pagepreviews-tsx), [src/components/skeletons/PageSkeletons.tsx](#src-components-skeletons-pageskeletons-tsx), [src/components/layout/OrganizationOnboardingShell.tsx](#src-components-layout-organizationonboardingshell-tsx), [src/components/layout/LanguageMenu.tsx](#src-components-layout-languagemenu-tsx), [src/components/layout/Sidebar.tsx](#src-components-layout-sidebar-tsx), [src/components/legal/Legal.tsx](#src-components-legal-legal-tsx), [src/components/layout/TopBar.tsx](#src-components-layout-topbar-tsx), [src/components/layout/NotificationsDropdown.tsx](#src-components-layout-notificationsdropdown-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/components/ui/NumberInput.tsx](#src-components-ui-numberinput-tsx)

### ORG-031 — `/classes/programs/new`

Entry: [src/pages/services/ServiceCreatePage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServiceCreatePage.tsx) (ServiceCreatePage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/services/ServiceCreatePage.tsx](#src-pages-services-servicecreatepage-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/layout/DashboardLayout.tsx](#src-components-layout-dashboardlayout-tsx), [src/components/skeletons/PagePreviews.tsx](#src-components-skeletons-pagepreviews-tsx), [src/components/skeletons/PageSkeletons.tsx](#src-components-skeletons-pageskeletons-tsx), [src/components/layout/OrganizationOnboardingShell.tsx](#src-components-layout-organizationonboardingshell-tsx), [src/components/layout/LanguageMenu.tsx](#src-components-layout-languagemenu-tsx), [src/components/ui/Toast.tsx](#src-components-ui-toast-tsx), [src/components/layout/Sidebar.tsx](#src-components-layout-sidebar-tsx), [src/components/legal/Legal.tsx](#src-components-legal-legal-tsx), [src/components/layout/TopBar.tsx](#src-components-layout-topbar-tsx), [src/components/layout/NotificationsDropdown.tsx](#src-components-layout-notificationsdropdown-tsx), [src/components/services/StripeTaxCodeSelect.tsx](#src-components-services-stripetaxcodeselect-tsx), [src/components/ui/NumberInput.tsx](#src-components-ui-numberinput-tsx), [src/components/ui/PriceInput.tsx](#src-components-ui-priceinput-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/components/payments/CustomerPaymentPolicyEditor.tsx](#src-components-payments-customerpaymentpolicyeditor-tsx)

### ORG-032 — `/classes/programs/:serviceId`

Entry: [src/pages/services/ServiceDetailPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServiceDetailPage.tsx) (ServiceDetailPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/services/ServiceDetailPage.tsx](#src-pages-services-servicedetailpage-tsx), [src/components/services/PhotoGalleryEditor.tsx](#src-components-services-photogalleryeditor-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/layout/DashboardLayout.tsx](#src-components-layout-dashboardlayout-tsx), [src/components/skeletons/PagePreviews.tsx](#src-components-skeletons-pagepreviews-tsx), [src/components/skeletons/PageSkeletons.tsx](#src-components-skeletons-pageskeletons-tsx), [src/components/layout/OrganizationOnboardingShell.tsx](#src-components-layout-organizationonboardingshell-tsx), [src/components/layout/LanguageMenu.tsx](#src-components-layout-languagemenu-tsx), [src/components/ui/Toast.tsx](#src-components-ui-toast-tsx), [src/components/layout/Sidebar.tsx](#src-components-layout-sidebar-tsx), [src/components/legal/Legal.tsx](#src-components-legal-legal-tsx), [src/components/layout/TopBar.tsx](#src-components-layout-topbar-tsx), [src/components/layout/NotificationsDropdown.tsx](#src-components-layout-notificationsdropdown-tsx), [src/components/services/ServiceLifecycleDialog.tsx](#src-components-services-servicelifecycledialog-tsx), [src/components/ui/Dialog.tsx](#src-components-ui-dialog-tsx), [src/components/services/ServiceAddonsTab.tsx](#src-components-services-serviceaddonstab-tsx), [src/components/services/StripeTaxCodeSelect.tsx](#src-components-services-stripetaxcodeselect-tsx), [src/components/ui/NumberInput.tsx](#src-components-ui-numberinput-tsx), [src/components/ui/PriceInput.tsx](#src-components-ui-priceinput-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/components/org-settings/TranslationsTab.tsx](#src-components-org-settings-translationstab-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/components/payments/CustomerPaymentPolicyEditor.tsx](#src-components-payments-customerpaymentpolicyeditor-tsx)

### ORG-033 — `/transactions`

Entry: [src/pages/payments/TransactionsPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/payments/TransactionsPage.tsx) (TransactionsPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/payments/TransactionsPage.tsx](#src-pages-payments-transactionspage-tsx), [src/pages/payments/EnrollmentBookings.tsx](#src-pages-payments-enrollmentbookings-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/components/layout/DashboardLayout.tsx](#src-components-layout-dashboardlayout-tsx), [src/components/skeletons/PagePreviews.tsx](#src-components-skeletons-pagepreviews-tsx), [src/components/skeletons/PageSkeletons.tsx](#src-components-skeletons-pageskeletons-tsx), [src/components/layout/OrganizationOnboardingShell.tsx](#src-components-layout-organizationonboardingshell-tsx), [src/components/layout/LanguageMenu.tsx](#src-components-layout-languagemenu-tsx), [src/components/ui/Toast.tsx](#src-components-ui-toast-tsx), [src/components/layout/Sidebar.tsx](#src-components-layout-sidebar-tsx), [src/components/legal/Legal.tsx](#src-components-legal-legal-tsx), [src/components/layout/TopBar.tsx](#src-components-layout-topbar-tsx), [src/components/layout/NotificationsDropdown.tsx](#src-components-layout-notificationsdropdown-tsx), [src/components/ui/DatePicker.tsx](#src-components-ui-datepicker-tsx), [src/components/payments/StripeReconciliationPanel.tsx](#src-components-payments-stripereconciliationpanel-tsx), [src/components/ui/Dialog.tsx](#src-components-ui-dialog-tsx)

### ORG-034 — `/orgs/create`

Entry: [src/pages/orgs/CreateOrgPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/orgs/CreateOrgPage.tsx) (CreateOrgPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/orgs/CreateOrgPage.tsx](#src-pages-orgs-createorgpage-tsx), [src/components/legal/Legal.tsx](#src-components-legal-legal-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/layout/LanguageMenu.tsx](#src-components-layout-languagemenu-tsx), [src/components/ui/Toast.tsx](#src-components-ui-toast-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/components/layout/DashboardLayout.tsx](#src-components-layout-dashboardlayout-tsx), [src/components/skeletons/PagePreviews.tsx](#src-components-skeletons-pagepreviews-tsx), [src/components/skeletons/PageSkeletons.tsx](#src-components-skeletons-pageskeletons-tsx), [src/components/layout/OrganizationOnboardingShell.tsx](#src-components-layout-organizationonboardingshell-tsx), [src/components/layout/Sidebar.tsx](#src-components-layout-sidebar-tsx), [src/components/layout/TopBar.tsx](#src-components-layout-topbar-tsx), [src/components/layout/NotificationsDropdown.tsx](#src-components-layout-notificationsdropdown-tsx)

### ORG-035 — `/orgs/:org_id/settings`

Entry: [src/pages/orgs/OrgSettingsPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/orgs/OrgSettingsPage.tsx) (OrgSettingsPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/orgs/OrgSettingsPage.tsx](#src-pages-orgs-orgsettingspage-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/layout/DashboardLayout.tsx](#src-components-layout-dashboardlayout-tsx), [src/components/skeletons/PagePreviews.tsx](#src-components-skeletons-pagepreviews-tsx), [src/components/skeletons/PageSkeletons.tsx](#src-components-skeletons-pageskeletons-tsx), [src/components/layout/OrganizationOnboardingShell.tsx](#src-components-layout-organizationonboardingshell-tsx), [src/components/layout/LanguageMenu.tsx](#src-components-layout-languagemenu-tsx), [src/components/ui/Toast.tsx](#src-components-ui-toast-tsx), [src/components/layout/Sidebar.tsx](#src-components-layout-sidebar-tsx), [src/components/legal/Legal.tsx](#src-components-legal-legal-tsx), [src/components/layout/TopBar.tsx](#src-components-layout-topbar-tsx), [src/components/layout/NotificationsDropdown.tsx](#src-components-layout-notificationsdropdown-tsx), [src/components/org-settings/GeneralTab.tsx](#src-components-org-settings-generaltab-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/components/org-settings/ContactTab.tsx](#src-components-org-settings-contacttab-tsx), [src/components/org-settings/SocialTab.tsx](#src-components-org-settings-socialtab-tsx), [src/components/org-settings/PoliciesTab.tsx](#src-components-org-settings-policiestab-tsx), [src/components/ui/Dialog.tsx](#src-components-ui-dialog-tsx), [src/components/ui/NumberInput.tsx](#src-components-ui-numberinput-tsx), [src/components/ui/CancellationTiersEditor.tsx](#src-components-ui-cancellationtierseditor-tsx), [src/components/org-settings/CustomerBookingPolicyCard.tsx](#src-components-org-settings-customerbookingpolicycard-tsx), [src/components/payments/CustomerPaymentPolicyEditor.tsx](#src-components-payments-customerpaymentpolicyeditor-tsx), [src/components/org-settings/PaymentsTab.tsx](#src-components-org-settings-paymentstab-tsx), [src/components/org-settings/StripeTaxSetup.tsx](#src-components-org-settings-stripetaxsetup-tsx), [src/components/org-settings/TranslationsTab.tsx](#src-components-org-settings-translationstab-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx)

### ORG-036 — `/settings`

Entry: [src/pages/settings/SettingsPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/settings/SettingsPage.tsx) (SettingsPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/settings/SettingsPage.tsx](#src-pages-settings-settingspage-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/layout/DashboardLayout.tsx](#src-components-layout-dashboardlayout-tsx), [src/components/skeletons/PagePreviews.tsx](#src-components-skeletons-pagepreviews-tsx), [src/components/skeletons/PageSkeletons.tsx](#src-components-skeletons-pageskeletons-tsx), [src/components/layout/OrganizationOnboardingShell.tsx](#src-components-layout-organizationonboardingshell-tsx), [src/components/layout/LanguageMenu.tsx](#src-components-layout-languagemenu-tsx), [src/components/ui/Toast.tsx](#src-components-ui-toast-tsx), [src/components/layout/Sidebar.tsx](#src-components-layout-sidebar-tsx), [src/components/legal/Legal.tsx](#src-components-legal-legal-tsx), [src/components/layout/TopBar.tsx](#src-components-layout-topbar-tsx), [src/components/layout/NotificationsDropdown.tsx](#src-components-layout-notificationsdropdown-tsx), [src/components/settings/ProfileTab.tsx](#src-components-settings-profiletab-tsx), [src/components/settings/EmailChangeSection.tsx](#src-components-settings-emailchangesection-tsx), [src/components/ui/OtpInput.tsx](#src-components-ui-otpinput-tsx), [src/components/ui/Dialog.tsx](#src-components-ui-dialog-tsx), [src/components/settings/PhonesTab.tsx](#src-components-settings-phonestab-tsx), [src/components/settings/SecurityTab.tsx](#src-components-settings-securitytab-tsx), [src/components/settings/TrustedDevices.tsx](#src-components-settings-trusteddevices-tsx)

### ORG-037 — `/notifications`

Entry: [src/pages/notifications/NotificationsPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/notifications/NotificationsPage.tsx) (NotificationsPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/notifications/NotificationsPage.tsx](#src-pages-notifications-notificationspage-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/layout/DashboardLayout.tsx](#src-components-layout-dashboardlayout-tsx), [src/components/skeletons/PagePreviews.tsx](#src-components-skeletons-pagepreviews-tsx), [src/components/skeletons/PageSkeletons.tsx](#src-components-skeletons-pageskeletons-tsx), [src/components/layout/OrganizationOnboardingShell.tsx](#src-components-layout-organizationonboardingshell-tsx), [src/components/layout/LanguageMenu.tsx](#src-components-layout-languagemenu-tsx), [src/components/ui/Toast.tsx](#src-components-ui-toast-tsx), [src/components/layout/Sidebar.tsx](#src-components-layout-sidebar-tsx), [src/components/legal/Legal.tsx](#src-components-legal-legal-tsx), [src/components/layout/TopBar.tsx](#src-components-layout-topbar-tsx), [src/components/layout/NotificationsDropdown.tsx](#src-components-layout-notificationsdropdown-tsx)

### ORG-038 — `/docs`

Entry: [src/pages/docs/DocsPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/docs/DocsPage.tsx) (DocsPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/docs/DocsPage.tsx](#src-pages-docs-docspage-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/layout/DashboardLayout.tsx](#src-components-layout-dashboardlayout-tsx), [src/components/skeletons/PagePreviews.tsx](#src-components-skeletons-pagepreviews-tsx), [src/components/skeletons/PageSkeletons.tsx](#src-components-skeletons-pageskeletons-tsx), [src/components/layout/OrganizationOnboardingShell.tsx](#src-components-layout-organizationonboardingshell-tsx), [src/components/layout/LanguageMenu.tsx](#src-components-layout-languagemenu-tsx), [src/components/ui/Toast.tsx](#src-components-ui-toast-tsx), [src/components/layout/Sidebar.tsx](#src-components-layout-sidebar-tsx), [src/components/legal/Legal.tsx](#src-components-legal-legal-tsx), [src/components/layout/TopBar.tsx](#src-components-layout-topbar-tsx), [src/components/layout/NotificationsDropdown.tsx](#src-components-layout-notificationsdropdown-tsx)

### ORG-039 — `/branches`

Entry: [src/pages/branches/BranchesPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/branches/BranchesPage.tsx) (BranchesPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/branches/BranchesPage.tsx](#src-pages-branches-branchespage-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/layout/DashboardLayout.tsx](#src-components-layout-dashboardlayout-tsx), [src/components/skeletons/PagePreviews.tsx](#src-components-skeletons-pagepreviews-tsx), [src/components/skeletons/PageSkeletons.tsx](#src-components-skeletons-pageskeletons-tsx), [src/components/layout/OrganizationOnboardingShell.tsx](#src-components-layout-organizationonboardingshell-tsx), [src/components/layout/LanguageMenu.tsx](#src-components-layout-languagemenu-tsx), [src/components/ui/Toast.tsx](#src-components-ui-toast-tsx), [src/components/layout/Sidebar.tsx](#src-components-layout-sidebar-tsx), [src/components/legal/Legal.tsx](#src-components-legal-legal-tsx), [src/components/layout/TopBar.tsx](#src-components-layout-topbar-tsx), [src/components/layout/NotificationsDropdown.tsx](#src-components-layout-notificationsdropdown-tsx), [src/components/branches/BranchCard.tsx](#src-components-branches-branchcard-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/utils/useDebouncedValue.tsx](#src-utils-usedebouncedvalue-tsx)

### ORG-040 — `/branches/new`

Entry: [src/pages/branches/BranchFormPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/branches/BranchFormPage.tsx) (BranchFormPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/branches/BranchFormPage.tsx](#src-pages-branches-branchformpage-tsx), [src/components/services/PhotoGalleryEditor.tsx](#src-components-services-photogalleryeditor-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/layout/DashboardLayout.tsx](#src-components-layout-dashboardlayout-tsx), [src/components/skeletons/PagePreviews.tsx](#src-components-skeletons-pagepreviews-tsx), [src/components/skeletons/PageSkeletons.tsx](#src-components-skeletons-pageskeletons-tsx), [src/components/layout/OrganizationOnboardingShell.tsx](#src-components-layout-organizationonboardingshell-tsx), [src/components/layout/LanguageMenu.tsx](#src-components-layout-languagemenu-tsx), [src/components/ui/Toast.tsx](#src-components-ui-toast-tsx), [src/components/layout/Sidebar.tsx](#src-components-layout-sidebar-tsx), [src/components/legal/Legal.tsx](#src-components-legal-legal-tsx), [src/components/layout/TopBar.tsx](#src-components-layout-topbar-tsx), [src/components/layout/NotificationsDropdown.tsx](#src-components-layout-notificationsdropdown-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/components/ui/AddressAutocomplete.tsx](#src-components-ui-addressautocomplete-tsx), [src/utils/useDebouncedValue.tsx](#src-utils-usedebouncedvalue-tsx), [src/components/ui/CancellationTiersEditor.tsx](#src-components-ui-cancellationtierseditor-tsx), [src/components/payments/CustomerPaymentPolicyEditor.tsx](#src-components-payments-customerpaymentpolicyeditor-tsx), [src/components/ui/NumberInput.tsx](#src-components-ui-numberinput-tsx), [src/components/branches/BranchHoursTab.tsx](#src-components-branches-branchhourstab-tsx), [src/components/schedule/WeekEditor.tsx](#src-components-schedule-weekeditor-tsx), [src/components/ui/TimePicker.tsx](#src-components-ui-timepicker-tsx), [src/components/branches/BranchExceptionsSection.tsx](#src-components-branches-branchexceptionssection-tsx), [src/components/ui/DatePicker.tsx](#src-components-ui-datepicker-tsx), [src/components/branches/BranchWorkersTab.tsx](#src-components-branches-branchworkerstab-tsx), [src/components/branches/AddWorkerToBranchDialog.tsx](#src-components-branches-addworkertobranchdialog-tsx), [src/components/schedule/ExceptionsSection.tsx](#src-components-schedule-exceptionssection-tsx), [src/components/branches/BranchServicesTab.tsx](#src-components-branches-branchservicestab-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/components/ui/PriceInput.tsx](#src-components-ui-priceinput-tsx), [src/components/ui/Dialog.tsx](#src-components-ui-dialog-tsx), [src/components/services/ServiceLifecycleDialog.tsx](#src-components-services-servicelifecycledialog-tsx), [src/components/reviews/ReviewsPanel.tsx](#src-components-reviews-reviewspanel-tsx), [src/components/org-settings/TranslationsTab.tsx](#src-components-org-settings-translationstab-tsx)

### ORG-041 — `/branches/:branchId/edit`

Entry: [src/pages/branches/BranchFormPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/branches/BranchFormPage.tsx) (BranchFormPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/branches/BranchFormPage.tsx](#src-pages-branches-branchformpage-tsx), [src/components/services/PhotoGalleryEditor.tsx](#src-components-services-photogalleryeditor-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/layout/DashboardLayout.tsx](#src-components-layout-dashboardlayout-tsx), [src/components/skeletons/PagePreviews.tsx](#src-components-skeletons-pagepreviews-tsx), [src/components/skeletons/PageSkeletons.tsx](#src-components-skeletons-pageskeletons-tsx), [src/components/layout/OrganizationOnboardingShell.tsx](#src-components-layout-organizationonboardingshell-tsx), [src/components/layout/LanguageMenu.tsx](#src-components-layout-languagemenu-tsx), [src/components/ui/Toast.tsx](#src-components-ui-toast-tsx), [src/components/layout/Sidebar.tsx](#src-components-layout-sidebar-tsx), [src/components/legal/Legal.tsx](#src-components-legal-legal-tsx), [src/components/layout/TopBar.tsx](#src-components-layout-topbar-tsx), [src/components/layout/NotificationsDropdown.tsx](#src-components-layout-notificationsdropdown-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/components/ui/AddressAutocomplete.tsx](#src-components-ui-addressautocomplete-tsx), [src/utils/useDebouncedValue.tsx](#src-utils-usedebouncedvalue-tsx), [src/components/ui/CancellationTiersEditor.tsx](#src-components-ui-cancellationtierseditor-tsx), [src/components/payments/CustomerPaymentPolicyEditor.tsx](#src-components-payments-customerpaymentpolicyeditor-tsx), [src/components/ui/NumberInput.tsx](#src-components-ui-numberinput-tsx), [src/components/branches/BranchHoursTab.tsx](#src-components-branches-branchhourstab-tsx), [src/components/schedule/WeekEditor.tsx](#src-components-schedule-weekeditor-tsx), [src/components/ui/TimePicker.tsx](#src-components-ui-timepicker-tsx), [src/components/branches/BranchExceptionsSection.tsx](#src-components-branches-branchexceptionssection-tsx), [src/components/ui/DatePicker.tsx](#src-components-ui-datepicker-tsx), [src/components/branches/BranchWorkersTab.tsx](#src-components-branches-branchworkerstab-tsx), [src/components/branches/AddWorkerToBranchDialog.tsx](#src-components-branches-addworkertobranchdialog-tsx), [src/components/schedule/ExceptionsSection.tsx](#src-components-schedule-exceptionssection-tsx), [src/components/branches/BranchServicesTab.tsx](#src-components-branches-branchservicestab-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/components/ui/PriceInput.tsx](#src-components-ui-priceinput-tsx), [src/components/ui/Dialog.tsx](#src-components-ui-dialog-tsx), [src/components/services/ServiceLifecycleDialog.tsx](#src-components-services-servicelifecycledialog-tsx), [src/components/reviews/ReviewsPanel.tsx](#src-components-reviews-reviewspanel-tsx), [src/components/org-settings/TranslationsTab.tsx](#src-components-org-settings-translationstab-tsx)

### ORG-042 — `/services`

Entry: [src/pages/services/ServicesPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServicesPage.tsx) (ServicesPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/services/ServicesPage.tsx](#src-pages-services-servicespage-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/layout/DashboardLayout.tsx](#src-components-layout-dashboardlayout-tsx), [src/components/skeletons/PagePreviews.tsx](#src-components-skeletons-pagepreviews-tsx), [src/components/skeletons/PageSkeletons.tsx](#src-components-skeletons-pageskeletons-tsx), [src/components/layout/OrganizationOnboardingShell.tsx](#src-components-layout-organizationonboardingshell-tsx), [src/components/layout/LanguageMenu.tsx](#src-components-layout-languagemenu-tsx), [src/components/ui/Toast.tsx](#src-components-ui-toast-tsx), [src/components/layout/Sidebar.tsx](#src-components-layout-sidebar-tsx), [src/components/legal/Legal.tsx](#src-components-legal-legal-tsx), [src/components/layout/TopBar.tsx](#src-components-layout-topbar-tsx), [src/components/layout/NotificationsDropdown.tsx](#src-components-layout-notificationsdropdown-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/components/services/ServiceLifecycleDialog.tsx](#src-components-services-servicelifecycledialog-tsx), [src/components/ui/Dialog.tsx](#src-components-ui-dialog-tsx), [src/utils/useDebouncedValue.tsx](#src-utils-usedebouncedvalue-tsx)

### ORG-043 — `/categories`

Entry: [src/pages/services/ServiceCategoriesPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServiceCategoriesPage.tsx) (ServiceCategoriesPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/services/ServiceCategoriesPage.tsx](#src-pages-services-servicecategoriespage-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/layout/DashboardLayout.tsx](#src-components-layout-dashboardlayout-tsx), [src/components/skeletons/PagePreviews.tsx](#src-components-skeletons-pagepreviews-tsx), [src/components/skeletons/PageSkeletons.tsx](#src-components-skeletons-pageskeletons-tsx), [src/components/layout/OrganizationOnboardingShell.tsx](#src-components-layout-organizationonboardingshell-tsx), [src/components/layout/LanguageMenu.tsx](#src-components-layout-languagemenu-tsx), [src/components/ui/Toast.tsx](#src-components-ui-toast-tsx), [src/components/layout/Sidebar.tsx](#src-components-layout-sidebar-tsx), [src/components/legal/Legal.tsx](#src-components-legal-legal-tsx), [src/components/layout/TopBar.tsx](#src-components-layout-topbar-tsx), [src/components/layout/NotificationsDropdown.tsx](#src-components-layout-notificationsdropdown-tsx), [src/components/ui/Dialog.tsx](#src-components-ui-dialog-tsx), [src/components/org-settings/TranslationsTab.tsx](#src-components-org-settings-translationstab-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx)

### ORG-044 — `/services/categories`

Entry: [src/routes/AppRoutes.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/routes/AppRoutes.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/routes/AppRoutes.tsx](#src-routes-approutes-tsx), [src/pages/auth/ForgotPasswordPage.tsx](#src-pages-auth-forgotpasswordpage-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/ui/OtpInput.tsx](#src-components-ui-otpinput-tsx), [src/components/layout/LanguageMenu.tsx](#src-components-layout-languagemenu-tsx), [src/components/skeletons/PagePreviews.tsx](#src-components-skeletons-pagepreviews-tsx), [src/components/skeletons/PageSkeletons.tsx](#src-components-skeletons-pageskeletons-tsx), [src/components/layout/DashboardLayout.tsx](#src-components-layout-dashboardlayout-tsx), [src/components/layout/OrganizationOnboardingShell.tsx](#src-components-layout-organizationonboardingshell-tsx), [src/components/ui/Toast.tsx](#src-components-ui-toast-tsx), [src/components/layout/Sidebar.tsx](#src-components-layout-sidebar-tsx), [src/components/legal/Legal.tsx](#src-components-legal-legal-tsx), [src/components/layout/TopBar.tsx](#src-components-layout-topbar-tsx), [src/components/layout/NotificationsDropdown.tsx](#src-components-layout-notificationsdropdown-tsx), [src/pages/auth/LoginPage.tsx](#src-pages-auth-loginpage-tsx), [src/pages/auth/RegisterPage.tsx](#src-pages-auth-registerpage-tsx), [src/pages/auth/VerifyOtpPage.tsx](#src-pages-auth-verifyotppage-tsx), [src/routes/guards.tsx](#src-routes-guards-tsx), [src/pages/payments/WorkerEarningsPage.tsx](#src-pages-payments-workerearningspage-tsx), [src/components/ui/DatePicker.tsx](#src-components-ui-datepicker-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/pages/intake/IntakeFormsPage.tsx](#src-pages-intake-intakeformspage-tsx), [src/components/ui/Dialog.tsx](#src-components-ui-dialog-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/pages/bookings/ActionInboxPage.tsx](#src-pages-bookings-actioninboxpage-tsx), [src/pages/bookings/RetentionPage.tsx](#src-pages-bookings-retentionpage-tsx), [src/pages/bookings/BookingRecoveryPage.tsx](#src-pages-bookings-bookingrecoverypage-tsx), [src/pages/bookings/RecoveryReportPage.tsx](#src-pages-bookings-recoveryreportpage-tsx), [src/pages/DashboardPage.tsx](#src-pages-dashboardpage-tsx), [src/components/dashboard/DashboardAnalyticsCharts.tsx](#src-components-dashboard-dashboardanalyticscharts-tsx), [src/pages/bookings/BookingsPage.tsx](#src-pages-bookings-bookingspage-tsx), [src/components/bookings/RestoreNoShow.tsx](#src-components-bookings-restorenoshow-tsx), [src/components/bookings/AvailabilityPicker.tsx](#src-components-bookings-availabilitypicker-tsx), [src/components/ui/TimePicker.tsx](#src-components-ui-timepicker-tsx), [src/components/bookings/BookingPaymentsLedger.tsx](#src-components-bookings-bookingpaymentsledger-tsx), [src/components/bookings/TerminalPaymentStatus.tsx](#src-components-bookings-terminalpaymentstatus-tsx), [src/components/bookings/AddBookingAddonsDialog.tsx](#src-components-bookings-addbookingaddonsdialog-tsx), [src/components/bookings/CreateBookingDialog.tsx](#src-components-bookings-createbookingdialog-tsx), [src/components/customers/CustomerPicker.tsx](#src-components-customers-customerpicker-tsx), [src/utils/useDebouncedValue.tsx](#src-utils-usedebouncedvalue-tsx), [src/components/bookings/PaymentRequestsPanel.tsx](#src-components-bookings-paymentrequestspanel-tsx), [src/pages/bookings/BookingDetailPage.tsx](#src-pages-bookings-bookingdetailpage-tsx), [src/pages/intake/BookingIntakePanel.tsx](#src-pages-intake-bookingintakepanel-tsx), [src/pages/payments/TransactionsPage.tsx](#src-pages-payments-transactionspage-tsx), [src/pages/payments/EnrollmentBookings.tsx](#src-pages-payments-enrollmentbookings-tsx), [src/components/payments/StripeReconciliationPanel.tsx](#src-components-payments-stripereconciliationpanel-tsx), [src/pages/orgs/CreateOrgPage.tsx](#src-pages-orgs-createorgpage-tsx), [src/pages/orgs/OrgSettingsPage.tsx](#src-pages-orgs-orgsettingspage-tsx), [src/components/org-settings/GeneralTab.tsx](#src-components-org-settings-generaltab-tsx), [src/components/org-settings/ContactTab.tsx](#src-components-org-settings-contacttab-tsx), [src/components/org-settings/SocialTab.tsx](#src-components-org-settings-socialtab-tsx), [src/components/org-settings/PoliciesTab.tsx](#src-components-org-settings-policiestab-tsx), [src/components/ui/NumberInput.tsx](#src-components-ui-numberinput-tsx), [src/components/ui/CancellationTiersEditor.tsx](#src-components-ui-cancellationtierseditor-tsx), [src/components/org-settings/CustomerBookingPolicyCard.tsx](#src-components-org-settings-customerbookingpolicycard-tsx), [src/components/payments/CustomerPaymentPolicyEditor.tsx](#src-components-payments-customerpaymentpolicyeditor-tsx), [src/components/org-settings/PaymentsTab.tsx](#src-components-org-settings-paymentstab-tsx), [src/components/org-settings/StripeTaxSetup.tsx](#src-components-org-settings-stripetaxsetup-tsx), [src/components/org-settings/TranslationsTab.tsx](#src-components-org-settings-translationstab-tsx), [src/pages/profile/SetupProfilePage.tsx](#src-pages-profile-setupprofilepage-tsx), [src/pages/settings/SettingsPage.tsx](#src-pages-settings-settingspage-tsx), [src/components/settings/ProfileTab.tsx](#src-components-settings-profiletab-tsx), [src/components/settings/EmailChangeSection.tsx](#src-components-settings-emailchangesection-tsx), [src/components/settings/PhonesTab.tsx](#src-components-settings-phonestab-tsx), [src/components/settings/SecurityTab.tsx](#src-components-settings-securitytab-tsx), [src/components/settings/TrustedDevices.tsx](#src-components-settings-trusteddevices-tsx), [src/pages/branches/BranchesPage.tsx](#src-pages-branches-branchespage-tsx), [src/components/branches/BranchCard.tsx](#src-components-branches-branchcard-tsx), [src/pages/branches/BranchFormPage.tsx](#src-pages-branches-branchformpage-tsx), [src/components/services/PhotoGalleryEditor.tsx](#src-components-services-photogalleryeditor-tsx), [src/components/ui/AddressAutocomplete.tsx](#src-components-ui-addressautocomplete-tsx), [src/components/branches/BranchHoursTab.tsx](#src-components-branches-branchhourstab-tsx), [src/components/schedule/WeekEditor.tsx](#src-components-schedule-weekeditor-tsx), [src/components/branches/BranchExceptionsSection.tsx](#src-components-branches-branchexceptionssection-tsx), [src/components/branches/BranchWorkersTab.tsx](#src-components-branches-branchworkerstab-tsx), [src/components/branches/AddWorkerToBranchDialog.tsx](#src-components-branches-addworkertobranchdialog-tsx), [src/components/schedule/ExceptionsSection.tsx](#src-components-schedule-exceptionssection-tsx), [src/components/branches/BranchServicesTab.tsx](#src-components-branches-branchservicestab-tsx), [src/components/ui/PriceInput.tsx](#src-components-ui-priceinput-tsx), [src/components/services/ServiceLifecycleDialog.tsx](#src-components-services-servicelifecycledialog-tsx), [src/components/reviews/ReviewsPanel.tsx](#src-components-reviews-reviewspanel-tsx), [src/pages/services/ServicesPage.tsx](#src-pages-services-servicespage-tsx), [src/pages/services/ServiceCategoriesPage.tsx](#src-pages-services-servicecategoriespage-tsx), [src/pages/services/ServiceCreatePage.tsx](#src-pages-services-servicecreatepage-tsx), [src/components/services/StripeTaxCodeSelect.tsx](#src-components-services-stripetaxcodeselect-tsx), [src/pages/services/ServiceDetailPage.tsx](#src-pages-services-servicedetailpage-tsx), [src/components/services/ServiceAddonsTab.tsx](#src-components-services-serviceaddonstab-tsx), [src/pages/bookings/DayClosuresPage.tsx](#src-pages-bookings-dayclosurespage-tsx), [src/pages/classes/ClassSessionsPage.tsx](#src-pages-classes-classsessionspage-tsx), [src/pages/classes/EnrollmentMaintenance.tsx](#src-pages-classes-enrollmentmaintenance-tsx), [src/pages/customers/CustomersPage.tsx](#src-pages-customers-customerspage-tsx), [src/components/customers/CustomerPanel.tsx](#src-components-customers-customerpanel-tsx), [src/pages/customers/CustomerDetailPage.tsx](#src-pages-customers-customerdetailpage-tsx), [src/pages/team/TeamPage.tsx](#src-pages-team-teampage-tsx), [src/components/team/TeamCard.tsx](#src-components-team-teamcard-tsx), [src/pages/team/TeamInvitePage.tsx](#src-pages-team-teaminvitepage-tsx), [src/components/team/BranchPicker.tsx](#src-components-team-branchpicker-tsx), [src/pages/team/MemberEditPage.tsx](#src-pages-team-membereditpage-tsx), [src/components/team/MemberAccessAudit.tsx](#src-components-team-memberaccessaudit-tsx), [src/components/team/MemberPermissionOverrides.tsx](#src-components-team-memberpermissionoverrides-tsx), [src/pages/team/RolesPermissionsPage.tsx](#src-pages-team-rolespermissionspage-tsx), [src/components/team/RoleAuditHistory.tsx](#src-components-team-roleaudithistory-tsx), [src/pages/team/WorkerEditPage.tsx](#src-pages-team-workereditpage-tsx), [src/components/schedule/ScheduleTab.tsx](#src-components-schedule-scheduletab-tsx), [src/components/team/WorkerPermissions.tsx](#src-components-team-workerpermissions-tsx), [src/pages/notifications/NotificationsPage.tsx](#src-pages-notifications-notificationspage-tsx), [src/pages/docs/DocsPage.tsx](#src-pages-docs-docspage-tsx), [src/pages/invite/InvitePage.tsx](#src-pages-invite-invitepage-tsx), [src/pages/invite/CustomerInvitePage.tsx](#src-pages-invite-customerinvitepage-tsx), [src/pages/worker/MyDayPage.tsx](#src-pages-worker-mydaypage-tsx), [src/components/worker/WorkerAppointmentStatusActions.tsx](#src-components-worker-workerappointmentstatusactions-tsx), [src/components/worker/WorkerPaymentActions.tsx](#src-components-worker-workerpaymentactions-tsx), [src/pages/worker/WorkerBookingPage.tsx](#src-pages-worker-workerbookingpage-tsx), [src/pages/worker/WorkerCalendarPage.tsx](#src-pages-worker-workercalendarpage-tsx)

### ORG-045 — `/services/new`

Entry: [src/pages/services/ServiceCreatePage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServiceCreatePage.tsx) (ServiceCreatePage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/services/ServiceCreatePage.tsx](#src-pages-services-servicecreatepage-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/layout/DashboardLayout.tsx](#src-components-layout-dashboardlayout-tsx), [src/components/skeletons/PagePreviews.tsx](#src-components-skeletons-pagepreviews-tsx), [src/components/skeletons/PageSkeletons.tsx](#src-components-skeletons-pageskeletons-tsx), [src/components/layout/OrganizationOnboardingShell.tsx](#src-components-layout-organizationonboardingshell-tsx), [src/components/layout/LanguageMenu.tsx](#src-components-layout-languagemenu-tsx), [src/components/ui/Toast.tsx](#src-components-ui-toast-tsx), [src/components/layout/Sidebar.tsx](#src-components-layout-sidebar-tsx), [src/components/legal/Legal.tsx](#src-components-legal-legal-tsx), [src/components/layout/TopBar.tsx](#src-components-layout-topbar-tsx), [src/components/layout/NotificationsDropdown.tsx](#src-components-layout-notificationsdropdown-tsx), [src/components/services/StripeTaxCodeSelect.tsx](#src-components-services-stripetaxcodeselect-tsx), [src/components/ui/NumberInput.tsx](#src-components-ui-numberinput-tsx), [src/components/ui/PriceInput.tsx](#src-components-ui-priceinput-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/components/payments/CustomerPaymentPolicyEditor.tsx](#src-components-payments-customerpaymentpolicyeditor-tsx)

### ORG-046 — `/services/:serviceId`

Entry: [src/pages/services/ServiceDetailPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServiceDetailPage.tsx) (ServiceDetailPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/services/ServiceDetailPage.tsx](#src-pages-services-servicedetailpage-tsx), [src/components/services/PhotoGalleryEditor.tsx](#src-components-services-photogalleryeditor-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/layout/DashboardLayout.tsx](#src-components-layout-dashboardlayout-tsx), [src/components/skeletons/PagePreviews.tsx](#src-components-skeletons-pagepreviews-tsx), [src/components/skeletons/PageSkeletons.tsx](#src-components-skeletons-pageskeletons-tsx), [src/components/layout/OrganizationOnboardingShell.tsx](#src-components-layout-organizationonboardingshell-tsx), [src/components/layout/LanguageMenu.tsx](#src-components-layout-languagemenu-tsx), [src/components/ui/Toast.tsx](#src-components-ui-toast-tsx), [src/components/layout/Sidebar.tsx](#src-components-layout-sidebar-tsx), [src/components/legal/Legal.tsx](#src-components-legal-legal-tsx), [src/components/layout/TopBar.tsx](#src-components-layout-topbar-tsx), [src/components/layout/NotificationsDropdown.tsx](#src-components-layout-notificationsdropdown-tsx), [src/components/services/ServiceLifecycleDialog.tsx](#src-components-services-servicelifecycledialog-tsx), [src/components/ui/Dialog.tsx](#src-components-ui-dialog-tsx), [src/components/services/ServiceAddonsTab.tsx](#src-components-services-serviceaddonstab-tsx), [src/components/services/StripeTaxCodeSelect.tsx](#src-components-services-stripetaxcodeselect-tsx), [src/components/ui/NumberInput.tsx](#src-components-ui-numberinput-tsx), [src/components/ui/PriceInput.tsx](#src-components-ui-priceinput-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/components/org-settings/TranslationsTab.tsx](#src-components-org-settings-translationstab-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/components/payments/CustomerPaymentPolicyEditor.tsx](#src-components-payments-customerpaymentpolicyeditor-tsx)

### ORG-047 — `/customers`

Entry: [src/pages/customers/CustomersPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/customers/CustomersPage.tsx) (CustomersPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/customers/CustomersPage.tsx](#src-pages-customers-customerspage-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/layout/DashboardLayout.tsx](#src-components-layout-dashboardlayout-tsx), [src/components/skeletons/PagePreviews.tsx](#src-components-skeletons-pagepreviews-tsx), [src/components/skeletons/PageSkeletons.tsx](#src-components-skeletons-pageskeletons-tsx), [src/components/layout/OrganizationOnboardingShell.tsx](#src-components-layout-organizationonboardingshell-tsx), [src/components/layout/LanguageMenu.tsx](#src-components-layout-languagemenu-tsx), [src/components/ui/Toast.tsx](#src-components-ui-toast-tsx), [src/components/layout/Sidebar.tsx](#src-components-layout-sidebar-tsx), [src/components/legal/Legal.tsx](#src-components-legal-legal-tsx), [src/components/layout/TopBar.tsx](#src-components-layout-topbar-tsx), [src/components/layout/NotificationsDropdown.tsx](#src-components-layout-notificationsdropdown-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/components/customers/CustomerPanel.tsx](#src-components-customers-customerpanel-tsx), [src/utils/useDebouncedValue.tsx](#src-utils-usedebouncedvalue-tsx)

### ORG-048 — `/customers/:customerId`

Entry: [src/pages/customers/CustomerDetailPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/customers/CustomerDetailPage.tsx) (CustomerDetailPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/customers/CustomerDetailPage.tsx](#src-pages-customers-customerdetailpage-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/components/bookings/CreateBookingDialog.tsx](#src-components-bookings-createbookingdialog-tsx), [src/components/bookings/AvailabilityPicker.tsx](#src-components-bookings-availabilitypicker-tsx), [src/components/ui/DatePicker.tsx](#src-components-ui-datepicker-tsx), [src/components/ui/TimePicker.tsx](#src-components-ui-timepicker-tsx), [src/components/customers/CustomerPicker.tsx](#src-components-customers-customerpicker-tsx), [src/utils/useDebouncedValue.tsx](#src-utils-usedebouncedvalue-tsx), [src/components/ui/Dialog.tsx](#src-components-ui-dialog-tsx), [src/components/ui/Toast.tsx](#src-components-ui-toast-tsx), [src/components/layout/DashboardLayout.tsx](#src-components-layout-dashboardlayout-tsx), [src/components/skeletons/PagePreviews.tsx](#src-components-skeletons-pagepreviews-tsx), [src/components/skeletons/PageSkeletons.tsx](#src-components-skeletons-pageskeletons-tsx), [src/components/layout/OrganizationOnboardingShell.tsx](#src-components-layout-organizationonboardingshell-tsx), [src/components/layout/LanguageMenu.tsx](#src-components-layout-languagemenu-tsx), [src/components/layout/Sidebar.tsx](#src-components-layout-sidebar-tsx), [src/components/legal/Legal.tsx](#src-components-legal-legal-tsx), [src/components/layout/TopBar.tsx](#src-components-layout-topbar-tsx), [src/components/layout/NotificationsDropdown.tsx](#src-components-layout-notificationsdropdown-tsx)

### ORG-049 — `/team`

Entry: [src/pages/team/TeamPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/TeamPage.tsx) (TeamPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/team/TeamPage.tsx](#src-pages-team-teampage-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/layout/DashboardLayout.tsx](#src-components-layout-dashboardlayout-tsx), [src/components/skeletons/PagePreviews.tsx](#src-components-skeletons-pagepreviews-tsx), [src/components/skeletons/PageSkeletons.tsx](#src-components-skeletons-pageskeletons-tsx), [src/components/layout/OrganizationOnboardingShell.tsx](#src-components-layout-organizationonboardingshell-tsx), [src/components/layout/LanguageMenu.tsx](#src-components-layout-languagemenu-tsx), [src/components/ui/Toast.tsx](#src-components-ui-toast-tsx), [src/components/layout/Sidebar.tsx](#src-components-layout-sidebar-tsx), [src/components/legal/Legal.tsx](#src-components-legal-legal-tsx), [src/components/layout/TopBar.tsx](#src-components-layout-topbar-tsx), [src/components/layout/NotificationsDropdown.tsx](#src-components-layout-notificationsdropdown-tsx), [src/components/team/TeamCard.tsx](#src-components-team-teamcard-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/utils/useDebouncedValue.tsx](#src-utils-usedebouncedvalue-tsx)

### ORG-050 — `/team/invite`

Entry: [src/pages/team/TeamInvitePage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/TeamInvitePage.tsx) (TeamInvitePage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/team/TeamInvitePage.tsx](#src-pages-team-teaminvitepage-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/team/BranchPicker.tsx](#src-components-team-branchpicker-tsx), [src/components/layout/DashboardLayout.tsx](#src-components-layout-dashboardlayout-tsx), [src/components/skeletons/PagePreviews.tsx](#src-components-skeletons-pagepreviews-tsx), [src/components/skeletons/PageSkeletons.tsx](#src-components-skeletons-pageskeletons-tsx), [src/components/layout/OrganizationOnboardingShell.tsx](#src-components-layout-organizationonboardingshell-tsx), [src/components/layout/LanguageMenu.tsx](#src-components-layout-languagemenu-tsx), [src/components/ui/Toast.tsx](#src-components-ui-toast-tsx), [src/components/layout/Sidebar.tsx](#src-components-layout-sidebar-tsx), [src/components/legal/Legal.tsx](#src-components-legal-legal-tsx), [src/components/layout/TopBar.tsx](#src-components-layout-topbar-tsx), [src/components/layout/NotificationsDropdown.tsx](#src-components-layout-notificationsdropdown-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx)

### ORG-051 — `/team/roles`

Entry: [src/pages/team/RolesPermissionsPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/RolesPermissionsPage.tsx) (RolesPermissionsPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/team/RolesPermissionsPage.tsx](#src-pages-team-rolespermissionspage-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/layout/DashboardLayout.tsx](#src-components-layout-dashboardlayout-tsx), [src/components/skeletons/PagePreviews.tsx](#src-components-skeletons-pagepreviews-tsx), [src/components/skeletons/PageSkeletons.tsx](#src-components-skeletons-pageskeletons-tsx), [src/components/layout/OrganizationOnboardingShell.tsx](#src-components-layout-organizationonboardingshell-tsx), [src/components/layout/LanguageMenu.tsx](#src-components-layout-languagemenu-tsx), [src/components/ui/Toast.tsx](#src-components-ui-toast-tsx), [src/components/layout/Sidebar.tsx](#src-components-layout-sidebar-tsx), [src/components/legal/Legal.tsx](#src-components-legal-legal-tsx), [src/components/layout/TopBar.tsx](#src-components-layout-topbar-tsx), [src/components/layout/NotificationsDropdown.tsx](#src-components-layout-notificationsdropdown-tsx), [src/components/team/RoleAuditHistory.tsx](#src-components-team-roleaudithistory-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/components/ui/Dialog.tsx](#src-components-ui-dialog-tsx)

### ORG-052 — `/team/members/:memberId/edit`

Entry: [src/pages/team/MemberEditPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/MemberEditPage.tsx) (MemberEditPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/team/MemberEditPage.tsx](#src-pages-team-membereditpage-tsx), [src/components/team/BranchPicker.tsx](#src-components-team-branchpicker-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/layout/DashboardLayout.tsx](#src-components-layout-dashboardlayout-tsx), [src/components/skeletons/PagePreviews.tsx](#src-components-skeletons-pagepreviews-tsx), [src/components/skeletons/PageSkeletons.tsx](#src-components-skeletons-pageskeletons-tsx), [src/components/layout/OrganizationOnboardingShell.tsx](#src-components-layout-organizationonboardingshell-tsx), [src/components/layout/LanguageMenu.tsx](#src-components-layout-languagemenu-tsx), [src/components/ui/Toast.tsx](#src-components-ui-toast-tsx), [src/components/layout/Sidebar.tsx](#src-components-layout-sidebar-tsx), [src/components/legal/Legal.tsx](#src-components-legal-legal-tsx), [src/components/layout/TopBar.tsx](#src-components-layout-topbar-tsx), [src/components/layout/NotificationsDropdown.tsx](#src-components-layout-notificationsdropdown-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/components/ui/Dialog.tsx](#src-components-ui-dialog-tsx), [src/components/team/MemberAccessAudit.tsx](#src-components-team-memberaccessaudit-tsx), [src/components/team/MemberPermissionOverrides.tsx](#src-components-team-memberpermissionoverrides-tsx)

### ORG-053 — `/team/workers/:workerId/edit`

Entry: [src/pages/team/WorkerEditPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/WorkerEditPage.tsx) (WorkerEditPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/pages/team/WorkerEditPage.tsx](#src-pages-team-workereditpage-tsx), [src/components/team/BranchPicker.tsx](#src-components-team-branchpicker-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/layout/DashboardLayout.tsx](#src-components-layout-dashboardlayout-tsx), [src/components/skeletons/PagePreviews.tsx](#src-components-skeletons-pagepreviews-tsx), [src/components/skeletons/PageSkeletons.tsx](#src-components-skeletons-pageskeletons-tsx), [src/components/layout/OrganizationOnboardingShell.tsx](#src-components-layout-organizationonboardingshell-tsx), [src/components/layout/LanguageMenu.tsx](#src-components-layout-languagemenu-tsx), [src/components/ui/Toast.tsx](#src-components-ui-toast-tsx), [src/components/layout/Sidebar.tsx](#src-components-layout-sidebar-tsx), [src/components/legal/Legal.tsx](#src-components-legal-legal-tsx), [src/components/layout/TopBar.tsx](#src-components-layout-topbar-tsx), [src/components/layout/NotificationsDropdown.tsx](#src-components-layout-notificationsdropdown-tsx), [src/components/schedule/ScheduleTab.tsx](#src-components-schedule-scheduletab-tsx), [src/components/schedule/WeekEditor.tsx](#src-components-schedule-weekeditor-tsx), [src/components/ui/TimePicker.tsx](#src-components-ui-timepicker-tsx), [src/components/schedule/ExceptionsSection.tsx](#src-components-schedule-exceptionssection-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/components/ui/DatePicker.tsx](#src-components-ui-datepicker-tsx), [src/components/reviews/ReviewsPanel.tsx](#src-components-reviews-reviewspanel-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/components/org-settings/TranslationsTab.tsx](#src-components-org-settings-translationstab-tsx), [src/components/ui/Dialog.tsx](#src-components-ui-dialog-tsx), [src/components/team/WorkerPermissions.tsx](#src-components-team-workerpermissions-tsx)

### ORG-054 — `/workers`

Entry: [src/routes/AppRoutes.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/routes/AppRoutes.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/routes/AppRoutes.tsx](#src-routes-approutes-tsx), [src/pages/auth/ForgotPasswordPage.tsx](#src-pages-auth-forgotpasswordpage-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/ui/OtpInput.tsx](#src-components-ui-otpinput-tsx), [src/components/layout/LanguageMenu.tsx](#src-components-layout-languagemenu-tsx), [src/components/skeletons/PagePreviews.tsx](#src-components-skeletons-pagepreviews-tsx), [src/components/skeletons/PageSkeletons.tsx](#src-components-skeletons-pageskeletons-tsx), [src/components/layout/DashboardLayout.tsx](#src-components-layout-dashboardlayout-tsx), [src/components/layout/OrganizationOnboardingShell.tsx](#src-components-layout-organizationonboardingshell-tsx), [src/components/ui/Toast.tsx](#src-components-ui-toast-tsx), [src/components/layout/Sidebar.tsx](#src-components-layout-sidebar-tsx), [src/components/legal/Legal.tsx](#src-components-legal-legal-tsx), [src/components/layout/TopBar.tsx](#src-components-layout-topbar-tsx), [src/components/layout/NotificationsDropdown.tsx](#src-components-layout-notificationsdropdown-tsx), [src/pages/auth/LoginPage.tsx](#src-pages-auth-loginpage-tsx), [src/pages/auth/RegisterPage.tsx](#src-pages-auth-registerpage-tsx), [src/pages/auth/VerifyOtpPage.tsx](#src-pages-auth-verifyotppage-tsx), [src/routes/guards.tsx](#src-routes-guards-tsx), [src/pages/payments/WorkerEarningsPage.tsx](#src-pages-payments-workerearningspage-tsx), [src/components/ui/DatePicker.tsx](#src-components-ui-datepicker-tsx), [src/components/ui/Select.tsx](#src-components-ui-select-tsx), [src/pages/intake/IntakeFormsPage.tsx](#src-pages-intake-intakeformspage-tsx), [src/components/ui/Dialog.tsx](#src-components-ui-dialog-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/pages/bookings/ActionInboxPage.tsx](#src-pages-bookings-actioninboxpage-tsx), [src/pages/bookings/RetentionPage.tsx](#src-pages-bookings-retentionpage-tsx), [src/pages/bookings/BookingRecoveryPage.tsx](#src-pages-bookings-bookingrecoverypage-tsx), [src/pages/bookings/RecoveryReportPage.tsx](#src-pages-bookings-recoveryreportpage-tsx), [src/pages/DashboardPage.tsx](#src-pages-dashboardpage-tsx), [src/components/dashboard/DashboardAnalyticsCharts.tsx](#src-components-dashboard-dashboardanalyticscharts-tsx), [src/pages/bookings/BookingsPage.tsx](#src-pages-bookings-bookingspage-tsx), [src/components/bookings/RestoreNoShow.tsx](#src-components-bookings-restorenoshow-tsx), [src/components/bookings/AvailabilityPicker.tsx](#src-components-bookings-availabilitypicker-tsx), [src/components/ui/TimePicker.tsx](#src-components-ui-timepicker-tsx), [src/components/bookings/BookingPaymentsLedger.tsx](#src-components-bookings-bookingpaymentsledger-tsx), [src/components/bookings/TerminalPaymentStatus.tsx](#src-components-bookings-terminalpaymentstatus-tsx), [src/components/bookings/AddBookingAddonsDialog.tsx](#src-components-bookings-addbookingaddonsdialog-tsx), [src/components/bookings/CreateBookingDialog.tsx](#src-components-bookings-createbookingdialog-tsx), [src/components/customers/CustomerPicker.tsx](#src-components-customers-customerpicker-tsx), [src/utils/useDebouncedValue.tsx](#src-utils-usedebouncedvalue-tsx), [src/components/bookings/PaymentRequestsPanel.tsx](#src-components-bookings-paymentrequestspanel-tsx), [src/pages/bookings/BookingDetailPage.tsx](#src-pages-bookings-bookingdetailpage-tsx), [src/pages/intake/BookingIntakePanel.tsx](#src-pages-intake-bookingintakepanel-tsx), [src/pages/payments/TransactionsPage.tsx](#src-pages-payments-transactionspage-tsx), [src/pages/payments/EnrollmentBookings.tsx](#src-pages-payments-enrollmentbookings-tsx), [src/components/payments/StripeReconciliationPanel.tsx](#src-components-payments-stripereconciliationpanel-tsx), [src/pages/orgs/CreateOrgPage.tsx](#src-pages-orgs-createorgpage-tsx), [src/pages/orgs/OrgSettingsPage.tsx](#src-pages-orgs-orgsettingspage-tsx), [src/components/org-settings/GeneralTab.tsx](#src-components-org-settings-generaltab-tsx), [src/components/org-settings/ContactTab.tsx](#src-components-org-settings-contacttab-tsx), [src/components/org-settings/SocialTab.tsx](#src-components-org-settings-socialtab-tsx), [src/components/org-settings/PoliciesTab.tsx](#src-components-org-settings-policiestab-tsx), [src/components/ui/NumberInput.tsx](#src-components-ui-numberinput-tsx), [src/components/ui/CancellationTiersEditor.tsx](#src-components-ui-cancellationtierseditor-tsx), [src/components/org-settings/CustomerBookingPolicyCard.tsx](#src-components-org-settings-customerbookingpolicycard-tsx), [src/components/payments/CustomerPaymentPolicyEditor.tsx](#src-components-payments-customerpaymentpolicyeditor-tsx), [src/components/org-settings/PaymentsTab.tsx](#src-components-org-settings-paymentstab-tsx), [src/components/org-settings/StripeTaxSetup.tsx](#src-components-org-settings-stripetaxsetup-tsx), [src/components/org-settings/TranslationsTab.tsx](#src-components-org-settings-translationstab-tsx), [src/pages/profile/SetupProfilePage.tsx](#src-pages-profile-setupprofilepage-tsx), [src/pages/settings/SettingsPage.tsx](#src-pages-settings-settingspage-tsx), [src/components/settings/ProfileTab.tsx](#src-components-settings-profiletab-tsx), [src/components/settings/EmailChangeSection.tsx](#src-components-settings-emailchangesection-tsx), [src/components/settings/PhonesTab.tsx](#src-components-settings-phonestab-tsx), [src/components/settings/SecurityTab.tsx](#src-components-settings-securitytab-tsx), [src/components/settings/TrustedDevices.tsx](#src-components-settings-trusteddevices-tsx), [src/pages/branches/BranchesPage.tsx](#src-pages-branches-branchespage-tsx), [src/components/branches/BranchCard.tsx](#src-components-branches-branchcard-tsx), [src/pages/branches/BranchFormPage.tsx](#src-pages-branches-branchformpage-tsx), [src/components/services/PhotoGalleryEditor.tsx](#src-components-services-photogalleryeditor-tsx), [src/components/ui/AddressAutocomplete.tsx](#src-components-ui-addressautocomplete-tsx), [src/components/branches/BranchHoursTab.tsx](#src-components-branches-branchhourstab-tsx), [src/components/schedule/WeekEditor.tsx](#src-components-schedule-weekeditor-tsx), [src/components/branches/BranchExceptionsSection.tsx](#src-components-branches-branchexceptionssection-tsx), [src/components/branches/BranchWorkersTab.tsx](#src-components-branches-branchworkerstab-tsx), [src/components/branches/AddWorkerToBranchDialog.tsx](#src-components-branches-addworkertobranchdialog-tsx), [src/components/schedule/ExceptionsSection.tsx](#src-components-schedule-exceptionssection-tsx), [src/components/branches/BranchServicesTab.tsx](#src-components-branches-branchservicestab-tsx), [src/components/ui/PriceInput.tsx](#src-components-ui-priceinput-tsx), [src/components/services/ServiceLifecycleDialog.tsx](#src-components-services-servicelifecycledialog-tsx), [src/components/reviews/ReviewsPanel.tsx](#src-components-reviews-reviewspanel-tsx), [src/pages/services/ServicesPage.tsx](#src-pages-services-servicespage-tsx), [src/pages/services/ServiceCategoriesPage.tsx](#src-pages-services-servicecategoriespage-tsx), [src/pages/services/ServiceCreatePage.tsx](#src-pages-services-servicecreatepage-tsx), [src/components/services/StripeTaxCodeSelect.tsx](#src-components-services-stripetaxcodeselect-tsx), [src/pages/services/ServiceDetailPage.tsx](#src-pages-services-servicedetailpage-tsx), [src/components/services/ServiceAddonsTab.tsx](#src-components-services-serviceaddonstab-tsx), [src/pages/bookings/DayClosuresPage.tsx](#src-pages-bookings-dayclosurespage-tsx), [src/pages/classes/ClassSessionsPage.tsx](#src-pages-classes-classsessionspage-tsx), [src/pages/classes/EnrollmentMaintenance.tsx](#src-pages-classes-enrollmentmaintenance-tsx), [src/pages/customers/CustomersPage.tsx](#src-pages-customers-customerspage-tsx), [src/components/customers/CustomerPanel.tsx](#src-components-customers-customerpanel-tsx), [src/pages/customers/CustomerDetailPage.tsx](#src-pages-customers-customerdetailpage-tsx), [src/pages/team/TeamPage.tsx](#src-pages-team-teampage-tsx), [src/components/team/TeamCard.tsx](#src-components-team-teamcard-tsx), [src/pages/team/TeamInvitePage.tsx](#src-pages-team-teaminvitepage-tsx), [src/components/team/BranchPicker.tsx](#src-components-team-branchpicker-tsx), [src/pages/team/MemberEditPage.tsx](#src-pages-team-membereditpage-tsx), [src/components/team/MemberAccessAudit.tsx](#src-components-team-memberaccessaudit-tsx), [src/components/team/MemberPermissionOverrides.tsx](#src-components-team-memberpermissionoverrides-tsx), [src/pages/team/RolesPermissionsPage.tsx](#src-pages-team-rolespermissionspage-tsx), [src/components/team/RoleAuditHistory.tsx](#src-components-team-roleaudithistory-tsx), [src/pages/team/WorkerEditPage.tsx](#src-pages-team-workereditpage-tsx), [src/components/schedule/ScheduleTab.tsx](#src-components-schedule-scheduletab-tsx), [src/components/team/WorkerPermissions.tsx](#src-components-team-workerpermissions-tsx), [src/pages/notifications/NotificationsPage.tsx](#src-pages-notifications-notificationspage-tsx), [src/pages/docs/DocsPage.tsx](#src-pages-docs-docspage-tsx), [src/pages/invite/InvitePage.tsx](#src-pages-invite-invitepage-tsx), [src/pages/invite/CustomerInvitePage.tsx](#src-pages-invite-customerinvitepage-tsx), [src/pages/worker/MyDayPage.tsx](#src-pages-worker-mydaypage-tsx), [src/components/worker/WorkerAppointmentStatusActions.tsx](#src-components-worker-workerappointmentstatusactions-tsx), [src/components/worker/WorkerPaymentActions.tsx](#src-components-worker-workerpaymentactions-tsx), [src/pages/worker/WorkerBookingPage.tsx](#src-pages-worker-workerbookingpage-tsx), [src/pages/worker/WorkerCalendarPage.tsx](#src-pages-worker-workercalendarpage-tsx)

### ORG-055 — `*`

Entry: [src/pages/NotFoundPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/NotFoundPage.tsx) (NotFoundPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/components/layout/DashboardLayout.tsx](#src-components-layout-dashboardlayout-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/skeletons/PagePreviews.tsx](#src-components-skeletons-pagepreviews-tsx), [src/components/skeletons/PageSkeletons.tsx](#src-components-skeletons-pageskeletons-tsx), [src/components/layout/OrganizationOnboardingShell.tsx](#src-components-layout-organizationonboardingshell-tsx), [src/components/layout/LanguageMenu.tsx](#src-components-layout-languagemenu-tsx), [src/components/ui/Toast.tsx](#src-components-ui-toast-tsx), [src/components/layout/Sidebar.tsx](#src-components-layout-sidebar-tsx), [src/components/legal/Legal.tsx](#src-components-legal-legal-tsx), [src/components/layout/TopBar.tsx](#src-components-layout-topbar-tsx), [src/components/layout/NotificationsDropdown.tsx](#src-components-layout-notificationsdropdown-tsx)

## State and dialog discovery index

Includes shared UI even when it is not reachable from a sidebar. State hooks may include internal implementation state; classify during page inspection. URL-driven and imperative dialogs may require additional manual cases.

<a id="src-app-tsx"></a>

### src/App.tsx

- [ ] UI [line 35](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/App.tsx:35): `<UnsavedChangesDialog />`

<a id="src-components-bookings-addbookingaddonsdialog-tsx"></a>

### src/components/bookings/AddBookingAddonsDialog.tsx

- [ ] State [line 40](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/AddBookingAddonsDialog.tsx:40): `[selectedIds, setSelectedIds] = useState<string[]>([])`
- [ ] State [line 41](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/AddBookingAddonsDialog.tsx:41): `[reason, setReason] = useState("")`
- [ ] State [line 42](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/AddBookingAddonsDialog.tsx:42): `[confirmed, setConfirmed] = useState(false)`
- [ ] State [line 43](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/AddBookingAddonsDialog.tsx:43): `[overrides, setOverrides] = useState<Overrides>(noOverrides)`
- [ ] State [line 44](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/AddBookingAddonsDialog.tsx:44): `[error, setError] = useState("")`
- [ ] UI [line 136](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/AddBookingAddonsDialog.tsx:136): `<Dialog open={open} onOpenChange={onOpenChange} title={t("Add extras")} description={'${booking.customer_name_snapshot} · ${booking.service_name_snapshot}'} className="max-w-2xl" >`

<a id="src-components-bookings-availabilitypicker-tsx"></a>

### src/components/bookings/AvailabilityPicker.tsx

- [ ] State [line 107](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/AvailabilityPicker.tsx:107): `[time, setTime] = useState("09:00")`
- [ ] UI [line 197](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/AvailabilityPicker.tsx:197): `<DatePicker value={date} onChange={(value) => { onDateChange(value); onSlotChange(null); }} />`
- [ ] UI [line 201](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/AvailabilityPicker.tsx:201): `<Select value={workerId} onValueChange={(value) => { onWorkerChange(value); onSlotChange(null); }} placeholder={t(workerQuery.isLoading ? "Loading workers..." : "Choose worker")} options={workers.map((worker) => ({ value: worker.id, label: worker.profession ? '${worker.name} - ${worker.profession}' : worker.name, }))} />`

<a id="src-components-bookings-bookingpaymentsledger-tsx"></a>

### src/components/bookings/BookingPaymentsLedger.tsx

- [ ] State [line 62](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/BookingPaymentsLedger.tsx:62): `[refundTarget, setRefundTarget] = useState<BookingPaymentLedgerRow &#124; null>(null)`
- [ ] State [line 63](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/BookingPaymentsLedger.tsx:63): `[chargeConfirmOpen, setChargeConfirmOpen] = useState(false)`
- [ ] State [line 64](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/BookingPaymentsLedger.tsx:64): `[amount, setAmount] = useState("")`
- [ ] State [line 65](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/BookingPaymentsLedger.tsx:65): `[selectedCardId, setSelectedCardId] = useState("")`
- [ ] State [line 66](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/BookingPaymentsLedger.tsx:66): `[chargeKey, setChargeKey] = useState("")`
- [ ] State [line 67](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/BookingPaymentsLedger.tsx:67): `[tip, setTip] = useState("")`
- [ ] State [line 68](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/BookingPaymentsLedger.tsx:68): `[reason, setReason] = useState("")`
- [ ] State [line 69](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/BookingPaymentsLedger.tsx:69): `[idempotencyKey, setIdempotencyKey] = useState("")`
- [ ] State [line 70](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/BookingPaymentsLedger.tsx:70): `[manageOpen, setManageOpen] = useState(false)`
- [ ] State [line 74](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/BookingPaymentsLedger.tsx:74): `[recordOpen, setRecordOpen] = useState(false)`
- [ ] State [line 75](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/BookingPaymentsLedger.tsx:75): `[recordAmount, setRecordAmount] = useState("")`
- [ ] State [line 76](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/BookingPaymentsLedger.tsx:76): `[recordTip, setRecordTip] = useState("")`
- [ ] State [line 77](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/BookingPaymentsLedger.tsx:77): `[recordMethod, setRecordMethod] = useState<"CASH" &#124; "CARD" &#124; "OTHER">("CASH")`
- [ ] State [line 78](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/BookingPaymentsLedger.tsx:78): `[recordFeeMode, setRecordFeeMode] = useState<"UNKNOWN" &#124; "NONE" &#124; "EXACT" &#124; "RATE">("NONE")`
- [ ] State [line 79](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/BookingPaymentsLedger.tsx:79): `[recordExactFee, setRecordExactFee] = useState("")`
- [ ] State [line 80](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/BookingPaymentsLedger.tsx:80): `[recordFeePercent, setRecordFeePercent] = useState("")`
- [ ] State [line 81](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/BookingPaymentsLedger.tsx:81): `[recordFixedFee, setRecordFixedFee] = useState("")`
- [ ] State [line 82](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/BookingPaymentsLedger.tsx:82): `[recordNote, setRecordNote] = useState("")`
- [ ] State [line 83](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/BookingPaymentsLedger.tsx:83): `[recordKey, setRecordKey] = useState("")`
- [ ] UI [line 389](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/BookingPaymentsLedger.tsx:389): `<Dialog open={chargeConfirmOpen} onOpenChange={setChargeConfirmOpen} title={t("Charge saved card?")} description={t("Choose a saved card and confirm the exact policy balance to collect.")} >`
- [ ] UI [line 399](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/BookingPaymentsLedger.tsx:399): `<Select value={selectedCard?.id ?? ""} onValueChange={(value) => { setSelectedCardId(value); setChargeKey(crypto.randomUUID()); }} options={cards.map((card) => ({ value: card.id, leading: <CardBrandIcon brand={card.card_brand} />, label: '${label(card.card_brand)} •••• ${card.card_last4}${card.is_default ? ' (${t("Default")})' : ""}', }))} />`
- [ ] UI [line 440](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/BookingPaymentsLedger.tsx:440): `<Dialog open={recordOpen} onOpenChange={setRecordOpen} title={t("Record payment")} description={t("Record a payment collected in person — cash, card, or other.")}>`
- [ ] UI [line 458](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/BookingPaymentsLedger.tsx:458): `<Select translatedValues={["CASH", "CARD", "OTHER"]} value={recordMethod} onValueChange={(v) => { const method = v as "CASH" &#124; "CARD" &#124; "OTHER"; const wasCash = recordMethod === "CASH"; setRecordMethod(method); if (method === "CASH") { setRecordFeeMode("NONE"); setRecordExactFee(""); setRecordFeePercent(""); setRecordFixedFee(""); } else if (wasCash) { applyDefaultManualFee(); } }} options={[{ label: "Cash", value: "CASH" }, { label: "Card", value: "CARD" }, { label: "Other", value: "OTHER" }]} />`
- [ ] UI [line 481](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/BookingPaymentsLedger.tsx:481): `<Select translatedValues={["UNKNOWN", "NONE", "EXACT", "RATE"]} value={recordFeeMode} onValueChange={(value) => setRecordFeeMode(value as typeof recordFeeMode)} options={[ { label: "Fee unknown", value: "UNKNOWN" }, { label: "No fee", value: "NONE" }, { label: "Exact amount", value: "EXACT" }, { label: "Percentage + fixed", value: "RATE" }, ]} />`
- [ ] UI [line 527](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/BookingPaymentsLedger.tsx:527): `<Dialog open={manageOpen} onOpenChange={setManageOpen} title={t("Manage refunds")} description={t("Select a completed payment. Stripe payments can be refunded here; for recorded payments, record money already returned outside Dation.")}>`
- [ ] UI [line 533](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/BookingPaymentsLedger.tsx:533): `<Dialog open={Boolean(refundTarget)} onOpenChange={(open) => !open && closeRefund()} title={refundMovesMoney ? t("Issue refund") : t("Record refund")} description={refundTarget ? (refundMovesMoney ? t("Refunding the {{amount}} customer charge from {{date}} through Stripe.", { amount: money(refundTarget.amount_cents + refundTarget.customer_fee_cents, currency), date: timestamp(refundTarget.created_at, timezone) }) : t("Record money already returned for the {{amount}} payment from {{date}}.", { amount: money(refundTarget.amount_cents + refundTarget.customer_fee_cents, currency), date: timestamp( … (read source)`

<a id="src-components-bookings-createbookingdialog-tsx"></a>

### src/components/bookings/CreateBookingDialog.tsx

- [ ] State [line 82](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/CreateBookingDialog.tsx:82): `[customer, setCustomer] = useState<CustomerSearchResult &#124; null>(null)`
- [ ] State [line 83](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/CreateBookingDialog.tsx:83): `[branchId, setBranchId] = useState(initialBranchId)`
- [ ] State [line 84](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/CreateBookingDialog.tsx:84): `[serviceId, setServiceId] = useState("")`
- [ ] State [line 85](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/CreateBookingDialog.tsx:85): `[workerId, setWorkerId] = useState("")`
- [ ] State [line 86](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/CreateBookingDialog.tsx:86): `[date, setDate] = useState(initialDate)`
- [ ] State [line 87](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/CreateBookingDialog.tsx:87): `[slot, setSlot] = useState<AvailabilitySlot &#124; null>(null)`
- [ ] State [line 88](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/CreateBookingDialog.tsx:88): `[addonIds, setAddonIds] = useState<string[]>([])`
- [ ] State [line 89](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/CreateBookingDialog.tsx:89): `[paymentAction, setPaymentAction] = useState<PaymentAction>("PAY_LATER")`
- [ ] State [line 90](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/CreateBookingDialog.tsx:90): `[paymentMethod, setPaymentMethod] = useState<BookingPaymentMethod &#124; "">("")`
- [ ] State [line 91](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/CreateBookingDialog.tsx:91): `[depositAmount, setDepositAmount] = useState("")`
- [ ] State [line 92](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/CreateBookingDialog.tsx:92): `[internalNotes, setInternalNotes] = useState("")`
- [ ] State [line 93](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/CreateBookingDialog.tsx:93): `[overrideReason, setOverrideReason] = useState("")`
- [ ] State [line 94](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/CreateBookingDialog.tsx:94): `[customerConflict, setCustomerConflict] = useState<Record<string, unknown> &#124; null>(null)`
- [ ] State [line 95](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/CreateBookingDialog.tsx:95): `[error, setError] = useState("")`
- [ ] State [line 96](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/CreateBookingDialog.tsx:96): `[requestPending, setRequestPending] = useState(false)`
- [ ] State [line 97](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/CreateBookingDialog.tsx:97): `[creationKey, setCreationKey] = useState(() => crypto.randomUUID())`
- [ ] UI [line 218](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/CreateBookingDialog.tsx:218): `<Dialog open={open} onOpenChange={onOpenChange} title={t("Book another class visit")} description={t("Choose a scheduled class in Classes. Enrollment, available places and payment requirements are checked there.")}>`
- [ ] UI [line 224](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/CreateBookingDialog.tsx:224): `<Dialog open={open} onOpenChange={onOpenChange} title={ initialBooking ? ["COMPLETED", "CANCELLED", "NO_SHOW"].includes(initialBooking.status) ? t("Book again") : t("Schedule next visit") : t("New booking") } description={ initialBooking ? t("Create a fresh appointment using current availability, pricing, tax, and policies. Previous payments are never copied.") : t("Choose the customer, worker, and an available time.") } className="max-h-[92vh] max-w-4xl overflow-y-auto" stickyHeader >`
- [ ] UI [line 273](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/CreateBookingDialog.tsx:273): `<Select value={branchId} onValueChange={(value) => { setBranchId(value); setServiceId(""); setAddonIds([]); setWorkerId(""); setSlot(null); }} options={branches.map((branch) => ({ label: branch.name, value: branch.id }))} />`
- [ ] UI [line 286](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/CreateBookingDialog.tsx:286): `<Select value={serviceId} onValueChange={(value) => { setServiceId(value); setAddonIds([]); setWorkerId(""); setSlot(null); }} placeholder={t("Choose service")} options={(servicesQuery.data?.items ?? []).map((service) => ({ label: service.name, value: service.id }))} />`
- [ ] UI [line 299](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/CreateBookingDialog.tsx:299): `<DatePicker value={date} min={today()} onChange={(value) => { setDate(value); setSlot(null); }} />`
- [ ] UI [line 369](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/CreateBookingDialog.tsx:369): `<Select value="" onValueChange={() => undefined} placeholder={t("Choose service first")} options={[]} />`
- [ ] UI [line 372](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/CreateBookingDialog.tsx:372): `<Select value="" onValueChange={() => undefined} placeholder={t("Choose service first")} options={[]} />`
- [ ] UI [line 389](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/CreateBookingDialog.tsx:389): `<Select translatedValues={["PAY_LATER", "RECORD_FULL", "RECORD_DEPOSIT", "REQUEST_FULL", "REQUEST_DEPOSIT"]} value={paymentAction} onValueChange={(value) => { setPaymentAction(value as PaymentAction); setPaymentMethod(""); setDepositAmount(""); }} options={PAYMENT_ACTION_OPTIONS} />`
- [ ] UI [line 400](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/CreateBookingDialog.tsx:400): `<Select translatedValues={["CASH", "CARD", "OTHER"]} value={paymentMethod} onValueChange={(value) => setPaymentMethod(value as BookingPaymentMethod)} placeholder={t("Choose method")} options={PAYMENT_METHOD_OPTIONS} />`

<a id="src-components-bookings-paymentrequestspanel-tsx"></a>

### src/components/bookings/PaymentRequestsPanel.tsx

- [ ] State [line 25](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/PaymentRequestsPanel.tsx:25): `[createOpen, setCreateOpen] = useState(false)`
- [ ] State [line 26](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/PaymentRequestsPanel.tsx:26): `[qrRequest, setQrRequest] = useState<PaymentRequest &#124; null>(null)`
- [ ] State [line 27](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/PaymentRequestsPanel.tsx:27): `[cancelTarget, setCancelTarget] = useState<PaymentRequest &#124; null>(null)`
- [ ] State [line 28](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/PaymentRequestsPanel.tsx:28): `[cancelReason, setCancelReason] = useState("")`
- [ ] State [line 38](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/PaymentRequestsPanel.tsx:38): `[amount, setAmount] = useState(() => (suggestedCents / 100).toFixed(2))`
- [ ] State [line 39](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/PaymentRequestsPanel.tsx:39): `[tipsAllowed, setTipsAllowed] = useState(booking.tips_allowed_snapshot)`
- [ ] State [line 40](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/PaymentRequestsPanel.tsx:40): `[sendEmail, setSendEmail] = useState(true)`
- [ ] UI [line 108](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/PaymentRequestsPanel.tsx:108): `<Dialog open={createOpen} onOpenChange={setCreateOpen} title={t("Request online payment")} description={t("Create an optional QR code and secure checkout link.")}>`
- [ ] UI [line 129](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/PaymentRequestsPanel.tsx:129): `<Dialog open={Boolean(qrRequest)} onOpenChange={(open) => !open && setQrRequest(null)} title={t("Scan to pay")} description={t("The customer can scan this code or open the secure link.")} className="max-w-sm">`
- [ ] UI [line 137](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/PaymentRequestsPanel.tsx:137): `<Dialog open={Boolean(cancelTarget)} onOpenChange={(open) => !open && setCancelTarget(null)} title={t("Cancel payment request")} description={t("The QR code and checkout link will stop working.")}>`

<a id="src-components-bookings-restorenoshow-tsx"></a>

### src/components/bookings/RestoreNoShow.tsx

- [ ] State [line 14](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/RestoreNoShow.tsx:14): `[open,setOpen]=useState(false)`
- [ ] State [line 14](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/RestoreNoShow.tsx:14): `[reason,setReason]=useState("")`
- [ ] State [line 14](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/RestoreNoShow.tsx:14): `[apply,setApply]=useState(false)`
- [ ] State [line 14](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/RestoreNoShow.tsx:14): `[busy,setBusy]=useState(false)`
- [ ] State [line 14](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/RestoreNoShow.tsx:14): `[error,setError]=useState("")`
- [ ] UI [line 27](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/RestoreNoShow.tsx:27): `<Dialog open={open} onOpenChange={value=>{if(!busy)setOpen(value);}} title={t("Customer arrived after no-show")} description={t("Resume this appointment and continue the normal service workflow.")}>`

<a id="src-components-bookings-terminalpaymentstatus-tsx"></a>

### src/components/bookings/TerminalPaymentStatus.tsx

- [ ] State [line 28](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/TerminalPaymentStatus.tsx:28): `[pending, setPending] = useState(false)`
- [ ] State [line 29](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/TerminalPaymentStatus.tsx:29): `[target, setTarget] = useState<Attempt &#124; null>(null)`
- [ ] State [line 30](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/TerminalPaymentStatus.tsx:30): `[message, setMessage] = useState("")`
- [ ] UI [line 78](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/bookings/TerminalPaymentStatus.tsx:78): `<Dialog open={!!target} onOpenChange={open => { if (!open && !pending) setTarget(null); }} title={t("Cancel Tap to Pay")} description={t("Stop this payment attempt? A completed payment will not be refunded.")}>`

<a id="src-components-branches-addworkertobranchdialog-tsx"></a>

### src/components/branches/AddWorkerToBranchDialog.tsx

- [ ] State [line 27](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/AddWorkerToBranchDialog.tsx:27): `[searchInput, setSearchInput] = useState("")`
- [ ] State [line 29](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/AddWorkerToBranchDialog.tsx:29): `[selected, setSelected] = useState<string &#124; null>(null)`
- [ ] UI [line 77](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/AddWorkerToBranchDialog.tsx:77): `<Dialog.Root open={open} onOpenChange={onOpenChange}>`
- [ ] UI [line 80](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/AddWorkerToBranchDialog.tsx:80): `<Dialog.Portal forceMount>`
- [ ] UI [line 81](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/AddWorkerToBranchDialog.tsx:81): `<Dialog.Overlay asChild forceMount>`
- [ ] UI [line 90](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/AddWorkerToBranchDialog.tsx:90): `<Dialog.Content asChild forceMount>`
- [ ] UI [line 101](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/AddWorkerToBranchDialog.tsx:101): `<Dialog.Title className="text-base font-semibold text-gray-900 dark:text-white">`
- [ ] UI [line 102](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/AddWorkerToBranchDialog.tsx:102): `<Dialog.Description className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">`
- [ ] UI [line 106](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/AddWorkerToBranchDialog.tsx:106): `<Dialog.Close asChild>`
- [ ] UI [line 188](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/AddWorkerToBranchDialog.tsx:188): `<Dialog.Close asChild>`

<a id="src-components-branches-branchcard-tsx"></a>

### src/components/branches/BranchCard.tsx

- [ ] UI [line 115](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchCard.tsx:115): `<MenuBtn icon={Pencil} onClick={onEdit}>`
- [ ] UI [line 117](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchCard.tsx:117): `<MenuBtn icon={ToggleIcon} onClick={onToggle}>`
- [ ] UI [line 123](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchCard.tsx:123): `<MenuBtn icon={Trash2} onClick={onDelete} danger>`

<a id="src-components-branches-branchexceptionssection-tsx"></a>

### src/components/branches/BranchExceptionsSection.tsx

- [ ] State [line 34](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchExceptionsSection.tsx:34): `[open, setOpen] = useState(false)`
- [ ] State [line 48](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchExceptionsSection.tsx:48): `[type, setType] = useState<BranchExceptionType>("CLOSED")`
- [ ] State [line 49](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchExceptionsSection.tsx:49): `[startDate, setStartDate] = useState(initialStartDate ?? "")`
- [ ] State [line 50](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchExceptionsSection.tsx:50): `[endDate, setEndDate] = useState(initialEndDate ?? initialStartDate ?? "")`
- [ ] State [line 51](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchExceptionsSection.tsx:51): `[reason, setReason] = useState("")`
- [ ] State [line 52](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchExceptionsSection.tsx:52): `[startTime, setStartTime] = useState("09:00")`
- [ ] State [line 53](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchExceptionsSection.tsx:53): `[endTime, setEndTime] = useState("17:00")`
- [ ] State [line 54](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchExceptionsSection.tsx:54): `[recurrence, setRecurrence] = useState<ExceptionRecurrence>("NONE")`
- [ ] State [line 55](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchExceptionsSection.tsx:55): `[error, setError] = useState("")`
- [ ] UI [line 88](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchExceptionsSection.tsx:88): `<Select translatedValues={["CLOSED", "CUSTOM_HOURS"]} value={type} onValueChange={(v) => setType(v as BranchExceptionType)} options={[ { label: "Closed (holiday, unexpected)", value: "CLOSED" }, { label: "Custom hours (short day)", value: "CUSTOM_HOURS" }, ]} />`
- [ ] UI [line 98](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchExceptionsSection.tsx:98): `<Select translatedValues={["NONE", "YEARLY"]} value={recurrence} onValueChange={(v) => setRecurrence(v as ExceptionRecurrence)} options={[ { label: "Doesn't repeat", value: "NONE" }, { label: "Yearly on this date", value: "YEARLY" }, ]} />`
- [ ] UI [line 110](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchExceptionsSection.tsx:110): `<DatePicker value={startDate} onChange={setStartDate} min={new Date().toISOString().slice(0, 10)} placeholder="Pick start" />`
- [ ] UI [line 113](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchExceptionsSection.tsx:113): `<DatePicker value={endDate} onChange={setEndDate} min={startDate &#124;&#124; undefined} placeholder="Pick end" />`

<a id="src-components-branches-branchhourstab-tsx"></a>

### src/components/branches/BranchHoursTab.tsx

- [ ] State [line 32](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchHoursTab.tsx:32): `[initialBlocks, setInitialBlocks] = useState<ScheduleBlock[]>([])`
- [ ] State [line 33](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchHoursTab.tsx:33): `[formOpen, setFormOpen] = useState(false)`
- [ ] State [line 34](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchHoursTab.tsx:34): `[saveError, setSaveError] = useState("")`
- [ ] State [line 35](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchHoursTab.tsx:35): `[prefillDate, setPrefillDate] = useState<string &#124; undefined>(undefined)`

<a id="src-components-branches-branchpanel-tsx"></a>

### src/components/branches/BranchPanel.tsx

- [ ] State [line 62](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchPanel.tsx:62): `[form, setForm] = useState(EMPTY_FORM)`
- [ ] State [line 63](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchPanel.tsx:63): `[tiers, setTiers] = useState<CancellationTier[]>([])`
- [ ] State [line 64](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchPanel.tsx:64): `[error, setError] = useState("")`
- [ ] State [line 65](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchPanel.tsx:65): `[isPending, setIsPending] = useState(false)`
- [ ] State [line 67](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchPanel.tsx:67): `[logoUrl, setLogoUrl] = useState<string &#124; null>(null)`
- [ ] State [line 68](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchPanel.tsx:68): `[logoFile, setLogoFile] = useState<File &#124; null>(null)`
- [ ] UI [line 267](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchPanel.tsx:267): `<Select translatedValues={["America/New_York", "America/Chicago", "America/Denver", "America/Phoenix", "America/Los_Angeles", "America/Anchorage", "Pacific/Honolulu"]} value={form.timezone} onValueChange={(v) => setForm((p) => ({ ...p, timezone: v }))} options={US_TIMEZONES} />`
- [ ] UI [line 304](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchPanel.tsx:304): `<Select value={form.state} onValueChange={(v) => setForm((p) => ({ ...p, state: v }))} placeholder="State" options={US_STATES.map((s) => ({ label: s, value: s }))} />`

<a id="src-components-branches-branchservicestab-tsx"></a>

### src/components/branches/BranchServicesTab.tsx

- [ ] State [line 67](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchServicesTab.tsx:67): `[search, setSearch] = useState("")`
- [ ] State [line 69](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchServicesTab.tsx:69): `[status, setStatus] = useState<"all" &#124; "active" &#124; "inactive" &#124; "not_added">("all")`
- [ ] State [line 70](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchServicesTab.tsx:70): `[page, setPage] = useState(1)`
- [ ] State [line 71](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchServicesTab.tsx:71): `[expanded, setExpanded] = useState<string &#124; null>(null)`
- [ ] State [line 72](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchServicesTab.tsx:72): `[lifecycleTarget, setLifecycleTarget] = useState<{ action: ServiceLifecycleAction; service: ServiceListItem } &#124; null>(null)`
- [ ] UI [line 105](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchServicesTab.tsx:105): `<Select value={status} onValueChange={value => { setStatus(value as typeof status); setPage(1); setExpanded(null); }} options={[{value:"all",label:t("All")},{value:"active",label:t("Active")},{value:"inactive",label:t("Inactive")},{value:"not_added",label:t("Not added")}]} />`
- [ ] UI [line 127](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchServicesTab.tsx:127): `<ServiceLifecycleDialog open={canEdit && Boolean(lifecycleTarget)} action={lifecycleTarget?.action ?? "assign"} serviceName={lifecycleTarget?.service.name ?? "Service"} scopeName={branchName} busy={attach.isPending &#124;&#124; updateAttachment.isPending} onOpenChange={(open) => { if (!open) setLifecycleTarget(null); }} onDeactivate={(reason) => { if (canEdit && lifecycleTarget) updateAttachment.mutate({ orgId, serviceId: lifecycleTarget.service.id, branchId, is_active: false, reason, }); }} onActivate={(activation_mode) => { if (canEdit && lifecycleTarget) updateAttachment.mutate({ orgId, ser … (read source)`
- [ ] State [line 298](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchServicesTab.tsx:298): `[section, setSection] = useState<"branch" &#124; "workers">("branch")`
- [ ] State [line 306](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchServicesTab.tsx:306): `[duration, setDuration] = useState(attachment.duration_override_minutes != null ? String(attachment.duration_override_minutes) : "")`
- [ ] State [line 307](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchServicesTab.tsx:307): `[before, setBefore] = useState(attachment.buffer_before_override_minutes != null ? String(attachment.buffer_before_override_minutes) : "")`
- [ ] State [line 308](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchServicesTab.tsx:308): `[after, setAfter] = useState(attachment.buffer_after_override_minutes != null ? String(attachment.buffer_after_override_minutes) : "")`
- [ ] State [line 309](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchServicesTab.tsx:309): `[dailyLimit, setDailyLimit] = useState(attachment.daily_limit_override != null ? String(attachment.daily_limit_override) : "")`
- [ ] State [line 310](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchServicesTab.tsx:310): `[noShowFee, setNoShowFee] = useState(attachment.no_show_fee_override != null ? String(attachment.no_show_fee_override) : "")`
- [ ] State [line 311](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchServicesTab.tsx:311): `[customerPaymentPolicy, setCustomerPaymentPolicy] = useState(attachment.customer_payment_policy_override)`
- [ ] State [line 312](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchServicesTab.tsx:312): `[priceOverride, setPriceOverride] = useState<number &#124; "">("")`
- [ ] UI [line 350](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchServicesTab.tsx:350): `<TabBar tabs={[ { id: "branch", label: t("Branch settings"), icon: SlidersHorizontal }, { id: "workers", label: t("Workers"), icon: Users }, ]} value={section} onChange={setSection} layoutId={'branch-service-${service.id}'} ariaLabel={t("Branch settings") + " · " + service.name} />`
- [ ] State [line 467](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchServicesTab.tsx:467): `[pickerOpen, setPickerOpen] = useState(false)`
- [ ] State [line 468](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchServicesTab.tsx:468): `[pickerVal, setPickerVal] = useState("")`
- [ ] UI [line 505](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchServicesTab.tsx:505): `<Select value={pickerVal} onValueChange={setPickerVal} placeholder="Pick a worker at this branch" options={unattachedWorkers.map((w) => ({ label: '${w.user.first_name} ${w.user.last_name}${w.profession ? ' · ${w.profession}' : ""}', value: w.id, }))} />`
- [ ] State [line 565](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchServicesTab.tsx:565): `[open, setOpen] = useState(false)`
- [ ] State [line 566](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchServicesTab.tsx:566): `[duration, setDuration] = useState(attachment.duration_override_minutes != null ? String(attachment.duration_override_minutes) : "")`
- [ ] State [line 567](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchServicesTab.tsx:567): `[before, setBefore] = useState(attachment.buffer_before_override_minutes != null ? String(attachment.buffer_before_override_minutes) : "")`
- [ ] State [line 568](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchServicesTab.tsx:568): `[after, setAfter] = useState(attachment.buffer_after_override_minutes != null ? String(attachment.buffer_after_override_minutes) : "")`
- [ ] State [line 569](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchServicesTab.tsx:569): `[dailyLimit, setDailyLimit] = useState(attachment.daily_limit_override != null ? String(attachment.daily_limit_override) : "")`
- [ ] State [line 570](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchServicesTab.tsx:570): `[noShowFee, setNoShowFee] = useState(attachment.no_show_fee_override != null ? String(attachment.no_show_fee_override) : "")`
- [ ] State [line 571](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchServicesTab.tsx:571): `[skill, setSkill] = useState<string>(attachment.skill_level ?? "")`
- [ ] State [line 572](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchServicesTab.tsx:572): `[price, setPrice] = useState<number &#124; "">("")`
- [ ] State [line 573](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchServicesTab.tsx:573): `[removeOpen, setRemoveOpen] = useState(false)`
- [ ] State [line 574](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchServicesTab.tsx:574): `[removeReason, setRemoveReason] = useState("")`
- [ ] UI [line 701](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchServicesTab.tsx:701): `<Select translatedValues={["JUNIOR", "SENIOR", "MASTER"]} value={skill} onValueChange={setSkill} placeholder="—" options={[ { label: "—", value: "" }, { label: "Junior", value: "JUNIOR" }, { label: "Senior", value: "SENIOR" }, { label: "Master", value: "MASTER" }, ]} />`
- [ ] UI [line 737](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchServicesTab.tsx:737): `<Dialog open={canEditAssignment && removeOpen} onOpenChange={(nextOpen) => { if (!nextOpen && !detach.isPending) { setRemoveOpen(false); setRemoveReason(""); } }} title="Remove worker from service?" description={'${name} · ${service.name}'} >`

<a id="src-components-branches-branchworkerstab-tsx"></a>

### src/components/branches/BranchWorkersTab.tsx

- [ ] State [line 57](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchWorkersTab.tsx:57): `[expanded, setExpanded] = useState<string &#124; null>(() => readStringParam(searchParams, "worker") &#124;&#124; null)`
- [ ] State [line 58](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchWorkersTab.tsx:58): `[showAdd, setShowAdd] = useState(false)`
- [ ] State [line 59](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchWorkersTab.tsx:59): `[searchInputState, setSearchInputState] = useState(() => readStringParam(searchParams, "worker_q"))`
- [ ] State [line 62](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchWorkersTab.tsx:62): `[statusState, setStatusState] = useState<Status>(() => readEnumParam(searchParams, "worker_status", STATUS_OPTIONS, ""))`
- [ ] UI [line 170](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchWorkersTab.tsx:170): `<Select translatedValues={["active", "inactive", "pending", "declined"]} value={status} onValueChange={(v) => setWorkerStatus(v as Status)} placeholder={t("Any status")} options={[ { label: "Any status", value: "" }, { label: "Active", value: "active" }, { label: "Inactive", value: "inactive" }, { label: "Pending", value: "pending" }, { label: "Declined", value: "declined" }, ]} />`
- [ ] UI [line 189](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/branches/BranchWorkersTab.tsx:189): `<AddWorkerToBranchDialog orgId={orgId} open={canAssign && showAdd} onOpenChange={setShowAdd} excludedWorkerIds={excludedIds} isAdding={addMutation.isPending} onAdd={(workerId) => canAssign && addMutation.mutate({ orgId, branchId, worker_id: workerId })} />`

<a id="src-components-customers-customerpanel-tsx"></a>

### src/components/customers/CustomerPanel.tsx

- [ ] State [line 43](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/customers/CustomerPanel.tsx:43): `[form, setForm] = useState(EMPTY)`
- [ ] State [line 44](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/customers/CustomerPanel.tsx:44): `[emails, setEmails] = useState<ContactDraft[]>([])`
- [ ] State [line 45](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/customers/CustomerPanel.tsx:45): `[phones, setPhones] = useState<ContactDraft[]>([])`
- [ ] State [line 46](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/customers/CustomerPanel.tsx:46): `[sendInvite, setSendInvite] = useState(false)`
- [ ] State [line 47](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/customers/CustomerPanel.tsx:47): `[error, setError] = useState("")`
- [ ] State [line 48](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/customers/CustomerPanel.tsx:48): `[dupes, setDupes] = useState<DuplicateCustomerError["matches"]>([])`
- [ ] State [line 50](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/customers/CustomerPanel.tsx:50): `[matchesDismissed, setMatchesDismissed] = useState(false)`
- [ ] UI [line 212](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/customers/CustomerPanel.tsx:212): `<Select translatedValues={["true", "false"]} value={form.is_active} onValueChange={(v) => setForm((p) => ({ ...p, is_active: v }))} options={[{ label: "Active", value: "true" }, { label: "Inactive", value: "false" }]} />`

<a id="src-components-customers-customerpicker-tsx"></a>

### src/components/customers/CustomerPicker.tsx

- [ ] State [line 33](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/customers/CustomerPicker.tsx:33): `[query, setQuery] = useState("")`
- [ ] State [line 34](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/customers/CustomerPicker.tsx:34): `[open, setOpen] = useState(false)`
- [ ] State [line 35](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/customers/CustomerPicker.tsx:35): `[creating, setCreating] = useState(false)`
- [ ] State [line 36](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/customers/CustomerPicker.tsx:36): `[error, setError] = useState("")`
- [ ] State [line 37](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/customers/CustomerPicker.tsx:37): `[dupes, setDupes] = useState<DuplicateCustomerError["matches"]>([])`
- [ ] State [line 38](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/customers/CustomerPicker.tsx:38): `[draft, setDraft] = useState({ first_name: "", last_name: "", phone: "", email: "" })`
- [ ] State [line 39](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/customers/CustomerPicker.tsx:39): `[sendInvite, setSendInvite] = useState(false)`

<a id="src-components-dashboard-dashboardanalyticscharts-tsx"></a>

### src/components/dashboard/DashboardAnalyticsCharts.tsx

- [ ] State [line 74](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/dashboard/DashboardAnalyticsCharts.tsx:74): `[view, setView] = useState<"activity" &#124; "cumulative">("activity")`
- [ ] State [line 75](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/dashboard/DashboardAnalyticsCharts.tsx:75): `[visibleSeries, setVisibleSeries] = useState(() => new Set(chartSeries.map((item) => item.key)))`
- [ ] UI [line 84](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/dashboard/DashboardAnalyticsCharts.tsx:84): `<SegmentedControl label={t("Chart view")} value={view} onChange={setView} options={[{ value: "activity", label: t("Activity") }, { value: "cumulative", label: t("Cumulative") }]} />`

<a id="src-components-layout-dashboardlayout-tsx"></a>

### src/components/layout/DashboardLayout.tsx

- [ ] State [line 77](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/layout/DashboardLayout.tsx:77): `[mobileNavOpen, setMobileNavOpen] = useState(false)`

<a id="src-components-layout-languagemenu-tsx"></a>

### src/components/layout/LanguageMenu.tsx

- [ ] UI [line 7](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/layout/LanguageMenu.tsx:7): `<DropdownMenu.Root>`
- [ ] UI [line 8](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/layout/LanguageMenu.tsx:8): `<DropdownMenu.Trigger type="button" aria-label={t("Language")} className="inline-flex h-10 min-w-10 items-center justify-center gap-2 rounded-xl px-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white">`
- [ ] UI [line 11](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/layout/LanguageMenu.tsx:11): `<DropdownMenu.Portal>`
- [ ] UI [line 11](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/layout/LanguageMenu.tsx:11): `<DropdownMenu.Content align="end" sideOffset={8} collisionPadding={12} className="z-[100] min-w-44 rounded-xl border border-gray-200 bg-white p-1 shadow-xl data-[state=open]:animate-in dark:border-slate-700 dark:bg-slate-900">`
- [ ] UI [line 12](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/layout/LanguageMenu.tsx:12): `<DropdownMenu.Label className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-gray-400 dark:text-slate-500">`
- [ ] UI [line 13](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/layout/LanguageMenu.tsx:13): `<DropdownMenu.Item key={language.value} onSelect={()=>setLocale(language.value)} className="flex min-h-10 cursor-pointer items-center rounded-lg px-3 text-sm text-gray-700 outline-none data-[highlighted]:bg-gray-100 dark:text-slate-300 dark:data-[highlighted]:bg-slate-800">`

<a id="src-components-layout-notificationsdropdown-tsx"></a>

### src/components/layout/NotificationsDropdown.tsx

- [ ] State [line 25](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/layout/NotificationsDropdown.tsx:25): `[open, setOpen] = useState(false)`
- [ ] UI [line 59](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/layout/NotificationsDropdown.tsx:59): `<Popover.Root open={open} onOpenChange={next => { if (next && attention.enabled) void attention.refetch(); setOpen(next); }}>`
- [ ] UI [line 60](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/layout/NotificationsDropdown.tsx:60): `<Popover.Trigger asChild>`
- [ ] UI [line 75](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/layout/NotificationsDropdown.tsx:75): `<Popover.Portal>`
- [ ] UI [line 76](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/layout/NotificationsDropdown.tsx:76): `<Popover.Content align="end" sideOffset={8} collisionPadding={12} aria-label={t("Notifications")} className={cn( "z-50 w-[min(24rem,calc(100vw-1.5rem))] flex flex-col max-h-[var(--radix-popover-content-available-height)] outline-none", "rounded-xl border shadow-lg overflow-hidden", "bg-white border-gray-200 dark:bg-slate-900 dark:border-slate-700", )} >`

<a id="src-components-layout-organizationonboardingshell-tsx"></a>

### src/components/layout/OrganizationOnboardingShell.tsx

- [ ] UI [line 22](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/layout/OrganizationOnboardingShell.tsx:22): `<LanguageMenu />`

<a id="src-components-layout-sidebar-tsx"></a>

### src/components/layout/Sidebar.tsx

- [ ] State [line 111](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/layout/Sidebar.tsx:111): `[navSearch, setNavSearch] = useState("")`
- [ ] State [line 112](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/layout/Sidebar.tsx:112): `[dropdownOpen, setDropdownOpen] = useState(false)`
- [ ] State [line 113](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/layout/Sidebar.tsx:113): `[isDesktop, setIsDesktop] = useState(() => ( typeof window !== "undefined" ? window.matchMedia("(min-width: 1024px)").matches : true ))`

<a id="src-components-layout-topbar-tsx"></a>

### src/components/layout/TopBar.tsx

- [ ] State [line 26](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/layout/TopBar.tsx:26): `[open, setOpen] = useState(false)`
- [ ] UI [line 54](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/layout/TopBar.tsx:54): `<Menu className="h-5 w-5" />`
- [ ] UI [line 63](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/layout/TopBar.tsx:63): `<LanguageMenu />`

<a id="src-components-legal-legal-tsx"></a>

### src/components/legal/Legal.tsx

- [ ] State [line 36](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/legal/Legal.tsx:36): `[acceptedKey, setAcceptedKey] = useState<string &#124; null>(null)`
- [ ] UI [line 89](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/legal/Legal.tsx:89): `<LanguageMenu />`
- [ ] State [line 118](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/legal/Legal.tsx:118): `[busy, setBusy] = useState(false)`
- [ ] State [line 119](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/legal/Legal.tsx:119): `[error, setError] = useState("")`
- [ ] UI [line 132](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/legal/Legal.tsx:132): `<RadixDialog.Root open>`
- [ ] UI [line 132](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/legal/Legal.tsx:132): `<RadixDialog.Portal>`
- [ ] UI [line 132](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/legal/Legal.tsx:132): `<RadixDialog.Overlay asChild>`
- [ ] UI [line 133](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/legal/Legal.tsx:133): `<RadixDialog.Content asChild onEscapeKeyDown={(event) => event.preventDefault()} onPointerDownOutside={(event) => event.preventDefault()}>`
- [ ] UI [line 135](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/legal/Legal.tsx:135): `<RadixDialog.Title asChild>`
- [ ] UI [line 136](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/legal/Legal.tsx:136): `<RadixDialog.Description asChild>`

<a id="src-components-org-settings-contacttab-tsx"></a>

### src/components/org-settings/ContactTab.tsx

- [ ] State [line 23](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/org-settings/ContactTab.tsx:23): `[form, setForm] = useState({ phone: org.phone ?? "", email: org.email ?? "", website: org.website ?? "", })`

<a id="src-components-org-settings-customerbookingpolicycard-tsx"></a>

### src/components/org-settings/CustomerBookingPolicyCard.tsx

- [ ] State [line 29](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/org-settings/CustomerBookingPolicyCard.tsx:29): `[publicBooking, setPublicBooking] = useState(org.public_booking_enabled)`
- [ ] State [line 30](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/org-settings/CustomerBookingPolicyCard.tsx:30): `[onlinePayments, setOnlinePayments] = useState(org.customer_online_payments_enabled)`
- [ ] State [line 31](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/org-settings/CustomerBookingPolicyCard.tsx:31): `[policy, setPolicy] = useState(org.customer_payment_policy)`

<a id="src-components-org-settings-generaltab-tsx"></a>

### src/components/org-settings/GeneralTab.tsx

- [ ] State [line 50](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/org-settings/GeneralTab.tsx:50): `[form, setForm] = useState({ company_name: org.company_name, slug: org.slug, business_field: org.business_field ?? "", language: org.language, })`
- [ ] State [line 56](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/org-settings/GeneralTab.tsx:56): `[logoUrl, setLogoUrl] = useState(org.logo_url)`
- [ ] State [line 57](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/org-settings/GeneralTab.tsx:57): `[uploadingLogo, setUploadingLogo] = useState(false)`
- [ ] State [line 58](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/org-settings/GeneralTab.tsx:58): `[slugStatus, setSlugStatus] = useState<"idle" &#124; "checking" &#124; "available" &#124; "taken">("idle")`
- [ ] State [line 59](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/org-settings/GeneralTab.tsx:59): `[slugEdited, setSlugEdited] = useState(false)`
- [ ] UI [line 223](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/org-settings/GeneralTab.tsx:223): `<Select translatedValues={["Beauty & Wellness", "Barbershop", "Medical & Dental", "Fitness & Gym", "Auto & Mechanic", "Spa & Massage", "Tattoo & Piercing", "Pet Care", "Other"]} value={form.business_field} onValueChange={(v) => setForm((prev) => ({ ...prev, business_field: v }))} placeholder={t("Select a type…")} options={BUSINESS_FIELDS.map((f) => ({ label: f, value: f }))} />`
- [ ] UI [line 232](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/org-settings/GeneralTab.tsx:232): `<Select value={form.language} onValueChange={(value) => setForm((previous) => ({ ...previous, language: value as OrgSettings["language"] }))} options={[{ value: "en", label: "English" }, { value: "ru", label: "Russian" }, { value: "es", label: "Spanish" }]} translatedValues={["en", "ru", "es"]} />`

<a id="src-components-org-settings-paymentstab-tsx"></a>

### src/components/org-settings/PaymentsTab.tsx

- [ ] State [line 64](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/org-settings/PaymentsTab.tsx:64): `[feeAccepted, setFeeAccepted] = useState(false)`
- [ ] State [line 65](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/org-settings/PaymentsTab.tsx:65): `[manualFeeMode, setManualFeeMode] = useState(org.manual_payment_fee_mode)`
- [ ] State [line 66](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/org-settings/PaymentsTab.tsx:66): `[manualExactFee, setManualExactFee] = useState(org.manual_payment_fee_cents == null ? "" : (org.manual_payment_fee_cents / 100).toFixed(2))`
- [ ] State [line 67](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/org-settings/PaymentsTab.tsx:67): `[manualFeePercent, setManualFeePercent] = useState(org.manual_payment_fee_rate_bps == null ? "" : (org.manual_payment_fee_rate_bps / 100).toFixed(2).replace(/\.00$/, ""))`
- [ ] State [line 68](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/org-settings/PaymentsTab.tsx:68): `[manualFixedFee, setManualFixedFee] = useState(org.manual_payment_fee_fixed_cents == null ? "" : (org.manual_payment_fee_fixed_cents / 100).toFixed(2))`
- [ ] UI [line 161](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/org-settings/PaymentsTab.tsx:161): `<Select translatedValues={["UNKNOWN", "NONE", "EXACT", "RATE"]} value={manualFeeMode} onValueChange={(value) => setManualFeeMode(value as OrgSettings["manual_payment_fee_mode"])} options={[ { label: "Fee unknown", value: "UNKNOWN" }, { label: "No fee", value: "NONE" }, { label: "Exact amount", value: "EXACT" }, { label: "Percentage + fixed", value: "RATE" }, ]} />`

<a id="src-components-org-settings-policiestab-tsx"></a>

### src/components/org-settings/PoliciesTab.tsx

- [ ] State [line 39](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/org-settings/PoliciesTab.tsx:39): `[tiers, setTiers] = useState<CancellationTier[]>(org.cancellation_tiers ?? [])`
- [ ] State [line 40](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/org-settings/PoliciesTab.tsx:40): `[noShowFee, setNoShowFee] = useState(org.no_show_fee != null ? String(org.no_show_fee) : "")`
- [ ] State [line 42](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/org-settings/PoliciesTab.tsx:42): `[blockedDialog, setBlockedDialog] = useState(false)`
- [ ] State [line 43](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/org-settings/PoliciesTab.tsx:43): `[blockedBranches, setBlockedBranches] = useState<BlockedBranch[]>([])`
- [ ] State [line 44](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/org-settings/PoliciesTab.tsx:44): `[blockedMessage, setBlockedMessage] = useState("")`
- [ ] UI [line 121](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/org-settings/PoliciesTab.tsx:121): `<Dialog open={blockedDialog} onOpenChange={setBlockedDialog} title={t("Cannot remove policy")} className="max-w-lg" >`

<a id="src-components-org-settings-socialtab-tsx"></a>

### src/components/org-settings/SocialTab.tsx

- [ ] State [line 22](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/org-settings/SocialTab.tsx:22): `[form, setForm] = useState({ instagram: org.instagram ?? "", facebook: org.facebook ?? "", twitter: org.twitter ?? "", })`

<a id="src-components-org-settings-stripetaxsetup-tsx"></a>

### src/components/org-settings/StripeTaxSetup.tsx

- [ ] State [line 27](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/org-settings/StripeTaxSetup.tsx:27): `[address, setAddress] = useState(emptyAddress)`
- [ ] State [line 28](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/org-settings/StripeTaxSetup.tsx:28): `[addressDirty, setAddressDirty] = useState(false)`
- [ ] State [line 29](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/org-settings/StripeTaxSetup.tsx:29): `[registrationState, setRegistrationState] = useState("")`
- [ ] State [line 30](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/org-settings/StripeTaxSetup.tsx:30): `[confirmed, setConfirmed] = useState(false)`
- [ ] State [line 31](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/org-settings/StripeTaxSetup.tsx:31): `[endingRegistration, setEndingRegistration] = useState<StripeStatus["tax"]["active_registrations"][number] &#124; null>(null)`
- [ ] State [line 32](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/org-settings/StripeTaxSetup.tsx:32): `[endReason, setEndReason] = useState("")`
- [ ] State [line 33](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/org-settings/StripeTaxSetup.tsx:33): `[endConfirmed, setEndConfirmed] = useState(false)`
- [ ] UI [line 125](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/org-settings/StripeTaxSetup.tsx:125): `<Select value="" onValueChange={copyBranch} placeholder={t("Choose a complete branch address")} options={completeBranches.map((branch) => ({ label: branch.name, value: branch.id }))} />`
- [ ] UI [line 152](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/org-settings/StripeTaxSetup.tsx:152): `<Select value={registrationState} onValueChange={setRegistrationState} options={US_STATES.filter((state) => !registeredStates.has(state)).map((state) => ({ label: state, value: state }))} />`
- [ ] UI [line 162](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/org-settings/StripeTaxSetup.tsx:162): `<Dialog open={Boolean(endingRegistration)} onOpenChange={(open) => { if (!open && !endRegistration.isPending) closeEndDialog(); }} title={t("End {{state}} registration?", {state:endingRegistration?.state ?? endingRegistration?.country ?? t("Tax")})} description={t("Stripe keeps the registration record but stops using it for tax calculations after it expires.")}>`

<a id="src-components-org-settings-translationstab-tsx"></a>

### src/components/org-settings/TranslationsTab.tsx

- [ ] State [line 57](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/org-settings/TranslationsTab.tsx:57): `[editing, setEditing] = useState(false)`
- [ ] State [line 58](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/org-settings/TranslationsTab.tsx:58): `[text, setText] = useState(item.translated_text ?? "")`
- [ ] State [line 130](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/org-settings/TranslationsTab.tsx:130): `[entityType, setEntityType] = useState<EntityFilter>("all")`
- [ ] State [line 131](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/org-settings/TranslationsTab.tsx:131): `[targetLocale, setTargetLocale] = useState("")`
- [ ] State [line 132](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/org-settings/TranslationsTab.tsx:132): `[status, setStatus] = useState("")`
- [ ] State [line 133](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/org-settings/TranslationsTab.tsx:133): `[page, setPage] = useState(1)`
- [ ] State [line 134](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/org-settings/TranslationsTab.tsx:134): `[pendingSourceLocale, setPendingSourceLocale] = useState<"en" &#124; "ru" &#124; "es" &#124; null>(null)`
- [ ] UI [line 219](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/org-settings/TranslationsTab.tsx:219): `<TabBar className="mt-5" tabs={entityTabs.map((tab) => ({ ...tab, label: t(tab.label) }))} value={entityType} onChange={(value) => { setEntityType(value); setPage(1); }} layoutId="translation-entity-filter" ariaLabel={t("Translation content type")} />`
- [ ] UI [line 233](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/org-settings/TranslationsTab.tsx:233): `<Select value={query.data.source_locale} onValueChange={(language) => { const nextLanguage = language as "en" &#124; "ru" &#124; "es"; if (nextLanguage !== query.data?.source_locale) setPendingSourceLocale(nextLanguage); }} options={Object.entries(localeLabels).map(([value, label]) => ({ value, label }))} translatedValues={["en", "ru", "es"]} />`
- [ ] UI [line 245](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/org-settings/TranslationsTab.tsx:245): `<Select value={targetLocale &#124;&#124; "all"} onValueChange={(value) => { setTargetLocale(value === "all" ? "" : value); setPage(1); }} options={[{ value: "all", label: "All languages" }, { value: "en", label: "English" }, { value: "ru", label: "Russian" }, { value: "es", label: "Spanish" }]} translatedValues={["all", "en", "ru", "es"]} />`
- [ ] UI [line 246](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/org-settings/TranslationsTab.tsx:246): `<Select value={status &#124;&#124; "all"} onValueChange={(value) => { setStatus(value === "all" ? "" : value); setPage(1); }} options={[{ value: "all", label: "All statuses" }, { value: "PENDING", label: "Pending" }, { value: "MACHINE", label: "AI translated" }, { value: "MANUAL", label: "Manually edited" }, { value: "STALE", label: "Source changed" }, { value: "FAILED", label: "Failed" }]} translatedValues={["all", "PENDING", "MACHINE", "MANUAL", "STALE", "FAILED"]} />`
- [ ] UI [line 268](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/org-settings/TranslationsTab.tsx:268): `<Dialog open={Boolean(pendingSourceLocale)} onOpenChange={(open) => { if (!open && !updateLanguage.isPending) setPendingSourceLocale(null); }} title={t("Change primary content language?")} description={t("This changes the source language for all customer-facing business content.")} >`

<a id="src-components-payments-customerpaymentpolicyeditor-tsx"></a>

### src/components/payments/CustomerPaymentPolicyEditor.tsx

- [ ] UI [line 62](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/payments/CustomerPaymentPolicyEditor.tsx:62): `<Select translatedValues={["BOOK_ONLY", "CUSTOMER_CHOICE", "PAY_LATER", "DEPOSIT_REQUIRED", "FULL_PREPAYMENT"]} value={value.mode} onValueChange={(next) => updateMode(next as CustomerPaymentPolicy["mode"])} options={modeOptions} />`
- [ ] UI [line 68](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/payments/CustomerPaymentPolicyEditor.tsx:68): `<Select translatedValues={["AFTER_BOOKING", "BEFORE_APPOINTMENT", "AFTER_COMPLETION"]} value={value.pay_later_due ?? "AFTER_BOOKING"} onValueChange={(next) => onChange({ ...value, pay_later_due: next as CustomerPaymentPolicy["pay_later_due"] })} options={dueOptions} />`
- [ ] UI [line 75](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/payments/CustomerPaymentPolicyEditor.tsx:75): `<Select translatedValues={["FIXED", "PERCENT"]} value={value.deposit.type} onValueChange={(next) => onChange({ ...value, deposit: { ...value.deposit!, type: next as "FIXED" &#124; "PERCENT", value: 2500 } })} options={depositOptions} />`
- [ ] UI [line 86](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/payments/CustomerPaymentPolicyEditor.tsx:86): `<Select translatedValues={["FOLLOW_CANCELLATION_POLICY", "REFUNDABLE", "NON_REFUNDABLE"]} value={value.deposit.refund_policy} onValueChange={(next) => onChange({ ...value, deposit: { ...value.deposit!, refund_policy: next as DepositRefundPolicy } })} options={depositRefundOptions} />`
- [ ] UI [line 102](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/payments/CustomerPaymentPolicyEditor.tsx:102): `<Select translatedValues={["NONE", "CARD_ON_FILE_REQUIRED"]} value={value.booking_guarantee ?? "NONE"} onValueChange={(next) => onChange({ ...value, booking_guarantee: next as CustomerPaymentPolicy["booking_guarantee"] })} options={guaranteeOptions} />`

<a id="src-components-payments-stripereconciliationpanel-tsx"></a>

### src/components/payments/StripeReconciliationPanel.tsx

- [ ] State [line 17](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/payments/StripeReconciliationPanel.tsx:17): `[eventId, setEventId] = useState<string &#124; null>(null)`
- [ ] State [line 18](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/payments/StripeReconciliationPanel.tsx:18): `[refundEventId, setRefundEventId] = useState<string &#124; null>(null)`
- [ ] State [line 19](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/payments/StripeReconciliationPanel.tsx:19): `[reason, setReason] = useState("")`
- [ ] State [line 20](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/payments/StripeReconciliationPanel.tsx:20): `[tip, setTip] = useState("0.00")`
- [ ] State [line 21](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/payments/StripeReconciliationPanel.tsx:21): `[customerFee, setCustomerFee] = useState("0.00")`
- [ ] UI [line 114](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/payments/StripeReconciliationPanel.tsx:114): `<Dialog open={Boolean(eventId)} onOpenChange={(open) => { if (!open) setEventId(null); }} title={t("Mark as unrelated Stripe activity")} description={t("Use this only after confirming the Stripe item does not belong to a Dation booking. The item stays in the audit history.")}>`
- [ ] UI [line 120](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/payments/StripeReconciliationPanel.tsx:120): `<Dialog open={Boolean(refundEventId)} onOpenChange={(open) => { if (!open) setRefundEventId(null); }} title={t("Reconcile Stripe refund")} description={t("Tell Dation how the refund was divided. The remaining amount is treated as the refunded service payment, including its allocated tax.")}>`

<a id="src-components-reviews-reviewspanel-tsx"></a>

### src/components/reviews/ReviewsPanel.tsx

- [ ] State [line 20](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/reviews/ReviewsPanel.tsx:20): `[page, setPage] = useState(1)`

<a id="src-components-schedule-exceptionssection-tsx"></a>

### src/components/schedule/ExceptionsSection.tsx

- [ ] State [line 42](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/schedule/ExceptionsSection.tsx:42): `[open, setOpen] = useState(false)`
- [ ] State [line 43](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/schedule/ExceptionsSection.tsx:43): `[type, setType] = useState<ExceptionType>("OFF")`
- [ ] State [line 44](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/schedule/ExceptionsSection.tsx:44): `[branchId, setBranchId] = useState("")`
- [ ] State [line 45](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/schedule/ExceptionsSection.tsx:45): `[startDate, setStartDate] = useState("")`
- [ ] State [line 46](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/schedule/ExceptionsSection.tsx:46): `[endDate, setEndDate] = useState("")`
- [ ] State [line 47](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/schedule/ExceptionsSection.tsx:47): `[reason, setReason] = useState("")`
- [ ] State [line 48](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/schedule/ExceptionsSection.tsx:48): `[startTime, setStartTime] = useState("09:00")`
- [ ] State [line 49](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/schedule/ExceptionsSection.tsx:49): `[endTime, setEndTime] = useState("17:00")`
- [ ] State [line 50](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/schedule/ExceptionsSection.tsx:50): `[recurrence, setRecurrence] = useState<ExceptionRecurrence>("NONE")`
- [ ] State [line 51](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/schedule/ExceptionsSection.tsx:51): `[error, setError] = useState("")`
- [ ] State [line 74](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/schedule/ExceptionsSection.tsx:74): `[saving, setSaving] = useState(false)`
- [ ] UI [line 135](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/schedule/ExceptionsSection.tsx:135): `<Select translatedValues={["OFF", "CUSTOM_HOURS"]} value={type} onValueChange={(v) => setType(v as ExceptionType)} options={[ { label: "Day off / vacation", value: "OFF" }, { label: "Custom hours", value: "CUSTOM_HOURS" }, ]} />`
- [ ] UI [line 145](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/schedule/ExceptionsSection.tsx:145): `<Select translatedValues={["NONE", "YEARLY"]} value={recurrence} onValueChange={(v) => setRecurrence(v as ExceptionRecurrence)} options={[ { label: "Doesn't repeat", value: "NONE" }, { label: "Yearly on this date", value: "YEARLY" }, ]} />`
- [ ] UI [line 156](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/schedule/ExceptionsSection.tsx:156): `<Select value={branchId} onValueChange={setBranchId} placeholder="All branches" options={[ { label: "All branches", value: "" }, ...branches.map((b) => ({ label: b.name, value: b.id })), ]} />`
- [ ] UI [line 168](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/schedule/ExceptionsSection.tsx:168): `<DatePicker value={startDate} onChange={setStartDate} min={new Date().toISOString().slice(0, 10)} placeholder="Pick start" />`
- [ ] UI [line 171](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/schedule/ExceptionsSection.tsx:171): `<DatePicker value={endDate} onChange={setEndDate} min={startDate &#124;&#124; undefined} placeholder="Pick end" />`

<a id="src-components-schedule-scheduletab-tsx"></a>

### src/components/schedule/ScheduleTab.tsx

- [ ] State [line 36](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/schedule/ScheduleTab.tsx:36): `[activeBranchState, setActiveBranchState] = useState<string>(() => { const branchParam = readStringParam(searchParams, "branch"); return workerBranches.some((b) => b.id === branchParam) ? branchParam : workerBranches[0]?.id ?? ""; })`

<a id="src-components-schedule-weekeditor-tsx"></a>

### src/components/schedule/WeekEditor.tsx

- [ ] State [line 181](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/schedule/WeekEditor.tsx:181): `[week, setWeek] = useState<Week>(initial)`
- [ ] State [line 182](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/schedule/WeekEditor.tsx:182): `[viewMode, setViewMode] = useState<ViewMode>("list")`
- [ ] State [line 183](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/schedule/WeekEditor.tsx:183): `[copyMenu, setCopyMenu] = useState<number &#124; null>(null)`
- [ ] State [line 184](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/schedule/WeekEditor.tsx:184): `[copyMenuPlacement, setCopyMenuPlacement] = useState<"up" &#124; "down">("down")`
- [ ] State [line 185](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/schedule/WeekEditor.tsx:185): `[validationError, setValidationError] = useState("")`
- [ ] UI [line 489](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/schedule/WeekEditor.tsx:489): `<CopyMenuBtn onClick={() => copyDayTo(d.idx, [1, 2, 3, 4, 5].filter((x) => x !== d.idx))}>`
- [ ] UI [line 492](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/schedule/WeekEditor.tsx:492): `<CopyMenuBtn onClick={() => copyDayTo(d.idx, [0, 6].filter((x) => x !== d.idx))}>`
- [ ] UI [line 495](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/schedule/WeekEditor.tsx:495): `<CopyMenuBtn onClick={() => copyDayTo(d.idx, [0, 1, 2, 3, 4, 5, 6].filter((x) => x !== d.idx))}>`
- [ ] UI [line 502](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/schedule/WeekEditor.tsx:502): `<CopyMenuBtn key={x.idx} onClick={() => copyDayTo(d.idx, [x.idx])}>`
- [ ] State [line 613](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/schedule/WeekEditor.tsx:613): `[visibleMonth, setVisibleMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1))`
- [ ] State [line 614](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/schedule/WeekEditor.tsx:614): `[selectedDate, setSelectedDate] = useState(() => today)`

<a id="src-components-services-photogalleryeditor-tsx"></a>

### src/components/services/PhotoGalleryEditor.tsx

- [ ] State [line 13](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/PhotoGalleryEditor.tsx:13): `[busy,setBusy]=useState(false)`
- [ ] State [line 13](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/PhotoGalleryEditor.tsx:13): `[error,setError]=useState('')`
- [ ] State [line 14](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/PhotoGalleryEditor.tsx:14): `[draft,setDraft]=useState<string[]&#124;null>(null)`
- [ ] State [line 19](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/PhotoGalleryEditor.tsx:19): `[fileOver,setFileOver]=useState(false)`

<a id="src-components-services-serviceaddonstab-tsx"></a>

### src/components/services/ServiceAddonsTab.tsx

- [ ] State [line 81](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServiceAddonsTab.tsx:81): `[settingsTab, setSettingsTab] = useState<SettingsTab>("catalog")`
- [ ] State [line 82](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServiceAddonsTab.tsx:82): `[exceptionKind, setExceptionKind] = useState<ExceptionKind>("branch")`
- [ ] State [line 83](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServiceAddonsTab.tsx:83): `[branchScopeId, setBranchScopeId] = useState(service.branch_services[0]?.branch_id ?? "")`
- [ ] State [line 84](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServiceAddonsTab.tsx:84): `[workerScopeKey, setWorkerScopeKey] = useState("")`
- [ ] State [line 85](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServiceAddonsTab.tsx:85): `[editing, setEditing] = useState<ServiceAddon &#124; "new" &#124; null>(null)`
- [ ] State [line 86](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServiceAddonsTab.tsx:86): `[editorTab, setEditorTab] = useState<"details" &#124; "translations">("details")`
- [ ] State [line 87](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServiceAddonsTab.tsx:87): `[form, setForm] = useState<AddonForm>(() => emptyForm(service.base_currency))`
- [ ] State [line 88](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServiceAddonsTab.tsx:88): `[editorReason, setEditorReason] = useState("")`
- [ ] State [line 89](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServiceAddonsTab.tsx:89): `[editorConfirmed, setEditorConfirmed] = useState(false)`
- [ ] State [line 90](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServiceAddonsTab.tsx:90): `[copyOpen, setCopyOpen] = useState(false)`
- [ ] State [line 91](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServiceAddonsTab.tsx:91): `[sourceServiceId, setSourceServiceId] = useState("")`
- [ ] State [line 92](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServiceAddonsTab.tsx:92): `[selectedCopyIds, setSelectedCopyIds] = useState<string[]>([])`
- [ ] State [line 93](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServiceAddonsTab.tsx:93): `[copyReason, setCopyReason] = useState("")`
- [ ] State [line 94](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServiceAddonsTab.tsx:94): `[copyConfirmed, setCopyConfirmed] = useState(false)`
- [ ] State [line 95](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServiceAddonsTab.tsx:95): `[retiring, setRetiring] = useState<ServiceAddon &#124; null>(null)`
- [ ] State [line 96](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServiceAddonsTab.tsx:96): `[retireReason, setRetireReason] = useState("")`
- [ ] State [line 97](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServiceAddonsTab.tsx:97): `[retireConfirmed, setRetireConfirmed] = useState(false)`
- [ ] State [line 98](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServiceAddonsTab.tsx:98): `[overrideAddon, setOverrideAddon] = useState<ServiceAddon &#124; null>(null)`
- [ ] State [line 99](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServiceAddonsTab.tsx:99): `[overrideReason, setOverrideReason] = useState("")`
- [ ] State [line 100](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServiceAddonsTab.tsx:100): `[overrideConfirmed, setOverrideConfirmed] = useState(false)`
- [ ] State [line 101](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServiceAddonsTab.tsx:101): `[overrideForm, setOverrideForm] = useState<{ availability: string; duration: string; price: number &#124; "" }>({ availability: "inherit", duration: "", price: "", })`
- [ ] UI [line 343](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServiceAddonsTab.tsx:343): `<TabBar tabs={[ { id: "catalog", label: translate("Add-ons"), icon: Puzzle }, { id: "exceptions", label: translate("Availability"), icon: SlidersHorizontal }, ]} value={settingsTab} onChange={setSettingsTab} layoutId="service-addon-settings" ariaLabel={translate("Add-on settings")} />`
- [ ] UI [line 415](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServiceAddonsTab.tsx:415): `<Select value={activeBranchId} onValueChange={setBranchScopeId} options={branchOptions} placeholder={translate("Choose branch")} />`
- [ ] UI [line 417](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServiceAddonsTab.tsx:417): `<Select value={activeWorkerKey} onValueChange={setWorkerScopeKey} options={workerOptions} placeholder={translate("Choose worker")} />`
- [ ] UI [line 502](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServiceAddonsTab.tsx:502): `<Dialog open={Boolean(editing)} onOpenChange={(open) => { if (!open && !create.isPending && !update.isPending) { setEditing(null); setEditorReason(""); setEditorConfirmed(false); } }} title={translate(editing === "new" ? "Create add-on" : "Edit add-on")} description={translate("These defaults apply everywhere unless Availability contains a more specific setting.")} animateSize className={editing !== "new" && editorTab === "translations" ? "max-w-4xl" : undefined} >`
- [ ] UI [line 517](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServiceAddonsTab.tsx:517): `<TabBar tabs={[{ id: "details", label: translate("Details") }, { id: "translations", label: translate("Translations"), icon: Languages }]} value={editorTab} onChange={setEditorTab} layoutId="addon-editor-tab" ariaLabel={translate("Add-on settings")} />`
- [ ] UI [line 549](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServiceAddonsTab.tsx:549): `<Select value={form.taxCode === null ? "inherit" : "custom"} onValueChange={(mode) => setForm((value) => ({ ...value, taxCode: mode === "inherit" ? null : service.stripe_tax_code &#124;&#124; "txcd_20030000" }))} options={[{ value: "inherit", label: translate("Same as service") }, { value: "custom", label: translate("Different tax category") }]} translatedValues={["inherit", "custom"]} />`
- [ ] UI [line 554](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServiceAddonsTab.tsx:554): `<StripeTaxCodeSelect orgId={orgId} value={form.taxCode} onChange={(taxCode) => setForm((value) => ({ ...value, taxCode }))} />`
- [ ] UI [line 577](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServiceAddonsTab.tsx:577): `<Dialog open={Boolean(retiring)} onOpenChange={(open) => { if (!open && !remove.isPending) { setRetiring(null); setRetireReason(""); setRetireConfirmed(false); } }} title={translate("Retire add-on?")} description={retiring ? translate("{{name}} will no longer be available for new bookings.", getLocale(), { name: retiring.name }) : undefined} >`
- [ ] UI [line 631](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServiceAddonsTab.tsx:631): `<Dialog open={copyOpen} onOpenChange={(open) => { if (!open && !copy.isPending) { setCopyOpen(false); setCopyReason(""); setCopyConfirmed(false); } }} title={translate("Copy add-ons")} description={translate("Copies become independent add-ons on this service. Branch and worker settings are not copied. New AI translations are generated for the copies.")} >`
- [ ] UI [line 646](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServiceAddonsTab.tsx:646): `<Select value={sourceServiceId} onValueChange={(value) => { setSourceServiceId(value); setSelectedCopyIds([]); }} placeholder={translate("Choose service")} options={sourceOptions} />`
- [ ] UI [line 698](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServiceAddonsTab.tsx:698): `<Dialog open={Boolean(overrideAddon)} onOpenChange={(open) => { if (!open && !overridePending) { setOverrideAddon(null); setOverrideReason(""); setOverrideConfirmed(false); } }} title={overrideAddon ? translate("Edit {{name}}", getLocale(), { name: overrideAddon.name }) : translate("Edit add-on availability")} description={translate("{{scope}} · Override only the values that should differ from the inherited defaults.", getLocale(), { scope: scopeLabel })} className="sm:max-w-xl" >`
- [ ] UI [line 722](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServiceAddonsTab.tsx:722): `<Select translatedValues={["available", "unavailable"]} value={overrideForm.availability} onValueChange={(availability) => setOverrideForm((value) => ({ ...value, availability }))} options={[ { value: "inherit", label: translate("Inherit · {{availability}}", getLocale(), { availability: translate(inheritedTerms(overrideAddon).available ? "Offered" : "Not offered") }) }, ...(inheritedTerms(overrideAddon).available ? [{ value: "available", label: translate("Offered") }] : []), { value: "unavailable", label: translate("Not offered") }, ]} />`

<a id="src-components-services-servicelifecycledialog-tsx"></a>

### src/components/services/ServiceLifecycleDialog.tsx

- [ ] State [line 36](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServiceLifecycleDialog.tsx:36): `[reason, setReason] = useState("")`
- [ ] State [line 37](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServiceLifecycleDialog.tsx:37): `[activationMode, setActivationMode] = useState<ServiceActivationMode>("RESTORE")`
- [ ] UI [line 54](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServiceLifecycleDialog.tsx:54): `<Dialog open={open} onOpenChange={(next) => { if (!busy) onOpenChange(next); }} title={title} description={context} className="max-w-lg" >`

<a id="src-components-services-servicepanel-tsx"></a>

### src/components/services/ServicePanel.tsx

- [ ] State [line 88](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServicePanel.tsx:88): `[form, setForm] = useState(EMPTY)`
- [ ] State [line 89](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServicePanel.tsx:89): `[error, setError] = useState("")`
- [ ] State [line 90](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServicePanel.tsx:90): `[fieldErrors, setFieldErrors] = useState<Record<string, string>>({})`
- [ ] State [line 93](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServicePanel.tsx:93): `[newCatOpen, setNewCatOpen] = useState(false)`
- [ ] State [line 94](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServicePanel.tsx:94): `[newCatName, setNewCatName] = useState("")`
- [ ] State [line 95](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServicePanel.tsx:95): `[newCatIcon, setNewCatIcon] = useState<string>("")`
- [ ] State [line 96](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServicePanel.tsx:96): `[newCatColor, setNewCatColor] = useState<string>("")`
- [ ] State [line 97](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServicePanel.tsx:97): `[bannerFile, setBannerFile] = useState<File &#124; null>(null)`
- [ ] State [line 98](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServicePanel.tsx:98): `[thumbFile, setThumbFile] = useState<File &#124; null>(null)`
- [ ] State [line 99](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServicePanel.tsx:99): `[bannerCleared, setBannerCleared] = useState(false)`
- [ ] State [line 100](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServicePanel.tsx:100): `[thumbCleared, setThumbCleared] = useState(false)`
- [ ] State [line 101](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServicePanel.tsx:101): `[uploading, setUploading] = useState(false)`
- [ ] UI [line 475](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServicePanel.tsx:475): `<Select value={form.category_id} onValueChange={(v) => setForm((p) => ({ ...p, category_id: v }))} placeholder={categoriesQ.isLoading ? "Loading…" : "No category"} options={[ { label: "No category", value: "" }, ...(categoriesQ.data ?? []).map((c) => ({ label: c.name, value: c.id })), ]} />`
- [ ] UI [line 620](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/ServicePanel.tsx:620): `<Select translatedValues={["EXACT", "FROM", "RANGE"]} value={form.price_display_mode} onValueChange={(v) => setForm((p) => ({ ...p, price_display_mode: v as "EXACT" &#124; "FROM" &#124; "RANGE" }))} options={[ { label: "Exact", value: "EXACT" }, { label: "From …", value: "FROM" }, { label: "Range", value: "RANGE" }, ]} />`

<a id="src-components-services-stripetaxcodeselect-tsx"></a>

### src/components/services/StripeTaxCodeSelect.tsx

- [ ] State [line 30](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/StripeTaxCodeSelect.tsx:30): `[open, setOpen] = useState(false)`
- [ ] State [line 31](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/services/StripeTaxCodeSelect.tsx:31): `[search, setSearch] = useState("")`

<a id="src-components-settings-emailchangesection-tsx"></a>

### src/components/settings/EmailChangeSection.tsx

- [ ] State [line 18](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/settings/EmailChangeSection.tsx:18): `[open,setOpen]=useState(false)`
- [ ] State [line 18](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/settings/EmailChangeSection.tsx:18): `[newEmail,setNewEmail]=useState("")`
- [ ] State [line 19](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/settings/EmailChangeSection.tsx:19): `[pending,setPending]=useState<Challenge&#124;null>(null)`
- [ ] State [line 20](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/settings/EmailChangeSection.tsx:20): `[busy,setBusy]=useState(false)`
- [ ] State [line 20](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/settings/EmailChangeSection.tsx:20): `[error,setError]=useState("")`
- [ ] State [line 20](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/settings/EmailChangeSection.tsx:20): `[done,setDone]=useState(false)`
- [ ] UI [line 49](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/settings/EmailChangeSection.tsx:49): `<Dialog open={open} onOpenChange={changeOpen} title={!pending?"Change email address":pending.stage==="old"?"Confirm your current email":"Verify your new email"} description={!pending?"First confirm the request with a code sent to your current email. Then verify the new address with a second code.":'${pending.stage==="old"?"Step 1":"Step 2"} of 2: enter the six-digit code sent to ${pending.email}. Your current email stays active until both steps are complete.'}>`
- [ ] UI [line 50](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/settings/EmailChangeSection.tsx:50): `<OtpInput id="replacement-code" name="code" autoFocus invalid={Boolean(error)} />`

<a id="src-components-settings-phonestab-tsx"></a>

### src/components/settings/PhonesTab.tsx

- [ ] State [line 26](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/settings/PhonesTab.tsx:26): `[adding, setAdding] = useState(false)`
- [ ] State [line 27](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/settings/PhonesTab.tsx:27): `[digits, setDigits] = useState("")`
- [ ] State [line 28](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/settings/PhonesTab.tsx:28): `[addError, setAddError] = useState("")`

<a id="src-components-settings-profiletab-tsx"></a>

### src/components/settings/ProfileTab.tsx

- [ ] State [line 24](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/settings/ProfileTab.tsx:24): `[form, setForm] = useState({ first_name: user?.first_name ?? "", last_name: user?.last_name ?? "" })`
- [ ] State [line 25](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/settings/ProfileTab.tsx:25): `[avatarPreview, setAvatarPreview] = useState<string &#124; null>(null)`
- [ ] State [line 26](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/settings/ProfileTab.tsx:26): `[avatarFile, setAvatarFile] = useState<File &#124; null>(null)`
- [ ] State [line 29](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/settings/ProfileTab.tsx:29): `[saving, setSaving] = useState(false)`

<a id="src-components-settings-securitytab-tsx"></a>

### src/components/settings/SecurityTab.tsx

- [ ] State [line 31](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/settings/SecurityTab.tsx:31): `[saving, setSaving] = useState(false)`
- [ ] State [line 34](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/settings/SecurityTab.tsx:34): `[form, setForm] = useState({ current_password: "", new_password: "", confirm_password: "" })`
- [ ] State [line 35](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/settings/SecurityTab.tsx:35): `[show, setShow] = useState({ current: false, new: false, confirm: false })`
- [ ] State [line 36](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/settings/SecurityTab.tsx:36): `[error, setError] = useState("")`
- [ ] State [line 37](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/settings/SecurityTab.tsx:37): `[confirmSignOut, setConfirmSignOut] = useState(false)`

<a id="src-components-settings-trusteddevices-tsx"></a>

### src/components/settings/TrustedDevices.tsx

- [ ] State [line 13](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/settings/TrustedDevices.tsx:13): `[pending,setPending]=useState<string&#124;null>(null)`
- [ ] State [line 13](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/settings/TrustedDevices.tsx:13): `[busy,setBusy]=useState(false)`
- [ ] State [line 13](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/settings/TrustedDevices.tsx:13): `[error,setError]=useState("")`

<a id="src-components-skeletons-pagepreviews-tsx"></a>

### src/components/skeletons/PagePreviews.tsx

- [ ] UI [line 90](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/skeletons/PagePreviews.tsx:90): `<Tabs count={3} widths={[76, 86, 118]} />`
- [ ] UI [line 126](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/skeletons/PagePreviews.tsx:126): `<Tabs count={4} widths={[70, 82, 138, 78]} />`
- [ ] UI [line 134](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/skeletons/PagePreviews.tsx:134): `<Tabs count={2} widths={[92, 104]} />`
- [ ] UI [line 139](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/skeletons/PagePreviews.tsx:139): `<Tabs count={5} widths={[82, 76, 76, 94, 94]} />`
- [ ] UI [line 158](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/skeletons/PagePreviews.tsx:158): `<Tabs count={7} widths={[52, 128, 52, 62, 66, 62, 94]} />`
- [ ] UI [line 163](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/skeletons/PagePreviews.tsx:163): `<Tabs count={5} widths={[52, 94, 70, 68, 94]} />`
- [ ] UI [line 167](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/skeletons/PagePreviews.tsx:167): `<Tabs count={2} widths={[76, 96]} />`
- [ ] UI [line 195](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/skeletons/PagePreviews.tsx:195): `<Tabs count={7} widths={[58, 62, 48, 58, 62, 72, 78]} />`
- [ ] UI [line 200](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/skeletons/PagePreviews.tsx:200): `<Tabs count={3} widths={[52, 58, 64]} />`
- [ ] UI [line 204](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/skeletons/PagePreviews.tsx:204): `<Tabs count={2} widths={[42, 58]} />`

<a id="src-components-skeletons-pageskeletons-tsx"></a>

### src/components/skeletons/PageSkeletons.tsx

- [ ] URL state [line 130](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/skeletons/PageSkeletons.tsx:130): `new URLSearchParams(search).get("view")`

<a id="src-components-team-branchpicker-tsx"></a>

### src/components/team/BranchPicker.tsx

- [ ] State [line 13](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/team/BranchPicker.tsx:13): `[search,setSearch]=useState("")`

<a id="src-components-team-memberaccessaudit-tsx"></a>

### src/components/team/MemberAccessAudit.tsx

- [ ] State [line 109](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/team/MemberAccessAudit.tsx:109): `[search, setSearch] = useState("")`
- [ ] State [line 110](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/team/MemberAccessAudit.tsx:110): `[filter, setFilter] = useState<AuditCategory>("ALL")`
- [ ] State [line 111](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/team/MemberAccessAudit.tsx:111): `[expanded, setExpanded] = useState<Set<string>>(new Set())`
- [ ] UI [line 145](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/team/MemberAccessAudit.tsx:145): `<Select translatedValues={["ALL", "ACCESS", "ROLE", "BRANCH", "PERMISSION", "STATUS", "INVITE"]} value={filter} onValueChange={(value) => setFilter(value as AuditCategory)} options={[{ label: "All events", value: "ALL" }, { label: "Access updates", value: "ACCESS" }, { label: "Roles", value: "ROLE" }, { label: "Branch scope", value: "BRANCH" }, { label: "Permissions", value: "PERMISSION" }, { label: "Status", value: "STATUS" }, { label: "Invitations", value: "INVITE" }]} />`

<a id="src-components-team-memberpermissionoverrides-tsx"></a>

### src/components/team/MemberPermissionOverrides.tsx

- [ ] State [line 39](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/team/MemberPermissionOverrides.tsx:39): `[values, setValues] = useState<Partial<Record<OrgPermission, OverrideValue>>>({})`
- [ ] State [line 40](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/team/MemberPermissionOverrides.tsx:40): `[collapsed, setCollapsed] = useState<Set<string>>(new Set())`
- [ ] State [line 41](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/team/MemberPermissionOverrides.tsx:41): `[groupsInitialized, setGroupsInitialized] = useState(false)`

<a id="src-components-team-roleaudithistory-tsx"></a>

### src/components/team/RoleAuditHistory.tsx

- [ ] State [line 80](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/team/RoleAuditHistory.tsx:80): `[search, setSearch] = useState("")`
- [ ] State [line 81](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/team/RoleAuditHistory.tsx:81): `[filter, setFilter] = useState<AuditFilter>("ALL")`
- [ ] UI [line 98](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/team/RoleAuditHistory.tsx:98): `<Select translatedValues={["ALL", "LIFECYCLE", "DETAILS", "PERMISSIONS"]} value={filter} onValueChange={(value) => setFilter(value as AuditFilter)} options={[{ label: "All changes", value: "ALL" }, { label: "Lifecycle", value: "LIFECYCLE" }, { label: "Role details", value: "DETAILS" }, { label: "Permissions", value: "PERMISSIONS" }]} />`

<a id="src-components-team-teamcard-tsx"></a>

### src/components/team/TeamCard.tsx

- [ ] UI [line 151](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/team/TeamCard.tsx:151): `<MenuSection label="Staff">`
- [ ] UI [line 152](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/team/TeamCard.tsx:152): `<MenuBtn icon={Pencil} onClick={onEditStaff}>`
- [ ] UI [line 154](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/team/TeamCard.tsx:154): `<MenuBtn icon={Send} onClick={onResendStaff}>`
- [ ] UI [line 157](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/team/TeamCard.tsx:157): `<MenuBtn icon={Send} onClick={onResendStaff}>`
- [ ] UI [line 160](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/team/TeamCard.tsx:160): `<MenuBtn icon={row.staff.is_active ? ToggleRight : ToggleLeft} onClick={onToggleStaff}>`
- [ ] UI [line 164](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/team/TeamCard.tsx:164): `<MenuBtn icon={Trash2} onClick={onRemoveStaff} danger>`
- [ ] UI [line 169](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/team/TeamCard.tsx:169): `<MenuSection label="Worker">`
- [ ] UI [line 170](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/team/TeamCard.tsx:170): `<MenuBtn icon={Pencil} onClick={onEditWorker}>`
- [ ] UI [line 172](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/team/TeamCard.tsx:172): `<MenuBtn icon={Send} onClick={onResendWorker}>`
- [ ] UI [line 175](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/team/TeamCard.tsx:175): `<MenuBtn icon={Send} onClick={onResendWorker}>`
- [ ] UI [line 178](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/team/TeamCard.tsx:178): `<MenuBtn icon={row.worker.is_active ? ToggleRight : ToggleLeft} onClick={onToggleWorker}>`
- [ ] UI [line 182](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/team/TeamCard.tsx:182): `<MenuBtn icon={Trash2} onClick={onRemoveWorker} danger>`

<a id="src-components-team-workerpermissions-tsx"></a>

### src/components/team/WorkerPermissions.tsx

- [ ] State [line 42](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/team/WorkerPermissions.tsx:42): `[selected, setSelected] = useState<WorkerPermission[]>(permissions)`

<a id="src-components-ui-addressautocomplete-tsx"></a>

### src/components/ui/AddressAutocomplete.tsx

- [ ] State [line 22](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/ui/AddressAutocomplete.tsx:22): `[predictions, setPredictions] = useState<AddressPrediction[]>([])`
- [ ] State [line 23](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/ui/AddressAutocomplete.tsx:23): `[open, setOpen] = useState(false)`
- [ ] State [line 24](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/ui/AddressAutocomplete.tsx:24): `[loading, setLoading] = useState(false)`
- [ ] State [line 25](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/ui/AddressAutocomplete.tsx:25): `[highlighted, setHighlighted] = useState(-1)`

<a id="src-components-ui-cancellationtierseditor-tsx"></a>

### src/components/ui/CancellationTiersEditor.tsx

- [ ] State [line 16](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/ui/CancellationTiersEditor.tsx:16): `[rawHours, setRawHours] = useState<Record<number, string>>({})`
- [ ] State [line 17](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/ui/CancellationTiersEditor.tsx:17): `[rawRefund, setRawRefund] = useState<Record<number, string>>({})`

<a id="src-components-ui-datepicker-tsx"></a>

### src/components/ui/DatePicker.tsx

- [ ] State [line 31](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/ui/DatePicker.tsx:31): `[open, setOpen] = useState(false)`
- [ ] UI [line 37](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/ui/DatePicker.tsx:37): `<Popover.Root open={open} onOpenChange={setOpen} modal>`
- [ ] UI [line 38](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/ui/DatePicker.tsx:38): `<Popover.Trigger asChild>`
- [ ] UI [line 59](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/ui/DatePicker.tsx:59): `<Popover.Portal>`
- [ ] UI [line 60](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/ui/DatePicker.tsx:60): `<Popover.Content sideOffset={6} align="start" className="z-[100] rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl p-3 rdp-root" >`

<a id="src-components-ui-dialog-tsx"></a>

### src/components/ui/Dialog.tsx

- [ ] UI [line 22](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/ui/Dialog.tsx:22): `<RadixDialog.Root open={open} onOpenChange={onOpenChange}>`
- [ ] UI [line 25](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/ui/Dialog.tsx:25): `<RadixDialog.Portal forceMount>`
- [ ] UI [line 26](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/ui/Dialog.tsx:26): `<RadixDialog.Overlay asChild forceMount>`
- [ ] UI [line 36](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/ui/Dialog.tsx:36): `<RadixDialog.Content asChild forceMount>`
- [ ] UI [line 55](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/ui/Dialog.tsx:55): `<RadixDialog.Title className="text-base font-bold text-gray-900 dark:text-white">`
- [ ] UI [line 59](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/ui/Dialog.tsx:59): `<RadixDialog.Description className="mt-0.5 text-sm text-gray-500 dark:text-slate-400">`
- [ ] UI [line 64](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/ui/Dialog.tsx:64): `<RadixDialog.Close aria-label={t("Close")} className="text-gray-400 hover:text-gray-600 dark:hover:text-slate-300 transition-colors p-1 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 -mt-1 -mr-1">`

<a id="src-components-ui-numberinput-tsx"></a>

### src/components/ui/NumberInput.tsx

- [ ] State [line 17](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/ui/NumberInput.tsx:17): `[raw, setRaw] = useState(value)`

<a id="src-components-ui-otpinput-tsx"></a>

### src/components/ui/OtpInput.tsx

- [ ] State [line 20](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/ui/OtpInput.tsx:20): `[internal, setInternal] = useState("")`

<a id="src-components-ui-pagination-tsx"></a>

### src/components/ui/Pagination.tsx

- [ ] State [line 49](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/ui/Pagination.tsx:49): `[pageInput, setPageInput] = useState("")`
- [ ] UI [line 134](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/ui/Pagination.tsx:134): `<Select ariaLabel={t("Rows per page")} value={String(pageSize)} disabled={busy} onValueChange={(value) => { if (!busy) onPageSizeChange(Number(value)); }} options={pageSizeOptions.map((size) => ({ label: String(size), value: String(size) }))} />`

<a id="src-components-ui-priceinput-tsx"></a>

### src/components/ui/PriceInput.tsx

- [ ] State [line 35](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/ui/PriceInput.tsx:35): `[raw, setRaw] = useState(valueCents === "" ? "" : (valueCents / 100).toFixed(2))`

<a id="src-components-ui-select-tsx"></a>

### src/components/ui/Select.tsx

- [ ] State [line 23](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/ui/Select.tsx:23): `[open, setOpen] = useState(false)`
- [ ] UI [line 39](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/ui/Select.tsx:39): `<RadixSelect.Root disabled={disabled} open={open} onOpenChange={setOpen} value={value} onValueChange={onValueChange}>`
- [ ] UI [line 40](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/ui/Select.tsx:40): `<RadixSelect.Trigger id={id} aria-label={ariaLabel} aria-invalid={Boolean(error) &#124;&#124; undefined} className={cn( "w-full min-w-0 h-10 flex items-center justify-between gap-2 rounded-xl border px-4 text-sm whitespace-nowrap outline-none transition-all duration-150 text-left shadow-xs", "border-gray-200 bg-white text-gray-900 hover:border-gray-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20", "dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-600 dark:focus:border-brand-400 dark:focus:ring-brand-400/20", "data-[placeholder]:text-gray-400 d … (read source)`
- [ ] UI [line 53](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/ui/Select.tsx:53): `<RadixSelect.Value placeholder={t(placeholder)}>`
- [ ] UI [line 54](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/ui/Select.tsx:54): `<RadixSelect.Icon>`
- [ ] UI [line 59](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/ui/Select.tsx:59): `<RadixSelect.Portal>`
- [ ] UI [line 60](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/ui/Select.tsx:60): `<RadixSelect.Content position="popper" sideOffset={6} className={cn( "z-50 w-[var(--radix-select-trigger-width)] max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-xl border shadow-lg", "bg-white border-gray-200 dark:bg-slate-900 dark:border-slate-700", "animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95" )} >`
- [ ] UI [line 69](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/ui/Select.tsx:69): `<RadixSelect.ScrollUpButton className="flex items-center justify-center py-1 text-gray-400 dark:text-slate-500">`
- [ ] UI [line 73](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/ui/Select.tsx:73): `<RadixSelect.Viewport className="p-1 max-h-[min(15rem,var(--radix-select-content-available-height))]">`
- [ ] UI [line 75](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/ui/Select.tsx:75): `<RadixSelect.Item key={val} ref={node => { if (node) items.current.set(val, node); else items.current.delete(val); }} value={val} className={cn( "relative flex items-center gap-2 px-3 py-2 rounded-xl text-sm whitespace-normal break-words cursor-pointer select-none outline-none", "text-gray-700 dark:text-slate-300", "data-[highlighted]:bg-gray-100 data-[highlighted]:text-gray-900", "dark:data-[highlighted]:bg-slate-800 dark:data-[highlighted]:text-slate-100", "data-[state=checked]:font-medium data-[state=checked]:text-gray-900 dark:data-[state=checked]:text-white" )} >`
- [ ] UI [line 88](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/ui/Select.tsx:88): `<RadixSelect.ItemText>`
- [ ] UI [line 89](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/ui/Select.tsx:89): `<RadixSelect.ItemIndicator className="ml-auto">`
- [ ] UI [line 96](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/ui/Select.tsx:96): `<RadixSelect.ScrollDownButton className="flex items-center justify-center py-1 text-gray-400 dark:text-slate-500">`

<a id="src-components-ui-timepicker-tsx"></a>

### src/components/ui/TimePicker.tsx

- [ ] State [line 69](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/ui/TimePicker.tsx:69): `[open, setOpen] = useState(false)`
- [ ] State [line 70](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/ui/TimePicker.tsx:70): `[display, setDisplay] = useState(to12Display(value))`
- [ ] UI [line 111](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/ui/TimePicker.tsx:111): `<Popover.Root open={open} onOpenChange={setOpen} modal>`
- [ ] UI [line 112](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/ui/TimePicker.tsx:112): `<Popover.Anchor asChild>`
- [ ] UI [line 146](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/ui/TimePicker.tsx:146): `<Popover.Portal>`
- [ ] UI [line 147](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/ui/TimePicker.tsx:147): `<Popover.Content sideOffset={6} align="start" className="z-[100] rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl p-2" >`

<a id="src-components-ui-toast-tsx"></a>

### src/components/ui/Toast.tsx

- [ ] State [line 35](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/ui/Toast.tsx:35): `[toasts, setToasts] = useState<ToastMessage[]>([])`

<a id="src-components-ui-unsavedchangesdialog-tsx"></a>

### src/components/ui/UnsavedChangesDialog.tsx

- [ ] State [line 10](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/ui/UnsavedChangesDialog.tsx:10): `[request, setRequest] = useState<UnsavedChangesRequest &#124; null>(null)`
- [ ] UI [line 16](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/ui/UnsavedChangesDialog.tsx:16): `<Dialog open={Boolean(request)} onOpenChange={(open) => { if (!open) stay(); }} title={t(request?.title ?? "Leave without saving?")} description={t("This action cannot be undone.")}>`

<a id="src-components-worker-workerappointmentstatusactions-tsx"></a>

### src/components/worker/WorkerAppointmentStatusActions.tsx

- [ ] State [line 28](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/worker/WorkerAppointmentStatusActions.tsx:28): `[noShowOpen, setNoShowOpen] = useState(false)`
- [ ] State [line 29](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/worker/WorkerAppointmentStatusActions.tsx:29): `[arrivalOpen, setArrivalOpen] = useState(false)`
- [ ] State [line 30](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/worker/WorkerAppointmentStatusActions.tsx:30): `[waive, setWaive] = useState(false)`
- [ ] State [line 31](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/worker/WorkerAppointmentStatusActions.tsx:31): `[reason, setReason] = useState("")`
- [ ] State [line 32](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/worker/WorkerAppointmentStatusActions.tsx:32): `[applyFee, setApplyFee] = useState(false)`
- [ ] UI [line 92](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/worker/WorkerAppointmentStatusActions.tsx:92): `<Dialog open={noShowOpen} onOpenChange={(open) => !open && closeNoShow()} title={t("Mark customer as no-show")} description={t("Review the financial outcome before changing the appointment.")}>`
- [ ] UI [line 116](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/worker/WorkerAppointmentStatusActions.tsx:116): `<Dialog open={arrivalOpen} onOpenChange={(open) => !open && closeArrival()} title={t("Customer arrived after no-show")} description={t("Resume this appointment and continue the normal service workflow.")}>`

<a id="src-components-worker-workerpaymentactions-tsx"></a>

### src/components/worker/WorkerPaymentActions.tsx

- [ ] State [line 36](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/worker/WorkerPaymentActions.tsx:36): `[action, setAction] = useState<Action>(null)`
- [ ] State [line 39](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/worker/WorkerPaymentActions.tsx:39): `[pendingRecord, setPendingRecord] = useState<Record<string, unknown> &#124; null>(null)`
- [ ] State [line 42](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/worker/WorkerPaymentActions.tsx:42): `[note, setNote] = useState("")`
- [ ] State [line 43](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/worker/WorkerPaymentActions.tsx:43): `[paid, setPaid] = useState("")`
- [ ] State [line 44](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/worker/WorkerPaymentActions.tsx:44): `[tip, setTip] = useState("0.00")`
- [ ] State [line 45](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/worker/WorkerPaymentActions.tsx:45): `[method, setMethod] = useState<"CASH" &#124; "CARD" &#124; "OTHER">("CASH")`
- [ ] State [line 46](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/worker/WorkerPaymentActions.tsx:46): `[feeMode, setFeeMode] = useState<FeeMode>("NONE")`
- [ ] State [line 47](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/worker/WorkerPaymentActions.tsx:47): `[exactFee, setExactFee] = useState("0.00")`
- [ ] State [line 48](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/worker/WorkerPaymentActions.tsx:48): `[rate, setRate] = useState("0")`
- [ ] State [line 49](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/worker/WorkerPaymentActions.tsx:49): `[fixedFee, setFixedFee] = useState("0.00")`
- [ ] State [line 50](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/worker/WorkerPaymentActions.tsx:50): `[request, setRequest] = useState<PaymentRequest &#124; null>(null)`
- [ ] State [line 51](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/worker/WorkerPaymentActions.tsx:51): `[confirmCancelRequest, setConfirmCancelRequest] = useState(false)`
- [ ] UI [line 224](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/worker/WorkerPaymentActions.tsx:224): `<Dialog open={action === "record"} onOpenChange={(open) => !open && close()} title={t("Record payment")} description={t("Record what the customer paid. Processing fees reduce business earnings, not the customer's paid balance.")}>`
- [ ] UI [line 236](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/worker/WorkerPaymentActions.tsx:236): `<Select value={method} onValueChange={(value) => setMethod(value as typeof method)} options={[{ label: "Cash", value: "CASH" }, { label: "Card — external terminal", value: "CARD" }, { label: "Other", value: "OTHER" }]} translatedValues={["CASH", "CARD", "OTHER"]} />`
- [ ] UI [line 237](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/worker/WorkerPaymentActions.tsx:237): `<Select value={feeMode} onValueChange={(value) => setFeeMode(value as FeeMode)} options={[{ label: "Fee unknown", value: "UNKNOWN" }, { label: "No fee", value: "NONE" }, { label: "Exact fee", value: "EXACT" }, { label: "Percentage + fixed", value: "RATE" }]} translatedValues={["UNKNOWN", "NONE", "EXACT", "RATE"]} />`
- [ ] UI [line 243](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/components/worker/WorkerPaymentActions.tsx:243): `<Dialog open={action === "link"} onOpenChange={(open) => !open && close()} title={t("Collect with payment link")} description={t("Create secure checkout for the remaining balance. Show a QR code or email the link to the customer.")}>`

<a id="src-i18n-tsx"></a>

### src/i18n.tsx

- [ ] State [line 35](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/i18n.tsx:35): `[locale, updateLocale] = useState<Locale>(getLocale)`

<a id="src-pages-auth-forgotpasswordpage-tsx"></a>

### src/pages/auth/ForgotPasswordPage.tsx

- [ ] State [line 18](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/auth/ForgotPasswordPage.tsx:18): `[email,setEmail]=useState(params.get("email")??"")`
- [ ] State [line 19](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/auth/ForgotPasswordPage.tsx:19): `[resendSeconds,setResendSeconds]=useState(0)`
- [ ] State [line 21](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/auth/ForgotPasswordPage.tsx:21): `[challenge,setChallenge]=useState("")`
- [ ] State [line 22](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/auth/ForgotPasswordPage.tsx:22): `[resetToken,setResetToken]=useState("")`
- [ ] State [line 23](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/auth/ForgotPasswordPage.tsx:23): `[code,setCode]=useState("")`
- [ ] State [line 24](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/auth/ForgotPasswordPage.tsx:24): `[busy,setBusy]=useState(false)`
- [ ] State [line 24](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/auth/ForgotPasswordPage.tsx:24): `[done,setDone]=useState(false)`
- [ ] State [line 24](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/auth/ForgotPasswordPage.tsx:24): `[error,setError]=useState("")`
- [ ] State [line 24](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/auth/ForgotPasswordPage.tsx:24): `[show,setShow]=useState(false)`
- [ ] UI [line 50](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/auth/ForgotPasswordPage.tsx:50): `<LanguageMenu/>`
- [ ] UI [line 57](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/auth/ForgotPasswordPage.tsx:57): `<OtpInput id="reset-code" value={code} onChange={setCode} autoFocus invalid={Boolean(error)} ariaLabel={t("Reset code")}/>`

<a id="src-pages-auth-loginpage-tsx"></a>

### src/pages/auth/LoginPage.tsx

- [ ] State [line 38](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/auth/LoginPage.tsx:38): `[trustDevice, setTrustDevice] = useState(false)`
- [ ] State [line 39](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/auth/LoginPage.tsx:39): `[trustAvailable, setTrustAvailable] = useState(false)`
- [ ] State [line 40](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/auth/LoginPage.tsx:40): `[loginChallenge, setLoginChallenge] = useState("")`
- [ ] State [line 41](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/auth/LoginPage.tsx:41): `[loginCode, setLoginCode] = useState("")`
- [ ] State [line 42](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/auth/LoginPage.tsx:42): `[showPassword, setShowPassword] = useState(false)`
- [ ] State [line 43](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/auth/LoginPage.tsx:43): `[form, setForm] = useState({ email: searchParams.get("email") ?? "", password: "", remember_me: false })`
- [ ] State [line 44](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/auth/LoginPage.tsx:44): `[fieldErrors, setFieldErrors] = useState<Record<string, string>>({})`
- [ ] State [line 45](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/auth/LoginPage.tsx:45): `[serverError, setServerError] = useState("")`
- [ ] UI [line 143](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/auth/LoginPage.tsx:143): `<LanguageMenu />`
- [ ] UI [line 220](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/auth/LoginPage.tsx:220): `<OtpInput value={loginCode} onChange={setLoginCode} autoFocus ariaLabel={t("Verification code")} invalid={Boolean(serverError)}/>`

<a id="src-pages-auth-registerpage-tsx"></a>

### src/pages/auth/RegisterPage.tsx

- [ ] State [line 28](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/auth/RegisterPage.tsx:28): `[showPassword, setShowPassword] = useState(false)`
- [ ] State [line 29](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/auth/RegisterPage.tsx:29): `[form, setForm] = useState({ first_name: "", last_name: "", email: searchParams.get("email") ?? "", password: "" })`
- [ ] State [line 30](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/auth/RegisterPage.tsx:30): `[fieldErrors, setFieldErrors] = useState<Record<string, string>>({})`
- [ ] State [line 31](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/auth/RegisterPage.tsx:31): `[serverError, setServerError] = useState("")`
- [ ] UI [line 107](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/auth/RegisterPage.tsx:107): `<LanguageMenu />`

<a id="src-pages-auth-verifyotppage-tsx"></a>

### src/pages/auth/VerifyOtpPage.tsx

- [ ] State [line 35](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/auth/VerifyOtpPage.tsx:35): `[code, setCode] = useState("")`
- [ ] State [line 36](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/auth/VerifyOtpPage.tsx:36): `[serverError, setServerError] = useState("")`
- [ ] State [line 37](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/auth/VerifyOtpPage.tsx:37): `[resendCooldown, setResendCooldown] = useState(0)`
- [ ] UI [line 84](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/auth/VerifyOtpPage.tsx:84): `<LanguageMenu />`
- [ ] UI [line 106](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/auth/VerifyOtpPage.tsx:106): `<OtpInput value={code} onChange={(value) => { setCode(value); setServerError(""); }} onComplete={submit} autoFocus invalid={Boolean(serverError)} className="mx-auto max-w-[328px]" />`

<a id="src-pages-bookings-actioninboxpage-tsx"></a>

### src/pages/bookings/ActionInboxPage.tsx

- [ ] State [line 17](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/ActionInboxPage.tsx:17): `[kind,setKind]=useState("ALL")`
- [ ] State [line 17](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/ActionInboxPage.tsx:17): `[page,setPage]=useState(1)`

<a id="src-pages-bookings-bookingdetailpage-tsx"></a>

### src/pages/bookings/BookingDetailPage.tsx

- [ ] State [line 58](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingDetailPage.tsx:58): `[addExtrasOpen, setAddExtrasOpen] = useState(false)`
- [ ] UI [line 265](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingDetailPage.tsx:265): `<AddBookingAddonsDialog open={addExtrasOpen} onOpenChange={setAddExtrasOpen} orgId={orgId} booking={booking} onUpdated={() => void bookingQuery.refetch()} />`

<a id="src-pages-bookings-bookingrecoverypage-tsx"></a>

### src/pages/bookings/BookingRecoveryPage.tsx

- [ ] State [line 28](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingRecoveryPage.tsx:28): `[open,setOpen]=useState(false)`
- [ ] State [line 28](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingRecoveryPage.tsx:28): `[q,setQ]=useState("")`
- [ ] State [line 28](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingRecoveryPage.tsx:28): `[page,setPage]=useState(1)`
- [ ] UI [line 30](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingRecoveryPage.tsx:30): `<Popover.Root open={open} onOpenChange={setOpen}>`
- [ ] UI [line 30](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingRecoveryPage.tsx:30): `<Popover.Trigger asChild>`
- [ ] UI [line 30](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingRecoveryPage.tsx:30): `<Popover.Portal>`
- [ ] UI [line 30](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingRecoveryPage.tsx:30): `<Popover.Content onKeyDown={e=>{if(e.key==="Enter"&&e.target instanceof HTMLInputElement) e.preventDefault();}} align="start" sideOffset={6} className="z-50 w-[min(90vw,380px)] rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 shadow-lg space-y-3">`
- [ ] State [line 44](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingRecoveryPage.tsx:44): `[branch,setBranch]=useState<Choice&#124;null>(null)`
- [ ] State [line 44](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingRecoveryPage.tsx:44): `[worker,setWorker]=useState<Choice&#124;null>(null)`
- [ ] State [line 44](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingRecoveryPage.tsx:44): `[service,setService]=useState<Choice&#124;null>(null)`
- [ ] State [line 44](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingRecoveryPage.tsx:44): `[customer,setCustomer]=useState<Choice&#124;null>(null)`
- [ ] State [line 44](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingRecoveryPage.tsx:44): `[session,setSession]=useState<Choice&#124;null>(null)`
- [ ] State [line 45](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingRecoveryPage.tsx:45): `[from,setFrom]=useState(today())`
- [ ] State [line 45](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingRecoveryPage.tsx:45): `[through,setThrough]=useState(today())`
- [ ] State [line 45](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingRecoveryPage.tsx:45): `[status,setStatus]=useState("WAITING")`
- [ ] State [line 45](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingRecoveryPage.tsx:45): `[page,setPage]=useState(1)`
- [ ] State [line 46](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingRecoveryPage.tsx:46): `[selected,setSelected]=useState<Affected&#124;null>(null)`
- [ ] State [line 46](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingRecoveryPage.tsx:46): `[slot,setSlot]=useState<Slot&#124;null>(null)`
- [ ] State [line 46](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingRecoveryPage.tsx:46): `[confirmed,setConfirmed]=useState(false)`
- [ ] State [line 47](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingRecoveryPage.tsx:47): `[replacementWorker,setReplacementWorker]=useState("")`
- [ ] State [line 48](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingRecoveryPage.tsx:48): `[message,setMessage]=useState("")`
- [ ] State [line 48](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingRecoveryPage.tsx:48): `[autoOffer,setAutoOffer]=useState(false)`
- [ ] UI [line 79](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingRecoveryPage.tsx:79): `<DatePicker value={from} onChange={v=>{setFrom(v);if(v>through)setThrough(v);}} min={today(branch?.timezone)}/>`
- [ ] UI [line 79](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingRecoveryPage.tsx:79): `<DatePicker value={through} onChange={setThrough} min={from}/>`
- [ ] UI [line 80](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingRecoveryPage.tsx:80): `<DatePicker value={from} min={today(branch?.timezone)} onChange={v=>{setFrom(v);setThrough(v);setSelected(null);setSlot(null);setPage(1);}}/>`
- [ ] UI [line 82](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingRecoveryPage.tsx:82): `<Dialog open onOpenChange={open=>{if(!open&&!move.isPending&&!offer.isPending){setSelected(null);setSlot(null);setConfirmed(false);}}} title={t("Find replacement")} description={'${selected.customer_name_snapshot} · ${selected.service_name_snapshot}'} className="max-w-lg">`
- [ ] UI [line 84](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingRecoveryPage.tsx:84): `<DatePicker value={through} min={today(branch?.timezone)} onChange={v=>{setThrough(v);setReplacementWorker("");setSlot(null);setConfirmed(false);}}/>`
- [ ] UI [line 86](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingRecoveryPage.tsx:86): `<Select id="replacement-worker" value={replacementWorker} placeholder="Choose worker" options={availableWorkers.map(w=>({value:w.id,label:w.name}))} onValueChange={id=>{setReplacementWorker(id);setSlot(null);setConfirmed(false);}}/>`
- [ ] UI [line 87](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingRecoveryPage.tsx:87): `<Select id="replacement-time" initialFocusValue={preferredTime} value={slotAvailable?slot!.starts_at:""} placeholder="Choose an available time" options={workerSlots.map(s=>({value:s.starts_at,label:'${new Intl.DateTimeFormat(locale,{timeStyle:"short",timeZone:selected.branch_timezone_snapshot}).format(new Date(s.starts_at))}${new Date(s.starts_at).getTime()===new Date(selected.starts_at).getTime()?' · ${t("Original time")}':""}'}))} onValueChange={value=>{setSlot(workerSlots.find(s=>s.starts_at===value)??null);setConfirmed(false);}}/>`
- [ ] UI [line 94](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingRecoveryPage.tsx:94): `<Select value={status} onValueChange={v=>{setStatus(v);setPage(1);}} translatedValues={["WAITING","BOOKED","CANCELLED","EXPIRED"]} options={[{value:"WAITING",label:"Waiting"},{value:"BOOKED",label:"Booked"},{value:"CANCELLED",label:"Cancelled"},{value:"EXPIRED",label:"Expired"}]}/>`
- [ ] State [line 98](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingRecoveryPage.tsx:98): `[selected,setSelected]=useState<Choice&#124;null>(null)`

<a id="src-pages-bookings-bookingspage-tsx"></a>

### src/pages/bookings/BookingsPage.tsx

- [ ] State [line 229](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:229): `[exporting, setExporting] = useState(false)`
- [ ] State [line 230](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:230): `[listFiltersOpen, setListFiltersOpen] = useState(false)`
- [ ] State [line 231](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:231): `[createOpen, setCreateOpen] = useState(false)`
- [ ] State [line 232](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:232): `[calendarTarget, setCalendarTarget] = useState<Booking &#124; null>(null)`
- [ ] State [line 233](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:233): `[rescheduleTarget, setRescheduleTarget] = useState<Booking &#124; null>(null)`
- [ ] State [line 234](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:234): `[cancelTarget, setCancelTarget] = useState<Booking &#124; null>(null)`
- [ ] State [line 235](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:235): `[cancelReason, setCancelReason] = useState("")`
- [ ] State [line 236](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:236): `[cancelInitiator, setCancelInitiator] = useState<BookingCancellationInitiator>("BUSINESS_DECISION")`
- [ ] State [line 237](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:237): `[cancelOverrideReason, setCancelOverrideReason] = useState("")`
- [ ] State [line 238](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:238): `[rollbackTarget, setRollbackTarget] = useState<Booking &#124; null>(null)`
- [ ] State [line 239](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:239): `[rollbackReason, setRollbackReason] = useState("")`
- [ ] State [line 240](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:240): `[noShowTarget, setNoShowTarget] = useState<Booking &#124; null>(null)`
- [ ] State [line 241](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:241): `[noShowAction, setNoShowAction] = useState<"APPLY" &#124; "WAIVE">("APPLY")`
- [ ] State [line 242](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:242): `[noShowReason, setNoShowReason] = useState("")`
- [ ] UI [line 537](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:537): `<Select translatedValues={["ALL"]} value={branchId} onValueChange={setBranchId} placeholder="Choose branch" options={[ { label: "All branches", value: "ALL" }, ...branches.map((item) => ({ label: item.name, value: item.id })), ]} />`
- [ ] UI [line 550](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:550): `<DatePicker value={date} onChange={setDate} />`
- [ ] UI [line 555](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:555): `<Select translatedValues={["ALL", "PENDING", "CONFIRMED", "IN_PROGRESS", "COMPLETED", "CANCELLED", "NO_SHOW"]} value={status} onValueChange={(value) => setStatus(value as typeof status)} options={STATUS_OPTIONS} />`
- [ ] UI [line 564](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:564): `<Select translatedValues={["ALL"]} value={calendarWorkerId} onValueChange={setCalendarWorkerId} options={[{ label: "All workers", value: "ALL" }, ...calendarWorkerOptions]} />`
- [ ] UI [line 577](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:577): `<SegmentedControl label={t("Booking display")} value={view} onChange={setView} className="w-full sm:w-auto" options={[{ value: "calendar", label: t("Calendar"), icon: CalendarDays }, { value: "list", label: t("List"), icon: List }]} />`
- [ ] UI [line 636](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:636): `<Select translatedValues={["ALL"]} value={listBranchId} onValueChange={setListBranchId} options={[ { label: "All branches", value: "ALL" }, ...branches.map((item) => ({ label: item.name, value: item.id })), ]} />`
- [ ] UI [line 646](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:646): `<DatePicker value={listFrom} onChange={setListFrom} max={listTo &#124;&#124; undefined} placeholder={t("Any start date")} />`
- [ ] UI [line 654](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:654): `<DatePicker value={listTo} onChange={setListTo} min={listFrom &#124;&#124; undefined} placeholder={t("Any end date")} />`
- [ ] UI [line 662](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:662): `<Select translatedValues={["ALL"]} value={listWorkerId} onValueChange={setListWorkerId} options={[{ label: "All workers", value: "ALL" }, ...listWorkerOptions]} />`
- [ ] UI [line 669](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:669): `<Select translatedValues={["ALL"]} value={listServiceId} onValueChange={setListServiceId} options={[{ label: "All services", value: "ALL" }, ...listServiceOptions]} />`
- [ ] UI [line 685](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:685): `<StatusMultiSelect selected={listStatuses} onToggle={toggleListStatus} onClear={() => setListStatuses([])} />`
- [ ] UI [line 793](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:793): `<CreateBookingDialog open={createOpen &#124;&#124; Boolean(rebookId && rebookQuery.data)} onOpenChange={setCreateDialogOpen} orgId={orgId} branches={branches} initialBranchId={branchId === "ALL" ? (branches[0]?.id ?? "") : branchId} initialDate={date} initialBooking={rebookQuery.data ?? null} onCreated={(created) => { invalidate(); if (rebookId) navigate('/bookings/${created.id}', { replace: true }); }} />`
- [ ] UI [line 806](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:806): `<CalendarBookingDialog booking={calendarTarget} orgId={orgId} busy={busy} onOpenChange={(open) => !open && setCalendarTarget(null)} onUpdated={invalidate} onOpenDetails={(booking) => { setCalendarTarget(null); navigate('/bookings/${booking.id}'); }} onStatus={(booking, next) => statusMutation.mutate({ orgId, bookingId: booking.id, status: next })} onUndoStart={(booking) => { setCalendarTarget(null); setRollbackTarget(booking); setRollbackReason(""); }} />`
- [ ] UI [line 823](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:823): `<RescheduleBookingDialog booking={rescheduleTarget} orgId={orgId} onOpenChange={(open) => !open && setRescheduleTarget(null)} onUpdated={invalidate} />`
- [ ] UI [line 829](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:829): `<Dialog open={Boolean(noShowTarget)} onOpenChange={(open) => { if (!open && !statusMutation.isPending) { setNoShowTarget(null); setNoShowAction("APPLY"); setNoShowReason(""); } }} title={t("Mark as no-show?")} description={t("Choose the fee outcome before changing this appointment. This decision is stored in the audit timeline.")} >`
- [ ] UI [line 984](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:984): `<Dialog open={Boolean(rollbackTarget)} onOpenChange={(open) => !open && setRollbackTarget(null)} title={t("Undo accidental start")} description={t("Return this appointment to confirmed so it can be started at the correct time.")} >`
- [ ] UI [line 1019](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:1019): `<Dialog open={Boolean(cancelTarget)} onOpenChange={(open) => { if (!open) { setCancelTarget(null); setCancelReason(""); setCancelInitiator("BUSINESS_DECISION"); setCancelOverrideReason(""); } }} title={t("Cancel booking")} description={t("The policy result is recorded for audit only. No payment is charged automatically.")} >`
- [ ] UI [line 1034](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:1034): `<Select translatedValues={["CUSTOMER_REQUEST", "BUSINESS_DECISION", "STAFF_OVERRIDE"]} value={cancelInitiator} onValueChange={(value) => { setCancelInitiator(value as BookingCancellationInitiator); setCancelOverrideReason(""); }} options={CANCELLATION_INITIATOR_OPTIONS} />`
- [ ] UI [line 1237](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:1237): `<DropdownMenu.Root>`
- [ ] UI [line 1238](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:1238): `<DropdownMenu.Trigger asChild>`
- [ ] UI [line 1247](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:1247): `<DropdownMenu.Portal>`
- [ ] UI [line 1248](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:1248): `<DropdownMenu.Content align="start" sideOffset={6} className="z-50 w-[var(--radix-dropdown-menu-trigger-width)] min-w-56 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-1 shadow-lg" >`
- [ ] UI [line 1253](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:1253): `<DropdownMenu.Item onSelect={(event) => { event.preventDefault(); onClear(); }} className="flex h-9 cursor-pointer select-none items-center rounded-lg px-2.5 text-sm font-medium text-[var(--text-muted)] outline-none transition-colors data-[highlighted]:bg-[var(--surface-hover)]" >`
- [ ] UI [line 1263](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:1263): `<DropdownMenu.Separator className="my-1 h-px bg-[var(--border)]" />`
- [ ] UI [line 1268](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:1268): `<DropdownMenu.CheckboxItem key={value} checked={checked} onSelect={(event) => event.preventDefault()} onCheckedChange={() => onToggle(value)} className="flex h-9 cursor-pointer select-none items-center gap-2 rounded-lg px-2.5 text-sm font-medium text-[var(--text)] outline-none transition-colors data-[highlighted]:bg-[var(--surface-hover)]" >`
- [ ] UI [line 1405](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:1405): `<DropdownMenu.Root>`
- [ ] UI [line 1406](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:1406): `<DropdownMenu.Trigger asChild>`
- [ ] UI [line 1411](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:1411): `<DropdownMenu.Portal>`
- [ ] UI [line 1412](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:1412): `<DropdownMenu.Content align="end" sideOffset={6} className="z-50 w-52 overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] p-1 shadow-xl" >`
- [ ] UI [line 1461](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:1461): `<DropdownMenu.Item onSelect={onSelect} className={cn( "flex h-9 cursor-pointer select-none items-center gap-2 rounded-md px-2.5 text-sm font-medium outline-none transition-colors", danger ? "text-[var(--danger)] focus:bg-[var(--danger-subtle)]" : "text-[var(--text)] focus:bg-[var(--surface-hover)]", )} >`
- [ ] State [line 1498](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:1498): `[tab, setTab] = useState<CalendarBookingTab>("details")`
- [ ] State [line 1499](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:1499): `[addExtrasOpen, setAddExtrasOpen] = useState(false)`
- [ ] State [line 1500](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:1500): `[displayBooking, setDisplayBooking] = useState<Booking &#124; null>(selectedBooking)`
- [ ] UI [line 1558](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:1558): `<Dialog open={Boolean(selectedBooking)} onOpenChange={onOpenChange} title={booking.customer_name_snapshot} description={booking.service_name_snapshot} className="max-h-[92vh] max-w-3xl overflow-y-auto" >`
- [ ] UI [line 1565](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:1565): `<TabBar tabs={[ { id: "details", label: "Details", icon: CalendarDays }, { id: "reschedule", label: "Reschedule", icon: CalendarSync }, { id: "payment", label: "Payment", icon: CreditCard }, ]} value={tab} onChange={setTab} layoutId="calendar-booking-dialog-tab" ariaLabel="Booking actions" className="-mx-4 mb-5 px-4 sm:-mx-6 sm:px-6" />`
- [ ] UI [line 1814](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:1814): `<AddBookingAddonsDialog open={addExtrasOpen} onOpenChange={setAddExtrasOpen} orgId={orgId} booking={detailQuery.data} onUpdated={() => { void detailQuery.refetch(); onUpdated(); }} />`
- [ ] UI [line 1856](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:1856): `<Dialog open onOpenChange={onOpenChange} title={t("Reschedule booking")} description={'${booking.customer_name_snapshot} - ${booking.service_name_snapshot}'} className="max-h-[92vh] max-w-3xl overflow-y-auto" >`
- [ ] State [line 1890](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:1890): `[workerId, setWorkerId] = useState("")`
- [ ] State [line 1891](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:1891): `[date, setDate] = useState(today)`
- [ ] State [line 1892](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:1892): `[slot, setSlot] = useState<AvailabilitySlot &#124; null>(null)`
- [ ] State [line 1893](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:1893): `[reason, setReason] = useState("")`
- [ ] State [line 1894](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:1894): `[customerConflict, setCustomerConflict] = useState<Record<string, unknown> &#124; null>(null)`
- [ ] State [line 1895](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/BookingsPage.tsx:1895): `[error, setError] = useState("")`

<a id="src-pages-bookings-dayclosurespage-tsx"></a>

### src/pages/bookings/DayClosuresPage.tsx

- [ ] State [line 49](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/DayClosuresPage.tsx:49): `[branch, setBranch] = useState<Choice &#124; null>(null)`
- [ ] State [line 49](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/DayClosuresPage.tsx:49): `[worker, setWorker] = useState<Choice &#124; null>(null)`
- [ ] State [line 50](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/DayClosuresPage.tsx:50): `[date, setDate] = useState("")`
- [ ] State [line 50](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/DayClosuresPage.tsx:50): `[reason, setReason] = useState("")`
- [ ] State [line 50](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/DayClosuresPage.tsx:50): `[confirmed, setConfirmed] = useState(false)`
- [ ] State [line 50](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/DayClosuresPage.tsx:50): `[requestKey, setRequestKey] = useState(() => crypto.randomUUID())`
- [ ] State [line 51](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/DayClosuresPage.tsx:51): `[page, setPage] = useState(1)`
- [ ] State [line 52](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/DayClosuresPage.tsx:52): `[cancelConfirmed, setCancelConfirmed] = useState<string &#124; null>(null)`
- [ ] UI [line 73](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/DayClosuresPage.tsx:73): `<DatePicker value={date} onChange={v => { setDate(v); reset(); }}/>`
- [ ] UI [line 84](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/DayClosuresPage.tsx:84): `<Dialog open={!!cancelling} onOpenChange={open=>{if(!open&&!cancel.isPending)setCancelConfirmed(null);}} title={t("Cancel remaining visits")} description={t("Review before cancelling. This action cannot be undone.")}>`

<a id="src-pages-bookings-recoveryreportpage-tsx"></a>

### src/pages/bookings/RecoveryReportPage.tsx

- [ ] State [line 19](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/RecoveryReportPage.tsx:19): `[days,setDays]=useState("30")`
- [ ] State [line 19](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/RecoveryReportPage.tsx:19): `[branch,setBranch]=useState<Choice&#124;null>(null)`
- [ ] UI [line 22](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/RecoveryReportPage.tsx:22): `<Select value={days} onValueChange={setDays} options={[7,30,90].map(n=>({value:String(n),label:t('Last ${n} days')}))}/>`

<a id="src-pages-bookings-retentionpage-tsx"></a>

### src/pages/bookings/RetentionPage.tsx

- [ ] State [line 21](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/RetentionPage.tsx:21): `[page,setPage]=useState(1)`
- [ ] State [line 21](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/RetentionPage.tsx:21): `[future,setFuture]=useState("false")`
- [ ] State [line 21](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/RetentionPage.tsx:21): `[branch,setBranch]=useState<Choice&#124;null>(null)`
- [ ] UI [line 28](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/RetentionPage.tsx:28): `<Select value={future} onValueChange={v=>{setFuture(v);setPage(1);}} options={[{value:"false",label:t("Needs another booking")},{value:"true",label:t("Already booked")}]} />`
- [ ] State [line 34](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/bookings/RetentionPage.tsx:34): `[days,setDays]=useState(service.rebooking_interval_days?.toString()??"")`

<a id="src-pages-branches-branchespage-tsx"></a>

### src/pages/branches/BranchesPage.tsx

- [ ] State [line 43](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/branches/BranchesPage.tsx:43): `[status, setStatusState] = useState<Status>(() => readEnumParam(searchParams, "status", STATUS_OPTIONS, "all"))`
- [ ] State [line 44](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/branches/BranchesPage.tsx:44): `[page, setPageState] = useState(() => readPageParam(searchParams))`
- [ ] State [line 45](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/branches/BranchesPage.tsx:45): `[searchInput, setSearchInputState] = useState(() => readStringParam(searchParams, "q"))`
- [ ] State [line 47](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/branches/BranchesPage.tsx:47): `[menuOpen, setMenuOpen] = useState<string &#124; null>(null)`
- [ ] State [line 48](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/branches/BranchesPage.tsx:48): `[confirmDelete, setConfirmDelete] = useState<BranchSummary &#124; null>(null)`
- [ ] UI [line 131](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/branches/BranchesPage.tsx:131): `<TabBar className="border-b-0" tabs={STATUS_OPTIONS.map((id) => ({ id, label: t(id[0].toUpperCase() + id.slice(1)) }))} value={status} onChange={setStatus} layoutId="branches-filter" ariaLabel={t("Branch status")} />`

<a id="src-pages-branches-branchformpage-tsx"></a>

### src/pages/branches/BranchFormPage.tsx

- [ ] State [line 104](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/branches/BranchFormPage.tsx:104): `[form, setForm] = useState<FormState>(EMPTY)`
- [ ] State [line 105](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/branches/BranchFormPage.tsx:105): `[tiers, setTiers] = useState<CancellationTier[]>([])`
- [ ] State [line 106](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/branches/BranchFormPage.tsx:106): `[logoUrl, setLogoUrl] = useState<string &#124; null>(null)`
- [ ] State [line 107](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/branches/BranchFormPage.tsx:107): `[logoFile, setLogoFile] = useState<File &#124; null>(null)`
- [ ] State [line 111](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/branches/BranchFormPage.tsx:111): `[baseline, setBaseline] = useState(() => JSON.stringify({ form: EMPTY, tiers: [] }))`
- [ ] UI [line 323](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/branches/BranchFormPage.tsx:323): `<TabBar tabs={[{ id: "info", label: t("Details") }, { id: "policies", label: t("Policies & booking") }, { id: "hours", label: t("Hours") }, ...(canViewWorkers ? [{ id: "workers" as const, label: t("Workers") }] : []), { id: "services", label: t("Services") }, { id: "reviews", label: t("Reviews") }, ...(canManageTax ? [{ id: "translations" as const, label: t("Translations"), icon: Languages }] : [])]} value={tab} onChange={setTab} layoutId="branch-form-tab" ariaLabel={t("Branch settings")} />`
- [ ] UI [line 389](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/branches/BranchFormPage.tsx:389): `<Select translatedValues={["America/New_York", "America/Chicago", "America/Denver", "America/Phoenix", "America/Los_Angeles", "America/Anchorage", "Pacific/Honolulu"]} value={form.timezone} onValueChange={(v) => setForm((p) => ({ ...p, timezone: v }))} options={US_TIMEZONES} />`
- [ ] UI [line 449](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/branches/BranchFormPage.tsx:449): `<Select value={form.state} onValueChange={(v) => setForm((p) => ({ ...p, state: v }))} placeholder="State" options={US_STATES.map((s) => ({ label: s, value: s }))} />`
- [ ] UI [line 576](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/branches/BranchFormPage.tsx:576): `<Select translatedValues={["INHERIT", "ENABLED", "DISABLED"]} value={form.public_booking_enabled_override == null ? "INHERIT" : form.public_booking_enabled_override ? "ENABLED" : "DISABLED"} onValueChange={(value) => setForm((previous) => ({ ...previous, public_booking_enabled_override: value === "INHERIT" ? null : value === "ENABLED" }))} options={[{ value: "INHERIT", label: "Use organization default" }, { value: "ENABLED", label: "Enabled" }, { value: "DISABLED", label: "Disabled" }]} />`

<a id="src-pages-classes-classsessionspage-tsx"></a>

### src/pages/classes/ClassSessionsPage.tsx

- [ ] State [line 105](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:105): `[sessionPage, setSessionPage] = useState(1)`
- [ ] State [line 106](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:106): `[sessionView, setSessionView] = useState<"calendar" &#124; "list">("calendar")`
- [ ] State [line 107](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:107): `[calendarMonth, setCalendarMonth] = useState(() => startOfCalendarMonth())`
- [ ] URL state [line 110](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:110): `searchParams.get("tab")`
- [ ] State [line 112](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:112): `[activeTab, setActiveTabState] = useState<ClassTab>(requestedTab === "programs" &#124;&#124; requestedTab === "schedule" &#124;&#124; requestedTab === "enrollments" ? requestedTab : "sessions")`
- [ ] State [line 119](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:119): `[enrollmentPage, setEnrollmentPage] = useState(1)`
- [ ] State [line 120](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:120): `[form, setForm] = useState({ branch_id: "", service_id: "", lead_worker_id: "", assistant_worker_ids: [] as string[], starts_at: nextStart(), capacity: "8", minimum_attendees: "1", booking_cutoff_minutes: "0", repeat_weekly_count: "1", series_name: "", notes: "" })`
- [ ] State [line 121](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:121): `[scheduleMode, setScheduleMode] = useState<"ONCE" &#124; "DAILY" &#124; "WEEKLY" &#124; "WEEKLY_PATTERN" &#124; "CUSTOM">("ONCE")`
- [ ] State [line 122](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:122): `[scheduleStep, setScheduleStep] = useState<1 &#124; 2 &#124; 3>(1)`
- [ ] State [line 123](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:123): `[customOccurrences, setCustomOccurrences] = useState<string[]>([nextStart()])`
- [ ] State [line 124](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:124): `[weeklyPatternStart, setWeeklyPatternStart] = useState(nextStart().slice(0, 10))`
- [ ] State [line 125](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:125): `[weeklySlots, setWeeklySlots] = useState<WeeklySlot[]>([newWeeklySlot()])`
- [ ] URL state [line 126](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:126): `searchParams.get("session")`
- [ ] State [line 131](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:131): `[sessionCapacity, setSessionCapacity] = useState("")`
- [ ] State [line 132](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:132): `[sessionMinimum, setSessionMinimum] = useState("")`
- [ ] State [line 133](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:133): `[sessionCutoff, setSessionCutoff] = useState("")`
- [ ] State [line 134](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:134): `[customerSearch, setCustomerSearch] = useState("")`
- [ ] State [line 135](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:135): `[enrollmentForm, setEnrollmentForm] = useState({ branch_id: "", service_id: "", series_id: "", customer_id: "", customer_name: "" })`
- [ ] State [line 136](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:136): `[paymentEnrollmentId, setPaymentEnrollmentId] = useState<string &#124; null>(null)`
- [ ] State [line 137](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:137): `[paymentDeadline, setPaymentDeadline] = useState(() => new Date(Date.now()+86400000-new Date().getTimezoneOffset()*60000).toISOString().slice(0,16))`
- [ ] State [line 138](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:138): `[enrollmentPayment, setEnrollmentPayment] = useState({ amount_cents: 0 as number &#124; "", method: "CASH" as "CASH" &#124; "CARD" &#124; "OTHER", note: "" })`
- [ ] State [line 139](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:139): `[refundTarget, setRefundTarget] = useState<{ enrollment_id: string; payment_id: string; max_cents: number; currency: string; sends_to_stripe: boolean; course?: Array<{session_id:string;amount_cents:number}>; pack?: { price: number; total: number; refunded: number; available: number } } &#124; null>(null)`
- [ ] State [line 140](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:140): `[refundSession, setRefundSession] = useState("")`
- [ ] State [line 141](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:141): `[refundVisits, setRefundVisits] = useState(1)`
- [ ] State [line 142](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:142): `[enrollmentRefund, setEnrollmentRefund] = useState({ amount_cents: 0 as number &#124; "", method: "CASH" as "CASH" &#124; "CARD" &#124; "OTHER", reason: "" })`
- [ ] State [line 143](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:143): `[capacityOverride, setCapacityOverride] = useState(false)`
- [ ] State [line 144](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:144): `[enrollmentCapacityOverride, setEnrollmentCapacityOverride] = useState(false)`
- [ ] State [line 146](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:146): `[reserveOpen, setReserveOpen] = useState(false)`
- [ ] State [line 147](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:147): `[reserveCustomer, setReserveCustomer] = useState({ id: "", name: "" })`
- [ ] State [line 148](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:148): `[reserveEnrollmentId, setReserveEnrollmentId] = useState("")`
- [ ] State [line 149](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:149): `[reserveSearch, setReserveSearch] = useState("")`
- [ ] State [line 150](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:150): `[enrollmentAction, setEnrollmentAction] = useState<{ id: string; mode: "COURSE" &#124; "MEMBERSHIP" &#124; "VISIT_PACK"; action: "PAUSE" &#124; "RESUME" &#124; "CANCEL" &#124; "UNDO_CANCEL" } &#124; null>(null)`
- [ ] State [line 151](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:151): `[enrollmentActionReason, setEnrollmentActionReason] = useState("")`
- [ ] State [line 152](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:152): `[cancelAtCycleEnd, setCancelAtCycleEnd] = useState(true)`
- [ ] State [line 153](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:153): `[overrideCommitment, setOverrideCommitment] = useState(false)`
- [ ] State [line 154](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:154): `[lifecycleAction, setLifecycleAction] = useState<{ sessionId: string; mode: "MOVE" &#124; "CANCEL" } &#124; null>(null)`
- [ ] State [line 155](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:155): `[lifecycleForm, setLifecycleForm] = useState({ starts_at: nextStart(), reason: "", custom_message: "", notify_attendees: true })`
- [ ] State [line 156](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:156): `[refundStripePayments, setRefundStripePayments] = useState(true)`
- [ ] State [line 162](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:162): `[programPage, setProgramPage] = useState(1)`
- [ ] State [line 163](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:163): `[programPageSize, setProgramPageSize] = useState(20)`
- [ ] UI [line 387](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:387): `<TabBar value={activeTab} onChange={setActiveTab} layoutId="classes-sections" ariaLabel={t("Class management sections")} tabs={[{ id: "sessions", label: t("Calendar"), icon: CalendarDays }, { id: "programs", label: t("Programs"), icon: UsersRound }, ...(canManageBilling && enrollmentServices.length ? [{ id: "enrollments" as const, label: t("Enrollments"), icon: UsersRound }] : [])]} />`
- [ ] UI [line 404](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:404): `<Select value={form.branch_id} onValueChange={(value) => setForm((current) => ({ ...current, branch_id: value, lead_worker_id: "", assistant_worker_ids: [] }))} options={(branches.data?.items ?? []).map((branch) => ({ value: branch.id, label: branch.name }))} />`
- [ ] UI [line 405](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:405): `<Select value={form.service_id} onValueChange={(value) => { const service = classServices.find((item) => item.id === value); setForm((current) => ({ ...current, service_id: value, lead_worker_id: "", assistant_worker_ids: [], capacity: String(service?.default_capacity ?? 8), repeat_weekly_count: service?.class_billing_mode === "COURSE" ? String(service.class_sessions_per_cycle ?? 1) : current.repeat_weekly_count })); }} options={classServices.map((service) => ({ value: service.id, label: service.name }))} />`
- [ ] UI [line 406](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:406): `<Select value={form.lead_worker_id} onValueChange={(value) => setForm((current) => ({ ...current, lead_worker_id: value, assistant_worker_ids: current.assistant_worker_ids.filter((id) => id !== value) }))} options={eligibleWorkers.map((worker) => ({ value: worker.id, label: '${worker.user.first_name} ${worker.user.last_name}' }))} />`
- [ ] UI [line 409](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:409): `<Select value={scheduleMode} onValueChange={(value) => setScheduleMode(value as typeof scheduleMode)} options={[{ value: "ONCE", label: t("One class") }, { value: "DAILY", label: t("Every day · same time") }, { value: "WEEKLY", label: t("Every week · same day and time") }, { value: "WEEKLY_PATTERN", label: t("Multiple days each week") }, { value: "CUSTOM", label: t("Different dates or times") }]} />`
- [ ] UI [line 412](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:412): `<Select value={String(slot.weekday)} onValueChange={(value) => setWeeklySlots((current) => current.map((item) => item.id === slot.id ? { ...item, weekday: Number(value) } : item))} options={Array.from({ length: 7 }, (_, weekday) => ({ value: String(weekday), label: new Intl.DateTimeFormat(locale, { weekday: "long" }).format(new Date(2024, 0, 7 + weekday)) }))} />`
- [ ] UI [line 433](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:433): `<Select value={enrollmentForm.branch_id} onValueChange={(value) => setEnrollmentForm((current) => ({ ...current, branch_id: value, series_id: "" }))} options={(branches.data?.items ?? []).map((branch) => ({ value: branch.id, label: branch.name }))} />`
- [ ] UI [line 434](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:434): `<Select value={enrollmentForm.service_id} onValueChange={(value) => setEnrollmentForm((current) => ({ ...current, service_id: value, series_id: "" }))} options={enrollmentServices.map((service) => ({ value: service.id, label: '${service.name} · ${service.class_billing_mode === "COURSE" ? t("course") : service.class_billing_mode === "VISIT_PACK" ? t("Visit pack") : t("membership")}' }))} />`
- [ ] UI [line 436](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:436): `<Select value={enrollmentForm.series_id} onValueChange={(value) => setEnrollmentForm((current) => ({ ...current, series_id: value }))} placeholder={enrollmentSeries.length ? t("Choose series") : t("Schedule the complete course first")} options={enrollmentSeries.map((series) => ({ value: series.id, label: series.name }))} />`
- [ ] UI [line 464](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:464): `<SegmentedControl label={t("Calendar display")} value={sessionView} onChange={setSessionView} options={[{ value: "calendar", label: t("Calendar"), icon: CalendarDays }, { value: "list", label: t("List"), icon: List }]} />`
- [ ] UI [line 500](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:500): `<SessionActionsMenu session={session} canUpdate={canUpdate} canCancel={canCancel} onDetails={() => setSelectedSessionId(session.id)} onMove={() => openMove(session)} onCancel={() => openCancel(session)} />`
- [ ] UI [line 506](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:506): `<Dialog open={Boolean(selectedSessionId)} onOpenChange={(open) => { if (!open) setSelectedSessionId(null); }} title={sessionDetail.data?.service_name_snapshot ?? t("Class roster")} description={sessionDetail.data ? '${new Intl.DateTimeFormat(getLocale(), { timeZone: sessionDetail.data.branch.timezone, dateStyle: "medium", timeStyle: "short" }).format(new Date(sessionDetail.data.starts_at))} · ${sessionDetail.data.branch.name}' : t("Loading session…")} className="max-w-3xl">`
- [ ] UI [line 508](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:508): `<SessionActionsMenu session={sessionDetail.data} canUpdate={canUpdate} canCancel={canCancel} onDetails={() => undefined} onMove={() => { setSelectedSessionId(null); openMove(sessionDetail.data); }} onCancel={() => { setSelectedSessionId(null); openCancel(sessionDetail.data); }} hideDetails />`
- [ ] UI [line 517](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:517): `<Dialog open={Boolean(lifecycleAction)} onOpenChange={(open) => { if (!open) setLifecycleAction(null); }} title={lifecycleAction?.mode === "MOVE" ? t("Move one class") : t("Cancel this class")} description={lifecycleSession ? '${lifecycleSession.service_name_snapshot} · ${sessionTimeRange(lifecycleSession.starts_at, lifecycleSession.ends_at, lifecycleSession.branch.timezone)} · ${t("Attendees: {{count}}", { count: lifecycleSession.booked_spots })}' : t("Update this class occurrence.")}>`
- [ ] UI [line 526](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:526): `<Dialog open={reserveOpen} onOpenChange={(open) => { setReserveOpen(open); if (!open) { setReserveCustomer({ id: "", name: "" }); setReserveEnrollmentId(""); setReserveSearch(""); } }} title={t("Reserve attendee")} description={sessionDetail.data ? '${sessionDetail.data.service_name_snapshot} · ${t("Spots available: {{count}}", { count: sessionDetail.data.available_spots })}' : t("Choose an attendee for this class.")}>`
- [ ] UI [line 529](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:529): `<Select disabled={!reservationEnrollmentsReady &#124;&#124; !reservationEnrollments.length &#124;&#124; reserveAttendee.isPending} value={reserveEnrollmentId} onValueChange={setReserveEnrollmentId} placeholder={reservationEnrollmentsReady && !reservationEnrollments.length ? t("No eligible active enrollments") : t("Choose customer enrollment")} options={reservationEnrollments.map((enrollment) => ({ value: enrollment.id, label: '${enrollment.customer.first_name} ${enrollment.customer.last_name ?? ""} · ${enrollment.credits_granted == null ? t("unlimited visits") : t("Visits left: {{count}}", { c … (read source)`
- [ ] UI [line 543](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:543): `<Dialog open={Boolean(paymentEnrollmentId)} onOpenChange={(open) => { if (!open) setPaymentEnrollmentId(null); }} title={t("Record enrollment payment")} description={selectedPaymentEnrollment ? '${selectedPaymentEnrollment.customer.first_name} ${selectedPaymentEnrollment.customer.last_name ?? ""} · ${selectedPaymentEnrollment.service.name}' : t("Record a verified payment received outside Stripe.")}>`
- [ ] UI [line 546](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:546): `<Select value={enrollmentPayment.method} onValueChange={(value) => setEnrollmentPayment((current) => ({ ...current, method: value as typeof current.method }))} options={[{ label: t("Cash"), value: "CASH" }, { label: t("Card recorded manually"), value: "CARD" }, { label: t("Other"), value: "OTHER" }]} />`
- [ ] UI [line 551](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:551): `<Dialog open={Boolean(enrollmentAction)} onOpenChange={(open) => { if (!open) { setEnrollmentAction(null); setEnrollmentActionReason(""); setCancelAtCycleEnd(true); setOverrideCommitment(false); } }} title={t(enrollmentAction?.action === "UNDO_CANCEL" ? "Keep enrollment" : enrollmentAction?.action === "CANCEL" ? "Cancel enrollment" : enrollmentAction?.action === "PAUSE" ? "Pause enrollment" : "Resume enrollment")} description={t("A reason is required and retained in the enrollment audit trail.")}>`
- [ ] UI [line 559](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:559): `<Dialog open={Boolean(refundTarget)} onOpenChange={(open) => { if (!open) setRefundTarget(null); }} title={t("Refund enrollment payment")} description={refundTarget?.sends_to_stripe ? t("Send this refund to the original Stripe payment. The provider result is reconciled automatically.") : t("Record a refund you have already issued to the customer. This action does not send money.")}>`
- [ ] UI [line 561](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:561): `<Select value={refundSession} onValueChange={value=>{setRefundSession(value);const share=refundTarget?.course?.find(a=>a.session_id===value);if(share)setEnrollmentRefund(current=>({...current,amount_cents:Math.min(share.amount_cents,refundTarget!.max_cents)}));}} options={refundTarget!.course!.map((share,index)=>({value:share.session_id,label:'${t("Cancelled course session")} ${index+1} · ${new Intl.NumberFormat(getLocale(),{style:"currency",currency:refundTarget!.currency}).format(share.amount_cents/100)}'}))} />`
- [ ] UI [line 563](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:563): `<Select value={enrollmentRefund.method} onValueChange={(value) => setEnrollmentRefund((current) => ({ ...current, method: value as typeof current.method }))} options={[{ label: t("Cash"), value: "CASH" }, { label: t("Card recorded manually"), value: "CARD" }, { label: t("Other"), value: "OTHER" }]} />`
- [ ] UI [line 589](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:589): `<DropdownMenu.Root>`
- [ ] UI [line 590](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:590): `<DropdownMenu.Trigger asChild>`
- [ ] UI [line 591](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:591): `<DropdownMenu.Portal>`
- [ ] UI [line 592](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:592): `<DropdownMenu.Content align="end" sideOffset={6} collisionPadding={12} className="z-[80] min-w-48 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-raised,var(--surface))] p-1.5 text-sm text-[var(--text)] shadow-xl">`
- [ ] UI [line 593](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:593): `<DropdownMenu.Item onSelect={onDetails} className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 outline-none hover:bg-[var(--surface-muted)] focus:bg-[var(--surface-muted)]">`
- [ ] UI [line 594](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:594): `<DropdownMenu.Item onSelect={onMove} className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 outline-none hover:bg-[var(--surface-muted)] focus:bg-[var(--surface-muted)]">`
- [ ] UI [line 595](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:595): `<DropdownMenu.Item onSelect={onCancel} className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-red-600 outline-none hover:bg-red-50 focus:bg-red-50 dark:text-red-300 dark:hover:bg-red-950/30 dark:focus:bg-red-950/30">`
- [ ] UI [line 596](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/ClassSessionsPage.tsx:596): `<DropdownMenu.Item disabled className="px-3 py-2 text-[var(--text-muted)]">`

<a id="src-pages-classes-enrollmentmaintenance-tsx"></a>

### src/pages/classes/EnrollmentMaintenance.tsx

- [ ] State [line 17](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/EnrollmentMaintenance.tsx:17): `[mode,setMode]=useState<string&#124;null>(null)`
- [ ] State [line 18](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/EnrollmentMaintenance.tsx:18): `[deadline,setDeadline]=useState("")`
- [ ] State [line 19](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/EnrollmentMaintenance.tsx:19): `[reason,setReason]=useState("")`
- [ ] State [line 20](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/EnrollmentMaintenance.tsx:20): `[amount,setAmount]=useState<number&#124;"">("")`
- [ ] State [line 21](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/EnrollmentMaintenance.tsx:21): `[eligible,setEligible]=useState(true)`
- [ ] State [line 22](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/EnrollmentMaintenance.tsx:22): `[revoked,setRevoked]=useState(false)`
- [ ] UI [line 41](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/classes/EnrollmentMaintenance.tsx:41): `<Dialog open onOpenChange={open=>{if(!open&&!mutation.isPending)setMode(null);}} title={t(mode==="deadline"?"Extend payment deadline":"Review cancelled session")}>`

<a id="src-pages-customers-customerdetailpage-tsx"></a>

### src/pages/customers/CustomerDetailPage.tsx

- [ ] State [line 100](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/customers/CustomerDetailPage.tsx:100): `[isEditing, setIsEditing] = useState(false)`
- [ ] State [line 101](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/customers/CustomerDetailPage.tsx:101): `[form, setForm] = useState<EditForm>({ first_name: "", last_name: "", status: "true", notes: "" })`
- [ ] State [line 102](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/customers/CustomerDetailPage.tsx:102): `[emails, setEmails] = useState<ContactDraft[]>([])`
- [ ] State [line 103](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/customers/CustomerDetailPage.tsx:103): `[phones, setPhones] = useState<ContactDraft[]>([])`
- [ ] State [line 104](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/customers/CustomerDetailPage.tsx:104): `[editError, setEditError] = useState("")`
- [ ] UI [line 245](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/customers/CustomerDetailPage.tsx:245): `<TabBar tabs={TABS.map(item => ({ ...item, label: t(item.label) }))} value={tab} onChange={setTab} layoutId="customer-detail-tab" ariaLabel={t("Customer details")} />`
- [ ] UI [line 342](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/customers/CustomerDetailPage.tsx:342): `<Select translatedValues={["true", "false"]} value={form.status} onValueChange={(value) => setForm((p) => ({ ...p, status: value }))} options={[{ label: "Active", value: "true" }, { label: "Inactive", value: "false" }]} />`
- [ ] State [line 568](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/customers/CustomerDetailPage.tsx:568): `[rebookBookingId, setRebookBookingId] = useState<string &#124; null>(null)`
- [ ] State [line 569](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/customers/CustomerDetailPage.tsx:569): `[page, setPage] = useState(1)`
- [ ] State [line 570](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/customers/CustomerDetailPage.tsx:570): `[pageSize, setPageSize] = useState(20)`
- [ ] UI [line 645](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/customers/CustomerDetailPage.tsx:645): `<CreateBookingDialog open={Boolean(rebookBookingId && rebookDetailQ.data)} onOpenChange={(open) => { if (!open) setRebookBookingId(null); }} orgId={orgId} branches={branches} initialBranchId={rebookDetailQ.data?.branch_id ?? branches[0]?.id ?? ""} initialDate={todayISO()} initialBooking={rebookDetailQ.data ?? null} onCreated={() => { setRebookBookingId(null); void bookingsQ.refetch(); }} />`
- [ ] State [line 667](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/customers/CustomerDetailPage.tsx:667): `[confirmRemove, setConfirmRemove] = useState<CustomerCard &#124; null>(null)`
- [ ] State [line 668](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/customers/CustomerDetailPage.tsx:668): `[qrRequest, setQrRequest] = useState<CardSaveRequest &#124; null>(null)`
- [ ] State [line 669](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/customers/CustomerDetailPage.tsx:669): `[sendEmail, setSendEmail] = useState(false)`
- [ ] UI [line 817](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/customers/CustomerDetailPage.tsx:817): `<Dialog open={Boolean(qrRequest)} onOpenChange={(open) => !open && setQrRequest(null)} title={t("Scan to save a card")} description={t("The customer can scan this code or open the secure link. No charge happens.")} className="max-w-sm">`
- [ ] UI [line 835](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/customers/CustomerDetailPage.tsx:835): `<Dialog open={Boolean(confirmRemove)} onOpenChange={(open) => !open && setConfirmRemove(null)} title={t("Remove saved card?")} description={confirmRemove ? t("{{card}} will no longer be available for staff charges.", { card: '${confirmRemove.card_brand} •••• ${confirmRemove.card_last4}' }) : ""} >`

<a id="src-pages-customers-customerspage-tsx"></a>

### src/pages/customers/CustomersPage.tsx

- [ ] State [line 65](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/customers/CustomersPage.tsx:65): `[filter, setFilterState] = useState<Filter>(() => readEnumParam(searchParams, "filter", FILTER_OPTIONS, "all"))`
- [ ] State [line 66](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/customers/CustomersPage.tsx:66): `[page, setPageState] = useState(() => readPageParam(searchParams))`
- [ ] State [line 67](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/customers/CustomersPage.tsx:67): `[pageSize, setPageSizeState] = useState(() => readPageSize(searchParams))`
- [ ] State [line 68](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/customers/CustomersPage.tsx:68): `[searchInput, setSearchInputState] = useState(() => readStringParam(searchParams, "q"))`
- [ ] State [line 71](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/customers/CustomersPage.tsx:71): `[panelOpen, setPanelOpen] = useState(false)`
- [ ] State [line 72](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/customers/CustomersPage.tsx:72): `[editing, setEditing] = useState<CustomerListItem &#124; null>(null)`
- [ ] State [line 73](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/customers/CustomersPage.tsx:73): `[confirmDelete, setConfirmDelete] = useState<CustomerListItem &#124; null>(null)`
- [ ] UI [line 132](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/customers/CustomersPage.tsx:132): `<TabBar className="border-b-0" tabs={FILTER_OPTIONS.map((id) => ({ id, label: t(FILTER_LABEL[id]) }))} value={filter} onChange={setFilter} layoutId="customers-filter" ariaLabel={t("Customer type")} />`

<a id="src-pages-dashboardpage-tsx"></a>

### src/pages/DashboardPage.tsx

- [ ] UI [line 122](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/DashboardPage.tsx:122): `<Popover.Root>`
- [ ] UI [line 123](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/DashboardPage.tsx:123): `<Popover.Trigger asChild>`
- [ ] UI [line 128](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/DashboardPage.tsx:128): `<Popover.Portal>`
- [ ] UI [line 129](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/DashboardPage.tsx:129): `<Popover.Content sideOffset={6} collisionPadding={16} className="z-50 w-64 rounded-md border border-[var(--border)] bg-[var(--surface-raised)] px-3 py-2 text-xs leading-5 text-[var(--text-muted)] shadow-xl">`
- [ ] UI [line 131](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/DashboardPage.tsx:131): `<Popover.Arrow className="fill-[var(--surface-raised)]" />`
- [ ] URL state [line 197](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/DashboardPage.tsx:197): `searchParams.get("tab")`
- [ ] URL state [line 199](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/DashboardPage.tsx:199): `searchParams.get("branch")`
- [ ] UI [line 308](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/DashboardPage.tsx:308): `<TabBar tabs={TABS.filter((item) => canViewBilling &#124;&#124; item.value !== "overview").map((item) => ({ id: item.value, label: t(item.label), icon: item.icon }))} value={tab} onChange={(value) => updateParam({ tab: value === "overview" ? null : value })} layoutId="dashboard-section-indicator" ariaLabel={t("Dashboard sections")} className="min-w-0 border-b-0" />`
- [ ] UI [line 316](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/DashboardPage.tsx:316): `<Select translatedValues={["ALL"]} value={branchId &#124;&#124; "ALL"} onValueChange={(value) => updateParam({ branch: value === "ALL" ? null : value })} options={[{ label: "All branches", value: "ALL" }, ...branches.map((branch) => ({ label: branch.is_active ? branch.name : '${branch.name} (inactive)', value: branch.id }))]} />`
- [ ] UI [line 324](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/DashboardPage.tsx:324): `<SegmentedControl label={t("Range")} value={analyticsRange} onChange={updateRange} className="max-w-full overflow-x-auto" options={(["week", "month", "lifetime", "custom"] as const).map((value) => ({ value, label: t(value === "week" ? "Week" : value === "month" ? "Month" : value === "lifetime" ? "Lifetime" : "Custom") }))} />`
- [ ] UI [line 327](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/DashboardPage.tsx:327): `<DatePicker value={fromDate} onChange={(value) => updateParam({ from: value })} max={toDate &#124;&#124; undefined} placeholder="Start date" />`
- [ ] UI [line 327](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/DashboardPage.tsx:327): `<DatePicker value={toDate} onChange={(value) => updateParam({ to: value })} min={fromDate &#124;&#124; undefined} placeholder="End date" />`
- [ ] UI [line 328](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/DashboardPage.tsx:328): `<Select value={activeCurrency?.currency ?? ""} onValueChange={(value) => updateParam({ currency: value })} options={analytics.data!.currencies.map((item) => ({ label: item.currency, value: item.currency }))} />`
- [ ] UI [line 335](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/DashboardPage.tsx:335): `<SegmentedControl label="Performance period" value={hasPerformanceCustomRange ? null : performancePeriod} onChange={updatePerformancePeriod} options={[{ value: "week", label: "Week" }, { value: "month", label: "Month" }]} />`
- [ ] UI [line 336](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/DashboardPage.tsx:336): `<DatePicker value={performanceFrom} onChange={(value) => updateParam({ performance_from: value, performance_to: performanceTo &#124;&#124; value })} max={performanceTo &#124;&#124; undefined} placeholder="Start date" />`
- [ ] UI [line 337](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/DashboardPage.tsx:337): `<DatePicker value={performanceTo} onChange={(value) => updateParam({ performance_to: value, performance_from: performanceFrom &#124;&#124; value })} min={performanceFrom &#124;&#124; undefined} placeholder="End date" />`

<a id="src-pages-docs-docspage-tsx"></a>

### src/pages/docs/DocsPage.tsx

- [ ] State [line 479](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/docs/DocsPage.tsx:479): `[query, setQuery] = useState("")`
- [ ] State [line 480](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/docs/DocsPage.tsx:480): `[activeId, setActiveId] = useState(SECTIONS[0].id)`

<a id="src-pages-intake-bookingintakepanel-tsx"></a>

### src/pages/intake/BookingIntakePanel.tsx

- [ ] State [line 26](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/intake/BookingIntakePanel.tsx:26): `[open, setOpen] = useState(false)`
- [ ] State [line 27](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/intake/BookingIntakePanel.tsx:27): `[page, setPage] = useState(1)`

<a id="src-pages-intake-intakeformspage-tsx"></a>

### src/pages/intake/IntakeFormsPage.tsx

- [ ] State [line 67](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/intake/IntakeFormsPage.tsx:67): `[page, setPage] = useState(1)`
- [ ] State [line 184](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/intake/IntakeFormsPage.tsx:184): `[title, setTitle] = useState(current?.title ?? data.service.name)`
- [ ] State [line 185](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/intake/IntakeFormsPage.tsx:185): `[description, setDescription] = useState(current?.description ?? "")`
- [ ] State [line 186](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/intake/IntakeFormsPage.tsx:186): `[assignUpcoming, setAssignUpcoming] = useState(false)`
- [ ] State [line 187](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/intake/IntakeFormsPage.tsx:187): `[active, setActive] = useState(current?.active ?? true)`
- [ ] State [line 188](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/intake/IntakeFormsPage.tsx:188): `[fields, setFields] = useState<Field[]>(current?.fields ?? [])`
- [ ] State [line 189](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/intake/IntakeFormsPage.tsx:189): `[historical, setHistorical] = useState<string>("")`
- [ ] UI [line 307](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/intake/IntakeFormsPage.tsx:307): `<Select id={'type-${f.id}'} value={f.type} onValueChange={(v) => change(index, { type: v as Field["type"], options: [] }) } options={[ { value: "TEXT", label: t("Text answer") }, { value: "CHOICE", label: t("Single choice") }, { value: "CONSENT", label: t("Consent checkbox") }, ]} />`
- [ ] UI [line 419](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/intake/IntakeFormsPage.tsx:419): `<Dialog open onOpenChange={open=>{if(!open)setHistorical("");}} title={'${t("Version")} ${preview.revision} · ${preview.title}'} className="max-w-xl">`

<a id="src-pages-invite-customerinvitepage-tsx"></a>

### src/pages/invite/CustomerInvitePage.tsx

- [ ] URL state [line 11](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/invite/CustomerInvitePage.tsx:11): `url.searchParams.has("invite")`

<a id="src-pages-invite-invitepage-tsx"></a>

### src/pages/invite/InvitePage.tsx

- [ ] State [line 33](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/invite/InvitePage.tsx:33): `[legalRequired, setLegalRequired] = useState(false)`
- [ ] State [line 34](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/invite/InvitePage.tsx:34): `[savingLegal, setSavingLegal] = useState(false)`
- [ ] State [line 36](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/invite/InvitePage.tsx:36): `[showDecline, setShowDecline] = useState(false)`
- [ ] State [line 37](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/invite/InvitePage.tsx:37): `[declineReason, setDeclineReason] = useState("")`
- [ ] State [line 38](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/invite/InvitePage.tsx:38): `[error, setError] = useState<string &#124; null>(null)`
- [ ] State [line 39](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/invite/InvitePage.tsx:39): `[done, setDone] = useState<"accepted" &#124; "declined" &#124; null>(null)`

<a id="src-pages-notifications-notificationspage-tsx"></a>

### src/pages/notifications/NotificationsPage.tsx

- [ ] State [line 60](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/notifications/NotificationsPage.tsx:60): `[filter, setFilterState] = useState<Filter>(() => readEnumParam(searchParams, "filter", FILTER_OPTIONS, "all"))`

<a id="src-pages-orgs-createorgpage-tsx"></a>

### src/pages/orgs/CreateOrgPage.tsx

- [ ] State [line 71](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/orgs/CreateOrgPage.tsx:71): `[step, setStep] = useState<Step>(0)`
- [ ] State [line 72](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/orgs/CreateOrgPage.tsx:72): `[form, setForm] = useState({ company_name: "", slug: "", business_field: "", custom_business_field: "", phone: "", website: "", email: "", language: getLocale(), })`
- [ ] State [line 82](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/orgs/CreateOrgPage.tsx:82): `[logoFile, setLogoFile] = useState<File &#124; null>(null)`
- [ ] State [line 83](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/orgs/CreateOrgPage.tsx:83): `[logoPreview, setLogoPreview] = useState<string &#124; null>(null)`
- [ ] State [line 84](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/orgs/CreateOrgPage.tsx:84): `[logoError, setLogoError] = useState("")`
- [ ] State [line 85](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/orgs/CreateOrgPage.tsx:85): `[stepError, setStepError] = useState("")`
- [ ] State [line 86](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/orgs/CreateOrgPage.tsx:86): `[serverError, setServerError] = useState("")`
- [ ] State [line 87](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/orgs/CreateOrgPage.tsx:87): `[isSubmitting, setIsSubmitting] = useState(false)`
- [ ] State [line 89](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/orgs/CreateOrgPage.tsx:89): `[reviewConfirmed, setReviewConfirmed] = useState(false)`
- [ ] State [line 92](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/orgs/CreateOrgPage.tsx:92): `[createdOrganization, setCreatedOrganization] = useState<{ id: string; company_name: string } &#124; null>(null)`
- [ ] State [line 93](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/orgs/CreateOrgPage.tsx:93): `[isLeavingSetup, setIsLeavingSetup] = useState(false)`
- [ ] State [line 94](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/orgs/CreateOrgPage.tsx:94): `[slugStatus, setSlugStatus] = useState<SlugStatus>("idle")`
- [ ] State [line 95](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/orgs/CreateOrgPage.tsx:95): `[slugEdited, setSlugEdited] = useState(false)`
- [ ] UI [line 377](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/orgs/CreateOrgPage.tsx:377): `<Select translatedValues={["Beauty & Wellness", "Barbershop", "Medical & Dental", "Fitness & Gym", "Auto & Mechanic", "Spa & Massage", "Tattoo & Piercing", "Pet Care", "Other"]} value={form.business_field} onValueChange={(value) => setForm((previous) => ({ ...previous, business_field: value, custom_business_field: "" }))} placeholder={t("Select a type...")} options={BUSINESS_FIELDS.map((field) => ({ label: field, value: field }))} />`
- [ ] UI [line 392](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/orgs/CreateOrgPage.tsx:392): `<Select value={form.language} onValueChange={(value) => setForm((previous) => ({ ...previous, language: value as "en" &#124; "ru" &#124; "es" }))} options={[{ value: "en", label: "English" }, { value: "ru", label: "Russian" }, { value: "es", label: "Spanish" }]} translatedValues={["en", "ru", "es"]} />`

<a id="src-pages-orgs-orgsettingspage-tsx"></a>

### src/pages/orgs/OrgSettingsPage.tsx

- [ ] State [line 52](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/orgs/OrgSettingsPage.tsx:52): `[localOrg, setLocalOrg] = useState<OrgSettings &#124; null>(null)`
- [ ] UI [line 76](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/orgs/OrgSettingsPage.tsx:76): `<TabBar tabs={TABS.map(item => ({...item, label:t(item.label)}))} value={tab} onChange={setTab} layoutId="organization-settings-tab" ariaLabel={t("Organization settings")} />`

<a id="src-pages-payments-enrollmentbookings-tsx"></a>

### src/pages/payments/EnrollmentBookings.tsx

- [ ] State [line 32](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/payments/EnrollmentBookings.tsx:32): `[page, setPage] = useState(1)`

<a id="src-pages-payments-transactionspage-tsx"></a>

### src/pages/payments/TransactionsPage.tsx

- [ ] UI [line 100](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/payments/TransactionsPage.tsx:100): `<Select translatedValues={["ALL"]} value={branchId} onValueChange={(v) => set({ branch: v === "ALL" ? null : v })} options={[{ label: "All branches", value: "ALL" }, ...branches.map((b) => ({ label: b.name, value: b.id }))]} />`
- [ ] UI [line 101](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/payments/TransactionsPage.tsx:101): `<Select translatedValues={["ALL", "PAYMENT", "REFUND"]} value={type} onValueChange={(v) => set({ type: v === "ALL" ? null : v })} options={[{ label: "All types", value: "ALL" }, { label: "Payment", value: "PAYMENT" }, { label: "Refund", value: "REFUND" }]} />`
- [ ] UI [line 102](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/payments/TransactionsPage.tsx:102): `<Select translatedValues={["ALL", "SUCCEEDED", "PENDING", "FAILED"]} value={status} onValueChange={(v) => set({ status: v === "ALL" ? null : v })} options={[{ label: "All statuses", value: "ALL" }, { label: "Succeeded", value: "SUCCEEDED" }, { label: "Pending", value: "PENDING" }, { label: "Failed", value: "FAILED" }]} />`
- [ ] UI [line 103](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/payments/TransactionsPage.tsx:103): `<DatePicker value={dateFrom} onChange={(v) => set({ from: v &#124;&#124; null })} max={dateTo &#124;&#124; undefined} placeholder="Any start date" />`
- [ ] UI [line 104](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/payments/TransactionsPage.tsx:104): `<DatePicker value={dateTo} onChange={(v) => set({ to: v &#124;&#124; null })} min={dateFrom &#124;&#124; undefined} placeholder="Any end date" />`
- [ ] State [line 137](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/payments/TransactionsPage.tsx:137): `[expanded, setExpanded] = useState(false)`

<a id="src-pages-payments-workerearningspage-tsx"></a>

### src/pages/payments/WorkerEarningsPage.tsx

- [ ] State [line 37](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/payments/WorkerEarningsPage.tsx:37): `[from, setFrom] = useState(() => format(subDays(new Date(), 29), "yyyy-MM-dd"))`
- [ ] State [line 38](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/payments/WorkerEarningsPage.tsx:38): `[to, setTo] = useState(() => format(new Date(), "yyyy-MM-dd"))`
- [ ] State [line 39](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/payments/WorkerEarningsPage.tsx:39): `[branch, setBranch] = useState<Choice &#124; null>(null)`
- [ ] State [line 40](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/payments/WorkerEarningsPage.tsx:40): `[view, setView] = useState("money")`
- [ ] State [line 42](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/payments/WorkerEarningsPage.tsx:42): `[worker, setWorker] = useState("all")`
- [ ] UI [line 66](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/payments/WorkerEarningsPage.tsx:66): `<DatePicker id="earnings-from" value={from} onChange={v => { setFrom(v); reset(); }} min={format(subDays(parseISO(to),365),"yyyy-MM-dd")} max={to}/>`
- [ ] UI [line 67](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/payments/WorkerEarningsPage.tsx:67): `<DatePicker id="earnings-to" value={to} onChange={v => { setTo(v); reset(); }} min={from} max={format(addDays(parseISO(from),365),"yyyy-MM-dd")}/>`
- [ ] UI [line 68](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/payments/WorkerEarningsPage.tsx:68): `<Select value={branch?.id ?? "all"} onValueChange={id => { const b = report.data?.branches.find(b => b.id === id); setBranch(b ? { id: b.id, label: b.name } : null); reset(); }} options={[{value:"all",label:t("All branches")}, ...(report.data?.branches ?? []).map(b => ({value:b.id,label:b.name}))]}/>`
- [ ] UI [line 69](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/payments/WorkerEarningsPage.tsx:69): `<Select value={worker} onValueChange={setWorker} options={[{ value: "all", label: t("All workers") }, ...options]}/>`
- [ ] UI [line 79](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/payments/WorkerEarningsPage.tsx:79): `<TabBar className="mt-4" tabs={[{id:"money", label:t("Collections and tips")}, {id:"visits", label:t("Visit activity")}]} value={view} onChange={setView} layoutId="earnings-view" ariaLabel={t("Report view")}/>`

<a id="src-pages-profile-setupprofilepage-tsx"></a>

### src/pages/profile/SetupProfilePage.tsx

- [ ] State [line 17](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/profile/SetupProfilePage.tsx:17): `[avatarFile, setAvatarFile] = useState<File &#124; null>(null)`
- [ ] State [line 18](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/profile/SetupProfilePage.tsx:18): `[avatarPreview, setAvatarPreview] = useState<string &#124; null>(null)`
- [ ] State [line 19](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/profile/SetupProfilePage.tsx:19): `[avatarError, setAvatarError] = useState("")`
- [ ] State [line 20](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/profile/SetupProfilePage.tsx:20): `[isSubmitting, setIsSubmitting] = useState(false)`

<a id="src-pages-services-servicecategoriespage-tsx"></a>

### src/pages/services/ServiceCategoriesPage.tsx

- [ ] State [line 54](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServiceCategoriesPage.tsx:54): `[items, setItems] = useState<ServiceCategory[]>([])`
- [ ] State [line 57](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServiceCategoriesPage.tsx:57): `[formOpen, setFormOpen] = useState(false)`
- [ ] State [line 58](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServiceCategoriesPage.tsx:58): `[formTab, setFormTab] = useState<"details" &#124; "translations">("details")`
- [ ] State [line 59](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServiceCategoriesPage.tsx:59): `[form, setForm] = useState<FormState>(EMPTY_FORM)`
- [ ] State [line 60](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServiceCategoriesPage.tsx:60): `[imageFile, setImageFile] = useState<File &#124; null>(null)`
- [ ] State [line 61](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServiceCategoriesPage.tsx:61): `[confirmDelete, setConfirmDelete] = useState<ServiceCategory &#124; null>(null)`
- [ ] State [line 62](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServiceCategoriesPage.tsx:62): `[savingImage, setSavingImage] = useState(false)`
- [ ] UI [line 260](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServiceCategoriesPage.tsx:260): `<Dialog open={formOpen} onOpenChange={open => { if (!saveLock.current) setFormOpen(open); }} animateSize title={isEdit ? "Edit category" : "New category"} description="Category changes affect service filters and client-facing grouping." className={isEdit && formTab === "translations" ? "max-w-4xl" : undefined} >`
- [ ] UI [line 269](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServiceCategoriesPage.tsx:269): `<TabBar tabs={[{ id: "details", label: "Details" }, { id: "translations", label: "Translations", icon: Languages }]} value={formTab} onChange={setFormTab} layoutId="category-form-tab" ariaLabel="Category settings" />`
- [ ] UI [line 331](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServiceCategoriesPage.tsx:331): `<Dialog open={Boolean(confirmDelete)} onOpenChange={(open) => !open && setConfirmDelete(null)} title="Remove category?" description="Services using this category will keep working and move to no category." >`

<a id="src-pages-services-servicecreatepage-tsx"></a>

### src/pages/services/ServiceCreatePage.tsx

- [ ] State [line 38](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServiceCreatePage.tsx:38): `[form, setForm] = useState({ name: "", stripe_tax_code: "txcd_20030000", category_id: "", description: "", booking_type: (isClassProgram ? "CLASS" : "APPOINTMENT") as ServiceBookingType, default_capacity: isClassProgram ? "8" : "", class_billing_mode: "PER_SESSION" as ClassBillingMode, class_sessions_per_cycle: "", class_billing_interval: "MONTH" as ClassBillingInterval, class_minimum_commitment_cycles: "0", class_trial_days: "0", class_allow_proration: false, class_cancellation_notice_hours: "0", class_late_cancel_consumes_credit: true, class_no_show_consumes_credit: true, duration_minutes: " … (read source)`
- [ ] State [line 71](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServiceCreatePage.tsx:71): `[thumbFile, setThumbFile] = useState<File &#124; null>(null)`
- [ ] State [line 72](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServiceCreatePage.tsx:72): `[uploading, setUploading] = useState(false)`
- [ ] UI [line 222](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServiceCreatePage.tsx:222): `<Select value={form.category_id} onValueChange={(v) => setForm((p) => ({ ...p, category_id: v }))} placeholder={categoriesQ.isLoading ? "Loading..." : "No category"} options={[ { label: "No category", value: "" }, ...(categoriesQ.data ?? []).map((c) => ({ label: c.name, value: c.id })), ]} />`
- [ ] UI [line 240](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServiceCreatePage.tsx:240): `<Select value={form.booking_type} onValueChange={(v) => setForm((p) => ({ ...p, booking_type: v as ServiceBookingType, default_capacity: v === "CLASS" ? p.default_capacity &#124;&#124; "8" : "" }))} options={[{ label: "Private appointment", value: "APPOINTMENT" }]} />`
- [ ] UI [line 250](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServiceCreatePage.tsx:250): `<Select value={form.class_billing_mode} onValueChange={(value) => setForm((current) => ({ ...current, class_billing_mode: value as ClassBillingMode, class_sessions_per_cycle: value === "PER_SESSION" ? "" : current.class_sessions_per_cycle, class_billing_interval: value === "MEMBERSHIP" ? current.class_billing_interval : "MONTH" }))} options={[{ label: "Pay for every class", value: "PER_SESSION" }, { label: "Fixed course", value: "COURSE" }, { label: "Visit pack", value: "VISIT_PACK" }, { label: "Recurring membership", value: "MEMBERSHIP" }]} />`
- [ ] UI [line 252](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServiceCreatePage.tsx:252): `<Select value={form.class_billing_interval} onValueChange={(value) => setForm((current) => ({ ...current, class_billing_interval: value as ClassBillingInterval }))} options={[{ label: "Weekly", value: "WEEK" }, { label: "Monthly", value: "MONTH" }]} />`
- [ ] UI [line 261](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServiceCreatePage.tsx:261): `<Select translatedValues={["EXACT", "FROM", "RANGE"]} value={form.price_display_mode} onValueChange={(v) => setForm((p) => ({ ...p, price_display_mode: v as ServicePriceDisplayMode }))} options={[{ label: "Exact", value: "EXACT" }, { label: "From", value: "FROM" }, { label: "Range", value: "RANGE" }]} />`
- [ ] UI [line 272](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServiceCreatePage.tsx:272): `<StripeTaxCodeSelect orgId={orgId} value={form.stripe_tax_code} onChange={(value) => setForm((p) => ({ ...p, stripe_tax_code: value }))} />`
- [ ] UI [line 283](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServiceCreatePage.tsx:283): `<Select translatedValues={["true", "false"]} value={form.is_active} onValueChange={(v) => setForm((p) => ({ ...p, is_active: v }))} options={[{ label: "Active", value: "true" }, { label: "Inactive", value: "false" }]} />`
- [ ] UI [line 284](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServiceCreatePage.tsx:284): `<Select translatedValues={["true", "false"]} value={form.is_public} onValueChange={(v) => setForm((p) => ({ ...p, is_public: v }))} options={[{ label: "Public", value: "true" }, { label: "Private", value: "false" }]} />`

<a id="src-pages-services-servicedetailpage-tsx"></a>

### src/pages/services/ServiceDetailPage.tsx

- [ ] State [line 146](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServiceDetailPage.tsx:146): `[lifecycleOpen, setLifecycleOpen] = useState(false)`
- [ ] UI [line 190](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServiceDetailPage.tsx:190): `<TabBar className="px-4 sm:px-5" tabs={tabs} value={tab} onChange={setTab} layoutId="service-detail-tab" ariaLabel={translate("Service details")} />`
- [ ] UI [line 232](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServiceDetailPage.tsx:232): `<ServiceLifecycleDialog open={lifecycleOpen} action={service.is_active ? "deactivate" : "activate"} serviceName={service.name} busy={lifecycle.isPending} onOpenChange={setLifecycleOpen} onDeactivate={(reason) => lifecycle.mutate({ orgId, serviceId: service.id, is_active: false, reason })} onActivate={(activation_mode) => lifecycle.mutate({ orgId, serviceId: service.id, is_active: true, activation_mode })} onAssign={() => undefined} />`
- [ ] State [line 290](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServiceDetailPage.tsx:290): `[form, setForm] = useState<OverviewForm>(() => makeForm(service))`
- [ ] State [line 291](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServiceDetailPage.tsx:291): `[uploading, setUploading] = useState(false)`
- [ ] UI [line 404](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServiceDetailPage.tsx:404): `<Select value={form.category_id} onValueChange={(v) => setForm((p) => ({ ...p, category_id: v }))} placeholder={translate(categoriesQ.isLoading ? "Loading..." : "No category")} options={[ { label: translate("No category"), value: "" }, ...(categoriesQ.data ?? []).map((c) => ({ label: c.name, value: c.id })), ]} />`
- [ ] UI [line 422](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServiceDetailPage.tsx:422): `<Select value={form.booking_type} onValueChange={(v) => setForm((p) => ({ ...p, booking_type: v as ServiceDetail["booking_type"], default_capacity: v === "CLASS" ? p.default_capacity &#124;&#124; "8" : "" }))} options={[{ label: translate("Private appointment"), value: "APPOINTMENT" }, { label: translate("Group class"), value: "CLASS" }]} />`
- [ ] UI [line 432](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServiceDetailPage.tsx:432): `<Select value={form.class_billing_mode} onValueChange={(value) => setForm((current) => ({ ...current, class_billing_mode: value as OverviewForm["class_billing_mode"], class_sessions_per_cycle: value === "PER_SESSION" ? "" : current.class_sessions_per_cycle }))} options={[{ label: translate("Pay for every class"), value: "PER_SESSION" }, { label: translate("Fixed course"), value: "COURSE" }, { label: translate("Visit pack"), value: "VISIT_PACK" }, { label: translate("Recurring membership"), value: "MEMBERSHIP" }]} />`
- [ ] UI [line 434](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServiceDetailPage.tsx:434): `<Select value={form.class_billing_interval} onValueChange={(value) => setForm((current) => ({ ...current, class_billing_interval: value as OverviewForm["class_billing_interval"] }))} options={[{ label: translate("Weekly"), value: "WEEK" }, { label: translate("Monthly"), value: "MONTH" }]} />`
- [ ] UI [line 443](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServiceDetailPage.tsx:443): `<Select translatedValues={["EXACT", "FROM", "RANGE"]} value={form.price_display_mode} onValueChange={(v) => setForm((p) => ({ ...p, price_display_mode: v as typeof form.price_display_mode }))} options={[{ label: translate("Exact"), value: "EXACT" }, { label: translate("From"), value: "FROM" }, { label: translate("Range"), value: "RANGE" }]} />`
- [ ] UI [line 454](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServiceDetailPage.tsx:454): `<StripeTaxCodeSelect orgId={orgId} value={form.stripe_tax_code} onChange={(value) => setForm((p) => ({ ...p, stripe_tax_code: value }))} />`
- [ ] UI [line 466](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServiceDetailPage.tsx:466): `<Select translatedValues={["true", "false"]} value={form.is_public} onValueChange={(v) => setForm((p) => ({ ...p, is_public: v }))} options={[{ label: translate("Public"), value: "true" }, { label: translate("Private"), value: "false" }]} />`
- [ ] State [line 495](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServiceDetailPage.tsx:495): `[actionTarget, setActionTarget] = useState<BranchSummary &#124; null>(null)`
- [ ] State [line 496](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServiceDetailPage.tsx:496): `[lifecycleTarget, setLifecycleTarget] = useState<{ action: ServiceLifecycleAction; branch: BranchSummary } &#124; null>(null)`
- [ ] State [line 497](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServiceDetailPage.tsx:497): `[actionReason, setActionReason] = useState("")`
- [ ] UI [line 542](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServiceDetailPage.tsx:542): `<Dialog open={Boolean(actionTarget)} onOpenChange={(open) => { if (!open && !update.isPending && !detach.isPending) { setActionTarget(null); setActionReason(""); } }} title={translate("Remove service from branch?")} description={actionTarget ? '${service.name} at ${actionTarget.name}' : undefined} >`
- [ ] UI [line 574](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServiceDetailPage.tsx:574): `<ServiceLifecycleDialog open={Boolean(lifecycleTarget)} action={lifecycleTarget?.action ?? "assign"} serviceName={service.name} scopeName={lifecycleTarget?.branch.name} busy={attach.isPending &#124;&#124; update.isPending} onOpenChange={(open) => { if (!open) setLifecycleTarget(null); }} onDeactivate={(reason) => { if (lifecycleTarget) update.mutate({ orgId, serviceId: service.id, branchId: lifecycleTarget.branch.id, is_active: false, reason, }); }} onActivate={(activation_mode) => { if (lifecycleTarget) update.mutate({ orgId, serviceId: service.id, branchId: lifecycleTarget.branch.id, is_acti … (read source)`

<a id="src-pages-services-servicespage-tsx"></a>

### src/pages/services/ServicesPage.tsx

- [ ] State [line 44](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServicesPage.tsx:44): `[status, setStatusState] = useState<Status>(() => readEnumParam(searchParams, "status", STATUS_OPTIONS, "all"))`
- [ ] State [line 45](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServicesPage.tsx:45): `[page, setPageState] = useState(() => readPageParam(searchParams))`
- [ ] State [line 46](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServicesPage.tsx:46): `[searchInput, setSearchInputState] = useState(() => readStringParam(searchParams, "q"))`
- [ ] State [line 47](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServicesPage.tsx:47): `[categoryState, setCategoryState] = useState(() => readStringParam(searchParams, "category"))`
- [ ] State [line 50](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServicesPage.tsx:50): `[confirmDelete, setConfirmDelete] = useState<ServiceListItem &#124; null>(null)`
- [ ] State [line 51](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServicesPage.tsx:51): `[lifecycleService, setLifecycleService] = useState<ServiceListItem &#124; null>(null)`
- [ ] UI [line 116](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServicesPage.tsx:116): `<TabBar className="border-b-0" tabs={STATUS_OPTIONS.map((id) => ({ id, label: translate(id[0].toUpperCase() + id.slice(1)) }))} value={status} onChange={setStatus} layoutId="services-filter" ariaLabel={translate("Service status")} />`
- [ ] UI [line 119](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServicesPage.tsx:119): `<Select value={category} onValueChange={setCategory} placeholder={translate("Any category")} options={[ { label: translate("Any category"), value: "" }, ...(categoriesQuery.data ?? []).map((c) => ({ label: c.name, value: c.id })), ]} />`
- [ ] UI [line 221](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/services/ServicesPage.tsx:221): `<ServiceLifecycleDialog open={Boolean(lifecycleService)} action={lifecycleService?.is_active ? "deactivate" : "activate"} serviceName={lifecycleService?.name ?? "Service"} busy={toggle.isPending} onOpenChange={(open) => { if (!open) setLifecycleService(null); }} onDeactivate={(reason) => { if (lifecycleService) toggle.mutate({ orgId, serviceId: lifecycleService.id, is_active: false, reason, }); }} onActivate={(activation_mode) => { if (lifecycleService) toggle.mutate({ orgId, serviceId: lifecycleService.id, is_active: true, activation_mode, }); }} onAssign={() => undefined} />`

<a id="src-pages-settings-settingspage-tsx"></a>

### src/pages/settings/SettingsPage.tsx

- [ ] UI [line 34](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/settings/SettingsPage.tsx:34): `<TabBar tabs={TABS} value={tab} onChange={setTab} layoutId="account-settings-tab" ariaLabel="Account settings" />`

<a id="src-pages-team-membereditpage-tsx"></a>

### src/pages/team/MemberEditPage.tsx

- [ ] State [line 46](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/MemberEditPage.tsx:46): `[roleId, setRoleId] = useState("")`
- [ ] State [line 47](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/MemberEditPage.tsx:47): `[branchIds, setBranchIds] = useState<string[]>([])`
- [ ] State [line 48](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/MemberEditPage.tsx:48): `[baseline, setBaseline] = useState("")`
- [ ] State [line 49](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/MemberEditPage.tsx:49): `[confirmOpen, setConfirmOpen] = useState(false)`
- [ ] State [line 50](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/MemberEditPage.tsx:50): `[reason, setReason] = useState("")`
- [ ] State [line 51](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/MemberEditPage.tsx:51): `[tab, setTab] = useState<"configure" &#124; "audit">("configure")`
- [ ] State [line 52](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/MemberEditPage.tsx:52): `[permissionDraft, setPermissionDraft] = useState<MemberPermissionDraft>({ overrides: [], isDirty: false, changedCount: 0 })`
- [ ] State [line 54](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/MemberEditPage.tsx:54): `[permissionResetKey, setPermissionResetKey] = useState(0)`
- [ ] UI [line 206](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/MemberEditPage.tsx:206): `<TabBar tabs={[{ id: "configure", label: "Configure", icon: SlidersHorizontal }, { id: "audit", label: "Audit history", icon: History }]} value={tab} onChange={setTab} layoutId="member-access-tab" ariaLabel="Staff access sections" />`
- [ ] UI [line 235](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/MemberEditPage.tsx:235): `<Select value={roleId} onValueChange={setRoleId} options={roles.map((r) => ({ label: humanizeRole(r.name), value: r.id }))} />`
- [ ] UI [line 255](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/MemberEditPage.tsx:255): `<Dialog open={confirmOpen} onOpenChange={setConfirmOpen} title="Confirm staff access change" description="This action is recorded in the organization audit history.">`

<a id="src-pages-team-rolespermissionspage-tsx"></a>

### src/pages/team/RolesPermissionsPage.tsx

- [ ] State [line 115](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/RolesPermissionsPage.tsx:115): `[draft, setDraft] = useState<Draft &#124; null>(null)`
- [ ] State [line 116](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/RolesPermissionsPage.tsx:116): `[tab, setTab] = useState<"configure" &#124; "audit">("configure")`
- [ ] State [line 117](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/RolesPermissionsPage.tsx:117): `[confirmOpen, setConfirmOpen] = useState(false)`
- [ ] State [line 118](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/RolesPermissionsPage.tsx:118): `[changeReason, setChangeReason] = useState("")`
- [ ] State [line 119](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/RolesPermissionsPage.tsx:119): `[retireOpen, setRetireOpen] = useState(false)`
- [ ] State [line 120](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/RolesPermissionsPage.tsx:120): `[retireReason, setRetireReason] = useState("")`
- [ ] State [line 122](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/RolesPermissionsPage.tsx:122): `[collapsedGroups, setCollapsedGroups] = useState<Set<string>>( () => new Set(GROUPS.slice(1).map((group) => group.title)), )`
- [ ] UI [line 347](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/RolesPermissionsPage.tsx:347): `<TabBar tabs={[ { id: "configure", label: "Configure", icon: SlidersHorizontal }, { id: "audit", label: "Audit history", icon: History }, ]} value={tab} onChange={setTab} layoutId="role-access-tab" ariaLabel="Role sections" />`
- [ ] UI [line 680](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/RolesPermissionsPage.tsx:680): `<Dialog open={confirmOpen} onOpenChange={(open) => { if (!saveRole.isPending && !restoreRole.isPending) { setConfirmOpen(open); if (!open) setChangeReason(""); } }} title={draft?.active ? "Confirm role changes" : "Restore custom role?"} description="This action and its reason are retained in the organization audit history." >`
- [ ] UI [line 725](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/RolesPermissionsPage.tsx:725): `<Dialog open={retireOpen} onOpenChange={setRetireOpen} title="Retire custom role?" description="The role disappears from assignment choices. Its audit history is preserved." >`

<a id="src-pages-team-teaminvitepage-tsx"></a>

### src/pages/team/TeamInvitePage.tsx

- [ ] State [line 37](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/TeamInvitePage.tsx:37): `[email, setEmail] = useState("")`
- [ ] State [line 38](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/TeamInvitePage.tsx:38): `[firstName, setFirstName] = useState("")`
- [ ] State [line 39](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/TeamInvitePage.tsx:39): `[lastName, setLastName] = useState("")`
- [ ] State [line 40](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/TeamInvitePage.tsx:40): `[message, setMessage] = useState("")`
- [ ] State [line 42](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/TeamInvitePage.tsx:42): `[asStaff, setAsStaff] = useState(true)`
- [ ] State [line 43](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/TeamInvitePage.tsx:43): `[roleId, setRoleId] = useState("")`
- [ ] State [line 44](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/TeamInvitePage.tsx:44): `[staffBranchIds, setStaffBranchIds] = useState<string[]>([])`
- [ ] State [line 46](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/TeamInvitePage.tsx:46): `[asWorker, setAsWorker] = useState(false)`
- [ ] State [line 47](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/TeamInvitePage.tsx:47): `[profession, setProfession] = useState("")`
- [ ] State [line 48](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/TeamInvitePage.tsx:48): `[workerBranchIds, setWorkerBranchIds] = useState<string[]>([])`
- [ ] State [line 50](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/TeamInvitePage.tsx:50): `[error, setError] = useState("")`
- [ ] UI [line 153](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/TeamInvitePage.tsx:153): `<Select value={roleId} onValueChange={setRoleId} placeholder="Pick a role…" options={roles.map((r) => ({ label: humanizeRole(r.name), value: r.id }))} />`

<a id="src-pages-team-teampage-tsx"></a>

### src/pages/team/TeamPage.tsx

- [ ] State [line 50](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/TeamPage.tsx:50): `[filter, setFilterState] = useState<Filter>(() => readEnumParam(searchParams, "view", FILTER_OPTIONS, "all"))`
- [ ] State [line 51](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/TeamPage.tsx:51): `[page, setPageState] = useState(() => readPageParam(searchParams))`
- [ ] State [line 52](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/TeamPage.tsx:52): `[searchInput, setSearchInputState] = useState(() => readStringParam(searchParams, "q"))`
- [ ] State [line 54](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/TeamPage.tsx:54): `[roleId, setRoleIdState] = useState(() => readStringParam(searchParams, "role"))`
- [ ] State [line 55](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/TeamPage.tsx:55): `[statusFilter, setStatusFilterState] = useState<Status &#124; "">(() => readEnumParam(searchParams, "status", STATUS_OPTIONS, ""))`
- [ ] State [line 56](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/TeamPage.tsx:56): `[menuOpen, setMenuOpen] = useState<string &#124; null>(null)`
- [ ] State [line 57](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/TeamPage.tsx:57): `[confirmRemove, setConfirmRemove] = useState<{ kind: "staff" &#124; "worker"; id: string; name: string } &#124; null>(null)`
- [ ] UI [line 215](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/TeamPage.tsx:215): `<TabBar className="border-b-0" tabs={(["all", "staff", "workers", "pending"] as const).map((id) => ({ id, label: id[0].toUpperCase() + id.slice(1) }))} value={filter} onChange={setFilter} layoutId="team-filter" ariaLabel="Team type" />`
- [ ] UI [line 227](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/TeamPage.tsx:227): `<Select value={roleId} onValueChange={setRoleId} placeholder="All roles" options={[ { label: "All roles", value: "" }, ...roles.map((r) => ({ label: humanizeRole(r.name), value: r.id })), ]} />`
- [ ] UI [line 240](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/TeamPage.tsx:240): `<Select translatedValues={["active", "inactive", "pending", "declined"]} value={statusFilter} onValueChange={(v) => setStatusFilter(v as Status &#124; "")} placeholder="Any status" options={[ { label: "Any status", value: "" }, { label: "Active", value: "active" }, { label: "Inactive", value: "inactive" }, { label: "Pending", value: "pending" }, { label: "Declined", value: "declined" }, ]} />`

<a id="src-pages-team-workereditpage-tsx"></a>

### src/pages/team/WorkerEditPage.tsx

- [ ] State [line 52](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/WorkerEditPage.tsx:52): `[profession, setProfession] = useState("")`
- [ ] State [line 53](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/WorkerEditPage.tsx:53): `[about, setAbout] = useState("")`
- [ ] State [line 54](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/WorkerEditPage.tsx:54): `[showOnBook, setShowOnBook] = useState(true)`
- [ ] State [line 55](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/WorkerEditPage.tsx:55): `[acceptsTips, setAcceptsTips] = useState(false)`
- [ ] State [line 56](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/WorkerEditPage.tsx:56): `[branchIds, setBranchIds] = useState<string[]>([])`
- [ ] State [line 57](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/WorkerEditPage.tsx:57): `[baseline, setBaseline] = useState("")`
- [ ] UI [line 173](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/team/WorkerEditPage.tsx:173): `<TabBar tabs={[{ id: "profile", label: "Profile" }, { id: "access", label: "Worker access" }, { id: "schedule", label: "Schedule" }, { id: "reviews", label: "Reviews" }, ...(canManageTranslations ? [{ id: "translations" as const, label: "Translations", icon: Languages }] : [])]} value={tab} onChange={setTab} layoutId="worker-edit-tab" ariaLabel="Worker settings" />`

<a id="src-pages-worker-mydaypage-tsx"></a>

### src/pages/worker/MyDayPage.tsx

- [ ] State [line 39](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/worker/MyDayPage.tsx:39): `[search, setSearch] = useState("")`

<a id="src-pages-worker-workerbookingpage-tsx"></a>

### src/pages/worker/WorkerBookingPage.tsx

- [ ] State [line 57](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/worker/WorkerBookingPage.tsx:57): `[search, setSearch] = useState("")`
- [ ] State [line 58](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/worker/WorkerBookingPage.tsx:58): `[page, setPage] = useState(1)`
- [ ] UI [line 111](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/worker/WorkerBookingPage.tsx:111): `<Select id={kind + "-choice"} ariaLabel={label} value={value?.id ?? ""} onValueChange={(id) => { const item = options.find((i) => i.id === id); if (item) onChange(item); }} placeholder={t("Select...")} options={options.map((i) => ({ value: i.id, label: i.label }))} />`
- [ ] State [line 164](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/worker/WorkerBookingPage.tsx:164): `[branch, setBranch] = useState( org.branches.find((b) => b.is_primary) ?? org.branches[0], )`
- [ ] State [line 167](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/worker/WorkerBookingPage.tsx:167): `[channel, setChannel] = useState<BookingChannel>("WALK_IN")`
- [ ] State [line 168](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/worker/WorkerBookingPage.tsx:168): `[date, setDate] = useState(() => bookingDate(branch?.timezone ?? "UTC"))`
- [ ] State [line 169](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/worker/WorkerBookingPage.tsx:169): `[service, setService] = useState<Item &#124; null>(null)`
- [ ] State [line 170](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/worker/WorkerBookingPage.tsx:170): `[customer, setCustomer] = useState<Item &#124; null>(null)`
- [ ] State [line 171](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/worker/WorkerBookingPage.tsx:171): `[slot, setSlot] = useState("")`
- [ ] State [line 172](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/worker/WorkerBookingPage.tsx:172): `[mode, setMode] = useState<"existing" &#124; "new">("existing")`
- [ ] State [line 173](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/worker/WorkerBookingPage.tsx:173): `[outsideHours, setOutsideHours] = useState(false)`
- [ ] State [line 174](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/worker/WorkerBookingPage.tsx:174): `[overrideReason, setOverrideReason] = useState("")`
- [ ] State [line 175](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/worker/WorkerBookingPage.tsx:175): `[first, setFirst] = useState("")`
- [ ] State [line 176](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/worker/WorkerBookingPage.tsx:176): `[last, setLast] = useState("")`
- [ ] State [line 177](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/worker/WorkerBookingPage.tsx:177): `[email, setEmail] = useState("")`
- [ ] State [line 178](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/worker/WorkerBookingPage.tsx:178): `[phone, setPhone] = useState("")`
- [ ] State [line 179](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/worker/WorkerBookingPage.tsx:179): `[notes, setNotes] = useState("")`
- [ ] State [line 180](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/worker/WorkerBookingPage.tsx:180): `[pending, setPending] = useState<OwnBookingPayload &#124; null>(null)`
- [ ] State [line 181](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/worker/WorkerBookingPage.tsx:181): `[resolvedCreated, setResolvedCreated] = useState(false)`
- [ ] State [line 182](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/worker/WorkerBookingPage.tsx:182): `[ready, setReady] = useState(false)`
- [ ] State [line 183](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/worker/WorkerBookingPage.tsx:183): `[attempt, setAttempt] = useState(0)`
- [ ] State [line 184](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/worker/WorkerBookingPage.tsx:184): `[busy, setBusy] = useState(false)`
- [ ] State [line 185](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/worker/WorkerBookingPage.tsx:185): `[error, setError] = useState("")`
- [ ] State [line 186](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/worker/WorkerBookingPage.tsx:186): `[created, setCreated] = useState<OwnBookingCreated &#124; null>(null)`
- [ ] UI [line 343](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/worker/WorkerBookingPage.tsx:343): `<TabBar value={value} onChange={onChange} layoutId={'worker-booking-${items[0].value}'} ariaLabel={t( items[0].value === "WALK_IN" ? "Appointment details" : "Customer", )} tabs={items.map((i) => ({ id: i.value, label: t(i.label) }))} />`
- [ ] UI [line 466](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/worker/WorkerBookingPage.tsx:466): `<Select id="branch" value={branch?.id ?? ""} onValueChange={(id) => { const b = org.branches.find((b) => b.id === id)!; setBranch(b); setOutsideHours(false); setOverrideReason(""); setDate(bookingDate(b.timezone)); setService(null); setCustomer(null); setSlot(""); }} options={org.branches.map((b) => ({ value: b.id, label: b.name, }))} />`
- [ ] UI [line 504](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/worker/WorkerBookingPage.tsx:504): `<DatePicker id="date" value={date} onChange={(v) => { setDate(v); setOutsideHours(false); setOverrideReason(""); setSlot(""); }} min={bookingDate(branch?.timezone ?? "UTC")} />`
- [ ] UI [line 530](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/worker/WorkerBookingPage.tsx:530): `<Select id="slot" value={slot} disabled={q.isFetching} onValueChange={(v) => { setSlot(v); setOverrideReason(""); }} placeholder={t("Choose an available time")} options={q.data!.slots.map((s) => ({ value: s.starts_at, label: new Intl.DateTimeFormat(locale, { timeStyle: "short", timeZone: q.data!.timezone }).format(new Date(s.starts_at)) + (s.requires_schedule_override ? ' · ${t("Outside working hours")}' : ""), }))} />`

<a id="src-pages-worker-workercalendarpage-tsx"></a>

### src/pages/worker/WorkerCalendarPage.tsx

- [ ] State [line 147](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/worker/WorkerCalendarPage.tsx:147): `[now, setNow] = useState(() => new Date())`
- [ ] State [line 155](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/worker/WorkerCalendarPage.tsx:155): `[week, setWeek] = useState(() => startOfWeek(initialDate))`
- [ ] State [line 157](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/worker/WorkerCalendarPage.tsx:157): `[focusTodayRequest, setFocusTodayRequest] = useState(0)`
- [ ] State [line 158](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/worker/WorkerCalendarPage.tsx:158): `[selectedBookingId, setSelectedBookingId] = useState<string &#124; null>(null)`
- [ ] UI [line 327](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/worker/WorkerCalendarPage.tsx:327): `<WorkerClassDialog bookings={selectedClassBookings} orgId={orgId} locale={locale} permissions={workerOrg.permissions} onOpenChange={(open) => { if (!open) setSelectedBookingId(null); }} />`
- [ ] UI [line 327](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/worker/WorkerCalendarPage.tsx:327): `<WorkerAppointmentDialog booking={selectedBooking} orgId={orgId} locale={locale} permissions={workerOrg.permissions} onOpenChange={(open) => { if (!open) setSelectedBookingId(null); }} />`
- [ ] UI [line 342](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/worker/WorkerCalendarPage.tsx:342): `<Dialog open onOpenChange={onOpenChange} title={sample.service_name_snapshot} description={'${bookings.length} attendee${bookings.length === 1 ? "" : "s"} · ${sample.branch_name_snapshot}'} className="max-h-[92vh] max-w-3xl overflow-y-auto">`
- [ ] UI [line 372](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/pages/worker/WorkerCalendarPage.tsx:372): `<Dialog open onOpenChange={onOpenChange} title={booking.customer_name_snapshot} description={booking.service_name_snapshot} className="max-h-[92vh] max-w-2xl overflow-y-auto" >`

<a id="src-routes-approutes-tsx"></a>

### src/routes/AppRoutes.tsx

- [ ] UI [line 65](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/routes/AppRoutes.tsx:65): `<VerifyOtpPage />`

<a id="src-routes-guards-tsx"></a>

### src/routes/guards.tsx

- [ ] State [line 32](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/routes/guards.tsx:32): `[ready, setReady] = useState(Boolean(getAccessToken()))`
- [ ] State [line 63](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/routes/guards.tsx:63): `[status, setStatus] = useState<"checking" &#124; "authorized" &#124; "unauthorized">( getAccessToken() ? "authorized" : "checking", )`
- [ ] State [line 124](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/routes/guards.tsx:124): `[status, setStatus] = useState<"checking" &#124; "authorized" &#124; "public">( getAccessToken() ? "authorized" : "checking", )`

<a id="src-utils-usedebouncedvalue-tsx"></a>

### src/utils/useDebouncedValue.tsx

- [ ] State [line 4](/Users/vensandrot/Documents/repositories/DationUS_OrgPlatform/src/utils/useDebouncedValue.tsx:4): `[debouncedValue, setDebouncedValue] = useState(inputValue)`
