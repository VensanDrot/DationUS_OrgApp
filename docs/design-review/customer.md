# DationUS_CustomerPlatform: route and state checklist

Source snapshot: 2026-11-06. **Inventory, not visual acceptance.** Generated from route declarations, native route files, imports, state hooks and interactive components. Dynamic branches and declarative tab arrays still require the route's manual state audit. Re-run the generator to discover new surfaces; record acceptance separately in EVIDENCE.md.

## Every route's acceptance gate

- Inventory: inspect all reachable components and enumerate tabs, query-driven views, nested editors, menus and dialogs (including role-only actions). Source marker list below is a discovery aid, not proof of exhaustiveness.
- Data: loading, empty, populated, pagination/filter/search, stale/deleted record, read failure and retry. Mark genuinely inapplicable cases with a reason.
- Editing: validation, dirty/back/cancel, pending/double submit, success, failure before submission, uncertain response after submission, retry/recovery. Never fabricate payment success.
- Access: signed out/expired, restricted role/branch, deep link, revoked permission and account change.
- Visual: website 320/430/768/1280; native phone portrait and tablet portrait/landscape. Normal text by default; controlled large-text check then restore. en/es/ru; light/dark; keyboard focus, reduced motion and screen reader.
- Evidence: exact URL/state/role/locale/theme/viewport, screenshot, observed result and fix/check. A redirect to login does not verify the protected page.

## Routes (22)

### CUSTOMER-001 — `/pay/:token`

Entry: [src/PaymentRequestPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/PaymentRequestPage.tsx) (PaymentRequestPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/PaymentRequestPage.tsx](#src-paymentrequestpage-tsx), [src/legal.tsx](#src-legal-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/ui/LanguageMenu.tsx](#src-components-ui-languagemenu-tsx)

### CUSTOMER-002 — `/save-card/:token`

Entry: [src/SaveCardPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/SaveCardPage.tsx) (SaveCardPage).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/SaveCardPage.tsx](#src-savecardpage-tsx), [src/legal.tsx](#src-legal-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/ui/LanguageMenu.tsx](#src-components-ui-languagemenu-tsx)

### CUSTOMER-003 — `/`

Entry: [src/App.tsx](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/App.tsx](#src-app-tsx), [src/NotFoundPage.tsx](#src-notfoundpage-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/ui/LanguageMenu.tsx](#src-components-ui-languagemenu-tsx), [src/legal.tsx](#src-legal-tsx), [src/PhotoGallery.tsx](#src-photogallery-tsx), [src/CustomerAccount.tsx](#src-customeraccount-tsx), [src/TrustedDevices.tsx](#src-trusteddevices-tsx), [src/CustomerWallet.tsx](#src-customerwallet-tsx), [src/components/ui/CustomerNavigation.tsx](#src-components-ui-customernavigation-tsx), [src/CustomerContacts.tsx](#src-customercontacts-tsx), [src/components/ui/OtpInput.tsx](#src-components-ui-otpinput-tsx), [src/CustomerNotifications.tsx](#src-customernotifications-tsx), [src/CustomerPreferences.tsx](#src-customerpreferences-tsx), [src/CustomerAuth.tsx](#src-customerauth-tsx), [src/CustomerPasswordReset.tsx](#src-customerpasswordreset-tsx), [src/AccountBookings.tsx](#src-accountbookings-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/BookingIntake.tsx](#src-bookingintake-tsx), [src/CustomerWaitlist.tsx](#src-customerwaitlist-tsx), [src/components/ui/DatePicker.tsx](#src-components-ui-datepicker-tsx), [src/CustomerEnrollments.tsx](#src-customerenrollments-tsx), [src/VisitPackPlanner.tsx](#src-visitpackplanner-tsx), [src/PaymentRequestPage.tsx](#src-paymentrequestpage-tsx), [src/SaveCardPage.tsx](#src-savecardpage-tsx)

### CUSTOMER-004 — `/login`

Entry: [src/CustomerAuth.tsx](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerAuth.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/CustomerAuth.tsx](#src-customerauth-tsx), [src/legal.tsx](#src-legal-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/ui/LanguageMenu.tsx](#src-components-ui-languagemenu-tsx), [src/CustomerPasswordReset.tsx](#src-customerpasswordreset-tsx), [src/components/ui/OtpInput.tsx](#src-components-ui-otpinput-tsx)

### CUSTOMER-005 — `/register`

Entry: [src/CustomerAuth.tsx](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerAuth.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/CustomerAuth.tsx](#src-customerauth-tsx), [src/legal.tsx](#src-legal-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/ui/LanguageMenu.tsx](#src-components-ui-languagemenu-tsx), [src/CustomerPasswordReset.tsx](#src-customerpasswordreset-tsx), [src/components/ui/OtpInput.tsx](#src-components-ui-otpinput-tsx)

### CUSTOMER-006 — `/forgot-password`

Entry: [src/CustomerAuth.tsx](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerAuth.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/CustomerAuth.tsx](#src-customerauth-tsx), [src/legal.tsx](#src-legal-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/ui/LanguageMenu.tsx](#src-components-ui-languagemenu-tsx), [src/CustomerPasswordReset.tsx](#src-customerpasswordreset-tsx), [src/components/ui/OtpInput.tsx](#src-components-ui-otpinput-tsx)

### CUSTOMER-007 — `/account`

Entry: [src/CustomerAccount.tsx](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerAccount.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/CustomerAccount.tsx](#src-customeraccount-tsx), [src/TrustedDevices.tsx](#src-trusteddevices-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/CustomerWallet.tsx](#src-customerwallet-tsx), [src/legal.tsx](#src-legal-tsx), [src/components/ui/LanguageMenu.tsx](#src-components-ui-languagemenu-tsx), [src/components/ui/CustomerNavigation.tsx](#src-components-ui-customernavigation-tsx), [src/CustomerContacts.tsx](#src-customercontacts-tsx), [src/components/ui/OtpInput.tsx](#src-components-ui-otpinput-tsx), [src/CustomerNotifications.tsx](#src-customernotifications-tsx), [src/CustomerPreferences.tsx](#src-customerpreferences-tsx), [src/CustomerAuth.tsx](#src-customerauth-tsx), [src/CustomerPasswordReset.tsx](#src-customerpasswordreset-tsx), [src/AccountBookings.tsx](#src-accountbookings-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/PhotoGallery.tsx](#src-photogallery-tsx), [src/BookingIntake.tsx](#src-bookingintake-tsx), [src/CustomerWaitlist.tsx](#src-customerwaitlist-tsx), [src/components/ui/DatePicker.tsx](#src-components-ui-datepicker-tsx), [src/CustomerEnrollments.tsx](#src-customerenrollments-tsx), [src/VisitPackPlanner.tsx](#src-visitpackplanner-tsx)

### CUSTOMER-008 — `/account/bookings`

Entry: [src/CustomerAccount.tsx](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerAccount.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/CustomerAccount.tsx](#src-customeraccount-tsx), [src/TrustedDevices.tsx](#src-trusteddevices-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/CustomerWallet.tsx](#src-customerwallet-tsx), [src/legal.tsx](#src-legal-tsx), [src/components/ui/LanguageMenu.tsx](#src-components-ui-languagemenu-tsx), [src/components/ui/CustomerNavigation.tsx](#src-components-ui-customernavigation-tsx), [src/CustomerContacts.tsx](#src-customercontacts-tsx), [src/components/ui/OtpInput.tsx](#src-components-ui-otpinput-tsx), [src/CustomerNotifications.tsx](#src-customernotifications-tsx), [src/CustomerPreferences.tsx](#src-customerpreferences-tsx), [src/CustomerAuth.tsx](#src-customerauth-tsx), [src/CustomerPasswordReset.tsx](#src-customerpasswordreset-tsx), [src/AccountBookings.tsx](#src-accountbookings-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/PhotoGallery.tsx](#src-photogallery-tsx), [src/BookingIntake.tsx](#src-bookingintake-tsx), [src/CustomerWaitlist.tsx](#src-customerwaitlist-tsx), [src/components/ui/DatePicker.tsx](#src-components-ui-datepicker-tsx), [src/CustomerEnrollments.tsx](#src-customerenrollments-tsx), [src/VisitPackPlanner.tsx](#src-visitpackplanner-tsx)

### CUSTOMER-009 — `/account/history`

Entry: [src/CustomerAccount.tsx](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerAccount.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/CustomerAccount.tsx](#src-customeraccount-tsx), [src/TrustedDevices.tsx](#src-trusteddevices-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/CustomerWallet.tsx](#src-customerwallet-tsx), [src/legal.tsx](#src-legal-tsx), [src/components/ui/LanguageMenu.tsx](#src-components-ui-languagemenu-tsx), [src/components/ui/CustomerNavigation.tsx](#src-components-ui-customernavigation-tsx), [src/CustomerContacts.tsx](#src-customercontacts-tsx), [src/components/ui/OtpInput.tsx](#src-components-ui-otpinput-tsx), [src/CustomerNotifications.tsx](#src-customernotifications-tsx), [src/CustomerPreferences.tsx](#src-customerpreferences-tsx), [src/CustomerAuth.tsx](#src-customerauth-tsx), [src/CustomerPasswordReset.tsx](#src-customerpasswordreset-tsx), [src/AccountBookings.tsx](#src-accountbookings-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/PhotoGallery.tsx](#src-photogallery-tsx), [src/BookingIntake.tsx](#src-bookingintake-tsx), [src/CustomerWaitlist.tsx](#src-customerwaitlist-tsx), [src/components/ui/DatePicker.tsx](#src-components-ui-datepicker-tsx), [src/CustomerEnrollments.tsx](#src-customerenrollments-tsx), [src/VisitPackPlanner.tsx](#src-visitpackplanner-tsx)

### CUSTOMER-010 — `/account/invitation`

Entry: [src/CustomerAccount.tsx](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerAccount.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/CustomerAccount.tsx](#src-customeraccount-tsx), [src/TrustedDevices.tsx](#src-trusteddevices-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/CustomerWallet.tsx](#src-customerwallet-tsx), [src/legal.tsx](#src-legal-tsx), [src/components/ui/LanguageMenu.tsx](#src-components-ui-languagemenu-tsx), [src/components/ui/CustomerNavigation.tsx](#src-components-ui-customernavigation-tsx), [src/CustomerContacts.tsx](#src-customercontacts-tsx), [src/components/ui/OtpInput.tsx](#src-components-ui-otpinput-tsx), [src/CustomerNotifications.tsx](#src-customernotifications-tsx), [src/CustomerPreferences.tsx](#src-customerpreferences-tsx), [src/CustomerAuth.tsx](#src-customerauth-tsx), [src/CustomerPasswordReset.tsx](#src-customerpasswordreset-tsx), [src/AccountBookings.tsx](#src-accountbookings-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/PhotoGallery.tsx](#src-photogallery-tsx), [src/BookingIntake.tsx](#src-bookingintake-tsx), [src/CustomerWaitlist.tsx](#src-customerwaitlist-tsx), [src/components/ui/DatePicker.tsx](#src-components-ui-datepicker-tsx), [src/CustomerEnrollments.tsx](#src-customerenrollments-tsx), [src/VisitPackPlanner.tsx](#src-visitpackplanner-tsx)

### CUSTOMER-011 — `/account/notifications`

Entry: [src/CustomerAccount.tsx](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerAccount.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/CustomerAccount.tsx](#src-customeraccount-tsx), [src/TrustedDevices.tsx](#src-trusteddevices-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/CustomerWallet.tsx](#src-customerwallet-tsx), [src/legal.tsx](#src-legal-tsx), [src/components/ui/LanguageMenu.tsx](#src-components-ui-languagemenu-tsx), [src/components/ui/CustomerNavigation.tsx](#src-components-ui-customernavigation-tsx), [src/CustomerContacts.tsx](#src-customercontacts-tsx), [src/components/ui/OtpInput.tsx](#src-components-ui-otpinput-tsx), [src/CustomerNotifications.tsx](#src-customernotifications-tsx), [src/CustomerPreferences.tsx](#src-customerpreferences-tsx), [src/CustomerAuth.tsx](#src-customerauth-tsx), [src/CustomerPasswordReset.tsx](#src-customerpasswordreset-tsx), [src/AccountBookings.tsx](#src-accountbookings-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/PhotoGallery.tsx](#src-photogallery-tsx), [src/BookingIntake.tsx](#src-bookingintake-tsx), [src/CustomerWaitlist.tsx](#src-customerwaitlist-tsx), [src/components/ui/DatePicker.tsx](#src-components-ui-datepicker-tsx), [src/CustomerEnrollments.tsx](#src-customerenrollments-tsx), [src/VisitPackPlanner.tsx](#src-visitpackplanner-tsx)

### CUSTOMER-012 — `/account/waitlist`

Entry: [src/CustomerAccount.tsx](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerAccount.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/CustomerAccount.tsx](#src-customeraccount-tsx), [src/TrustedDevices.tsx](#src-trusteddevices-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/CustomerWallet.tsx](#src-customerwallet-tsx), [src/legal.tsx](#src-legal-tsx), [src/components/ui/LanguageMenu.tsx](#src-components-ui-languagemenu-tsx), [src/components/ui/CustomerNavigation.tsx](#src-components-ui-customernavigation-tsx), [src/CustomerContacts.tsx](#src-customercontacts-tsx), [src/components/ui/OtpInput.tsx](#src-components-ui-otpinput-tsx), [src/CustomerNotifications.tsx](#src-customernotifications-tsx), [src/CustomerPreferences.tsx](#src-customerpreferences-tsx), [src/CustomerAuth.tsx](#src-customerauth-tsx), [src/CustomerPasswordReset.tsx](#src-customerpasswordreset-tsx), [src/AccountBookings.tsx](#src-accountbookings-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/PhotoGallery.tsx](#src-photogallery-tsx), [src/BookingIntake.tsx](#src-bookingintake-tsx), [src/CustomerWaitlist.tsx](#src-customerwaitlist-tsx), [src/components/ui/DatePicker.tsx](#src-components-ui-datepicker-tsx), [src/CustomerEnrollments.tsx](#src-customerenrollments-tsx), [src/VisitPackPlanner.tsx](#src-visitpackplanner-tsx)

### CUSTOMER-013 — `/account/enrollments`

Entry: [src/CustomerAccount.tsx](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerAccount.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/CustomerAccount.tsx](#src-customeraccount-tsx), [src/TrustedDevices.tsx](#src-trusteddevices-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/CustomerWallet.tsx](#src-customerwallet-tsx), [src/legal.tsx](#src-legal-tsx), [src/components/ui/LanguageMenu.tsx](#src-components-ui-languagemenu-tsx), [src/components/ui/CustomerNavigation.tsx](#src-components-ui-customernavigation-tsx), [src/CustomerContacts.tsx](#src-customercontacts-tsx), [src/components/ui/OtpInput.tsx](#src-components-ui-otpinput-tsx), [src/CustomerNotifications.tsx](#src-customernotifications-tsx), [src/CustomerPreferences.tsx](#src-customerpreferences-tsx), [src/CustomerAuth.tsx](#src-customerauth-tsx), [src/CustomerPasswordReset.tsx](#src-customerpasswordreset-tsx), [src/AccountBookings.tsx](#src-accountbookings-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/PhotoGallery.tsx](#src-photogallery-tsx), [src/BookingIntake.tsx](#src-bookingintake-tsx), [src/CustomerWaitlist.tsx](#src-customerwaitlist-tsx), [src/components/ui/DatePicker.tsx](#src-components-ui-datepicker-tsx), [src/CustomerEnrollments.tsx](#src-customerenrollments-tsx), [src/VisitPackPlanner.tsx](#src-visitpackplanner-tsx)

### CUSTOMER-014 — `/account/wallet`

Entry: [src/CustomerAccount.tsx](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerAccount.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/CustomerAccount.tsx](#src-customeraccount-tsx), [src/TrustedDevices.tsx](#src-trusteddevices-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/CustomerWallet.tsx](#src-customerwallet-tsx), [src/legal.tsx](#src-legal-tsx), [src/components/ui/LanguageMenu.tsx](#src-components-ui-languagemenu-tsx), [src/components/ui/CustomerNavigation.tsx](#src-components-ui-customernavigation-tsx), [src/CustomerContacts.tsx](#src-customercontacts-tsx), [src/components/ui/OtpInput.tsx](#src-components-ui-otpinput-tsx), [src/CustomerNotifications.tsx](#src-customernotifications-tsx), [src/CustomerPreferences.tsx](#src-customerpreferences-tsx), [src/CustomerAuth.tsx](#src-customerauth-tsx), [src/CustomerPasswordReset.tsx](#src-customerpasswordreset-tsx), [src/AccountBookings.tsx](#src-accountbookings-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/PhotoGallery.tsx](#src-photogallery-tsx), [src/BookingIntake.tsx](#src-bookingintake-tsx), [src/CustomerWaitlist.tsx](#src-customerwaitlist-tsx), [src/components/ui/DatePicker.tsx](#src-components-ui-datepicker-tsx), [src/CustomerEnrollments.tsx](#src-customerenrollments-tsx), [src/VisitPackPlanner.tsx](#src-visitpackplanner-tsx)

### CUSTOMER-015 — `/account/settings`

Entry: [src/CustomerAccount.tsx](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerAccount.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/CustomerAccount.tsx](#src-customeraccount-tsx), [src/TrustedDevices.tsx](#src-trusteddevices-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/CustomerWallet.tsx](#src-customerwallet-tsx), [src/legal.tsx](#src-legal-tsx), [src/components/ui/LanguageMenu.tsx](#src-components-ui-languagemenu-tsx), [src/components/ui/CustomerNavigation.tsx](#src-components-ui-customernavigation-tsx), [src/CustomerContacts.tsx](#src-customercontacts-tsx), [src/components/ui/OtpInput.tsx](#src-components-ui-otpinput-tsx), [src/CustomerNotifications.tsx](#src-customernotifications-tsx), [src/CustomerPreferences.tsx](#src-customerpreferences-tsx), [src/CustomerAuth.tsx](#src-customerauth-tsx), [src/CustomerPasswordReset.tsx](#src-customerpasswordreset-tsx), [src/AccountBookings.tsx](#src-accountbookings-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/PhotoGallery.tsx](#src-photogallery-tsx), [src/BookingIntake.tsx](#src-bookingintake-tsx), [src/CustomerWaitlist.tsx](#src-customerwaitlist-tsx), [src/components/ui/DatePicker.tsx](#src-components-ui-datepicker-tsx), [src/CustomerEnrollments.tsx](#src-customerenrollments-tsx), [src/VisitPackPlanner.tsx](#src-visitpackplanner-tsx)

### CUSTOMER-016 — `/account/reviews`

Entry: [src/CustomerAccount.tsx](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerAccount.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/CustomerAccount.tsx](#src-customeraccount-tsx), [src/TrustedDevices.tsx](#src-trusteddevices-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/CustomerWallet.tsx](#src-customerwallet-tsx), [src/legal.tsx](#src-legal-tsx), [src/components/ui/LanguageMenu.tsx](#src-components-ui-languagemenu-tsx), [src/components/ui/CustomerNavigation.tsx](#src-components-ui-customernavigation-tsx), [src/CustomerContacts.tsx](#src-customercontacts-tsx), [src/components/ui/OtpInput.tsx](#src-components-ui-otpinput-tsx), [src/CustomerNotifications.tsx](#src-customernotifications-tsx), [src/CustomerPreferences.tsx](#src-customerpreferences-tsx), [src/CustomerAuth.tsx](#src-customerauth-tsx), [src/CustomerPasswordReset.tsx](#src-customerpasswordreset-tsx), [src/AccountBookings.tsx](#src-accountbookings-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/PhotoGallery.tsx](#src-photogallery-tsx), [src/BookingIntake.tsx](#src-bookingintake-tsx), [src/CustomerWaitlist.tsx](#src-customerwaitlist-tsx), [src/components/ui/DatePicker.tsx](#src-components-ui-datepicker-tsx), [src/CustomerEnrollments.tsx](#src-customerenrollments-tsx), [src/VisitPackPlanner.tsx](#src-visitpackplanner-tsx)

### CUSTOMER-017 — `/account/bookings/:id`

Entry: [src/CustomerAccount.tsx](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerAccount.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/CustomerAccount.tsx](#src-customeraccount-tsx), [src/TrustedDevices.tsx](#src-trusteddevices-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/CustomerWallet.tsx](#src-customerwallet-tsx), [src/legal.tsx](#src-legal-tsx), [src/components/ui/LanguageMenu.tsx](#src-components-ui-languagemenu-tsx), [src/components/ui/CustomerNavigation.tsx](#src-components-ui-customernavigation-tsx), [src/CustomerContacts.tsx](#src-customercontacts-tsx), [src/components/ui/OtpInput.tsx](#src-components-ui-otpinput-tsx), [src/CustomerNotifications.tsx](#src-customernotifications-tsx), [src/CustomerPreferences.tsx](#src-customerpreferences-tsx), [src/CustomerAuth.tsx](#src-customerauth-tsx), [src/CustomerPasswordReset.tsx](#src-customerpasswordreset-tsx), [src/AccountBookings.tsx](#src-accountbookings-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/PhotoGallery.tsx](#src-photogallery-tsx), [src/BookingIntake.tsx](#src-bookingintake-tsx), [src/CustomerWaitlist.tsx](#src-customerwaitlist-tsx), [src/components/ui/DatePicker.tsx](#src-components-ui-datepicker-tsx), [src/CustomerEnrollments.tsx](#src-customerenrollments-tsx), [src/VisitPackPlanner.tsx](#src-visitpackplanner-tsx)

### CUSTOMER-018 — `/terms`

Entry: [src/legal.tsx](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/legal.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/legal.tsx](#src-legal-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/ui/LanguageMenu.tsx](#src-components-ui-languagemenu-tsx)

### CUSTOMER-019 — `/privacy`

Entry: [src/legal.tsx](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/legal.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/legal.tsx](#src-legal-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/ui/LanguageMenu.tsx](#src-components-ui-languagemenu-tsx)

### CUSTOMER-020 — `/?review=:token`

Entry: [src/App.tsx](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/App.tsx](#src-app-tsx), [src/NotFoundPage.tsx](#src-notfoundpage-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/ui/LanguageMenu.tsx](#src-components-ui-languagemenu-tsx), [src/legal.tsx](#src-legal-tsx), [src/PhotoGallery.tsx](#src-photogallery-tsx), [src/CustomerAccount.tsx](#src-customeraccount-tsx), [src/TrustedDevices.tsx](#src-trusteddevices-tsx), [src/CustomerWallet.tsx](#src-customerwallet-tsx), [src/components/ui/CustomerNavigation.tsx](#src-components-ui-customernavigation-tsx), [src/CustomerContacts.tsx](#src-customercontacts-tsx), [src/components/ui/OtpInput.tsx](#src-components-ui-otpinput-tsx), [src/CustomerNotifications.tsx](#src-customernotifications-tsx), [src/CustomerPreferences.tsx](#src-customerpreferences-tsx), [src/CustomerAuth.tsx](#src-customerauth-tsx), [src/CustomerPasswordReset.tsx](#src-customerpasswordreset-tsx), [src/AccountBookings.tsx](#src-accountbookings-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/BookingIntake.tsx](#src-bookingintake-tsx), [src/CustomerWaitlist.tsx](#src-customerwaitlist-tsx), [src/components/ui/DatePicker.tsx](#src-components-ui-datepicker-tsx), [src/CustomerEnrollments.tsx](#src-customerenrollments-tsx), [src/VisitPackPlanner.tsx](#src-visitpackplanner-tsx), [src/PaymentRequestPage.tsx](#src-paymentrequestpage-tsx), [src/SaveCardPage.tsx](#src-savecardpage-tsx)

### CUSTOMER-021 — `/?invite=:token`

Entry: [src/CustomerAccount.tsx](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerAccount.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/CustomerAccount.tsx](#src-customeraccount-tsx), [src/TrustedDevices.tsx](#src-trusteddevices-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/CustomerWallet.tsx](#src-customerwallet-tsx), [src/legal.tsx](#src-legal-tsx), [src/components/ui/LanguageMenu.tsx](#src-components-ui-languagemenu-tsx), [src/components/ui/CustomerNavigation.tsx](#src-components-ui-customernavigation-tsx), [src/CustomerContacts.tsx](#src-customercontacts-tsx), [src/components/ui/OtpInput.tsx](#src-components-ui-otpinput-tsx), [src/CustomerNotifications.tsx](#src-customernotifications-tsx), [src/CustomerPreferences.tsx](#src-customerpreferences-tsx), [src/CustomerAuth.tsx](#src-customerauth-tsx), [src/CustomerPasswordReset.tsx](#src-customerpasswordreset-tsx), [src/AccountBookings.tsx](#src-accountbookings-tsx), [src/components/ui/Pagination.tsx](#src-components-ui-pagination-tsx), [src/PhotoGallery.tsx](#src-photogallery-tsx), [src/BookingIntake.tsx](#src-bookingintake-tsx), [src/CustomerWaitlist.tsx](#src-customerwaitlist-tsx), [src/components/ui/DatePicker.tsx](#src-components-ui-datepicker-tsx), [src/CustomerEnrollments.tsx](#src-customerenrollments-tsx), [src/VisitPackPlanner.tsx](#src-visitpackplanner-tsx)

### CUSTOMER-022 — `*`

Entry: [src/NotFoundPage.tsx](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/NotFoundPage.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/NotFoundPage.tsx](#src-notfoundpage-tsx), [src/i18n.tsx](#src-i18n-tsx), [src/components/ui/LanguageMenu.tsx](#src-components-ui-languagemenu-tsx)

## State and dialog discovery index

Includes shared UI even when it is not reachable from a sidebar. State hooks may include internal implementation state; classify during page inspection. URL-driven and imperative dialogs may require additional manual cases.

<a id="src-accountbookings-tsx"></a>

### src/AccountBookings.tsx

- [ ] State [line 33](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/AccountBookings.tsx:33): `[page, setPage] = useState(1)`
- [ ] State [line 122](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/AccountBookings.tsx:122): `[error, setError] = useState("")`
- [ ] State [line 123](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/AccountBookings.tsx:123): `[busy, setBusy] = useState(false)`
- [ ] State [line 277](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/AccountBookings.tsx:277): `[rating,setRating]=useState("")`
- [ ] State [line 284](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/AccountBookings.tsx:284): `[amount, setAmount] = useState(tip.max_cents >= 500 ? "5" : (tip.max_cents / 100).toFixed(2))`
- [ ] State [line 285](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/AccountBookings.tsx:285): `[custom, setCustom] = useState(tip.max_cents < 500)`
- [ ] State [line 288](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/AccountBookings.tsx:288): `[busy, setBusy] = useState(false)`
- [ ] State [line 289](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/AccountBookings.tsx:289): `[error, setError] = useState("")`
- [ ] State [line 332](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/AccountBookings.tsx:332): `[busy,setBusy]=useState(false)`
- [ ] State [line 332](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/AccountBookings.tsx:332): `[error,setError]=useState("")`

<a id="src-app-tsx"></a>

### src/App.tsx

- [ ] State [line 62](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:62): `[theme, setTheme] = useState<"light" &#124; "dark">(() => { const saved = localStorage.getItem("dation-customer-theme"); if (saved === "light" &#124;&#124; saved === "dark") return saved; return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"; })`
- [ ] URL state [line 79](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:79): `new URLSearchParams(window.location.search).get("review")`
- [ ] State [line 100](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:100): `[rating, setRating] = useState(0)`
- [ ] State [line 101](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:101): `[description, setDescription] = useState("")`
- [ ] URL state [line 140](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:140): `requested.get("branch")`
- [ ] State [line 142](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:142): `[step, setStep] = useState<Step>(() => linkedService ? linkedService.booking_type === "CLASS" ? "TIME" : "MASTER" : linkedBranch ? "SERVICE" : hasManyBranches ? "BRANCH" : "SERVICE")`
- [ ] State [line 143](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:143): `[branchId, setBranchId] = useState(() => linkedBranch?.id ?? (hasManyBranches ? "" : data.branches[0]?.id ?? ""))`
- [ ] State [line 144](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:144): `[serviceId, setServiceId] = useState(linkedService?.id ?? "")`
- [ ] State [line 145](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:145): `[workerId, setWorkerId] = useState("")`
- [ ] State [line 146](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:146): `[selectedAddonIds, setSelectedAddonIds] = useState<string[]>([])`
- [ ] State [line 147](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:147): `[selectedSlot, setSelectedSlot] = useState<Slot &#124; null>(null)`
- [ ] State [line 148](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:148): `[changingMaster, setChangingMaster] = useState(false)`
- [ ] State [line 253](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:253): `[search, setSearch] = useState("")`
- [ ] State [line 254](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:254): `[category, setCategory] = useState("ALL")`
- [ ] UI [line 264](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:264): `<BranchSelect branches={branches} value={branch.id} onChange={onBranchChange} />`
- [ ] UI [line 267](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:267): `<Select.Root value={category} onValueChange={setCategory}>`
- [ ] UI [line 267](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:267): `<Select.Trigger className="category-select" aria-label={t("Service category")}>`
- [ ] UI [line 267](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:267): `<Select.Value />`
- [ ] UI [line 267](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:267): `<Select.Icon>`
- [ ] UI [line 267](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:267): `<Select.Portal>`
- [ ] UI [line 267](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:267): `<Select.Content position="popper" sideOffset={7} align="end" className="select-menu">`
- [ ] UI [line 267](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:267): `<Select.Viewport>`
- [ ] UI [line 267](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:267): `<Select.Item value="ALL" className="select-item">`
- [ ] UI [line 267](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:267): `<Select.ItemText>`
- [ ] UI [line 267](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:267): `<Select.ItemIndicator>`
- [ ] UI [line 267](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:267): `<Select.Item key={item.id} value={item.id} className="select-item">`
- [ ] UI [line 267](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:267): `<Select.ItemText>`
- [ ] UI [line 267](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:267): `<Select.ItemIndicator>`
- [ ] State [line 318](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:318): `[date, setDate] = useState(() => selectedSlot ? dateInZone(new Date(selectedSlot.starts_at), branch.timezone) : today)`
- [ ] State [line 322](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:322): `[showCustomTime, setShowCustomTime] = useState(false)`
- [ ] UI [line 364](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:364): `<DatePicker value={date} min={today} onChange={(value) => { setDate(value); setShowCustomTime(false); onSelect(null); }} />`
- [ ] UI [line 365](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:365): `<CustomTimeSelect slots={query.data.slots} timezone={branch.timezone} selected={selectedSlot} onSelect={onSelect} />`
- [ ] State [line 381](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:381): `[date, setDate] = useState(() => { if (selectedSlot) return dateInZone(new Date(selectedSlot.starts_at), branch.timezone); const requested = new URLSearchParams(window.location.search).get("date") ?? ""; const parsed = new Date('${requested}T12:00:00Z'); return /^\d{4}-\d{2}-\d{2}$/.test(requested) && Number.isFinite(+parsed) && parsed.toISOString().slice(0,10) === requested && requested >= today ? requested : today; })`
- [ ] URL state [line 400](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:400): `new URLSearchParams(window.location.search).get("session")`
- [ ] UI [line 415](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:415): `<DatePicker value={date} min={today} onChange={(value) => { setDate(value); onSelect(null); }} />`
- [ ] State [line 437](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:437): `[clientKey] = useState(() => crypto.randomUUID())`
- [ ] State [line 438](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:438): `[idempotencyKey] = useState(() => crypto.randomUUID())`
- [ ] State [line 444](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:444): `[form, setForm] = useState<CheckoutForm>(() => ({ first_name: "", last_name: "", email: "", phone: null, notes: "", terms_accepted: false, }))`
- [ ] State [line 458](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:458): `[enrollmentId, setEnrollmentId] = useState("")`
- [ ] State [line 459](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:459): `[purchaseComplete,setPurchaseComplete]=useState(false)`
- [ ] State [line 485](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:485): `[paymentChoice, setPaymentChoice] = useState<"PAY_NOW" &#124; "PAY_LATER">("PAY_LATER")`
- [ ] State [line 498](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:498): `[holdClock, setHoldClock] = useState(() => Date.now())`
- [ ] State [line 570](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:570): `[open, setOpen] = useState(false)`
- [ ] State [line 572](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:572): `[draftValue, setDraftValue] = useState(initialValue)`
- [ ] State [line 573](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:573): `[display, setDisplay] = useState(selectedValue ? formatClock(selectedValue) : "")`
- [ ] UI [line 597](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:597): `<Popover.Root open={open} onOpenChange={setOpen} modal>`
- [ ] UI [line 597](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:597): `<Popover.Anchor asChild>`
- [ ] UI [line 597](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:597): `<Popover.Portal>`
- [ ] UI [line 597](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:597): `<Popover.Content sideOffset={6} align="start" className="time-picker-popover">`
- [ ] UI [line 618](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:618): `<Select.Root value={value} onValueChange={onChange}>`
- [ ] UI [line 618](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:618): `<Select.Trigger className="branch-select" aria-label="Location">`
- [ ] UI [line 618](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:618): `<Select.Value />`
- [ ] UI [line 618](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:618): `<Select.Icon>`
- [ ] UI [line 618](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:618): `<Select.Portal>`
- [ ] UI [line 618](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:618): `<Select.Content position="popper" sideOffset={7} className="select-menu">`
- [ ] UI [line 618](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:618): `<Select.Viewport>`
- [ ] UI [line 618](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:618): `<Select.Item key={branch.id} value={branch.id} className="select-item">`
- [ ] UI [line 618](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:618): `<Select.ItemText>`
- [ ] UI [line 618](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/App.tsx:618): `<Select.ItemIndicator>`

<a id="src-bookingintake-tsx"></a>

### src/BookingIntake.tsx

- [ ] State [line 96](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/BookingIntake.tsx:96): `[answers, setAnswers] = useState<Record<string, string &#124; boolean>>(() => fresh(data.submission?.withdrawal_requested_at ? {} : data.submission?.answers ?? {}), )`
- [ ] State [line 99](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/BookingIntake.tsx:99): `[editing, setEditing] = useState(!data.submission)`
- [ ] State [line 100](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/BookingIntake.tsx:100): `[withdrawalConfirmed, setWithdrawalConfirmed] = useState(false)`

<a id="src-components-ui-customernavigation-tsx"></a>

### src/components/ui/CustomerNavigation.tsx

- [ ] State [line 18](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/components/ui/CustomerNavigation.tsx:18): `[open, setOpen] = useState(false)`
- [ ] UI [line 51](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/components/ui/CustomerNavigation.tsx:51): `<Dialog.Close className="topbar-icon customer-sidebar-close" aria-label="Close navigation">`
- [ ] UI [line 68](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/components/ui/CustomerNavigation.tsx:68): `<Dialog.Root open={open} onOpenChange={value => { if (value) navigating.current = false; setOpen(value); }}>`
- [ ] UI [line 69](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/components/ui/CustomerNavigation.tsx:69): `<Dialog.Trigger className="topbar-icon mobile-navigation-trigger" aria-label="Open navigation">`
- [ ] UI [line 69](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/components/ui/CustomerNavigation.tsx:69): `<Menu />`
- [ ] UI [line 70](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/components/ui/CustomerNavigation.tsx:70): `<Dialog.Portal>`
- [ ] UI [line 71](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/components/ui/CustomerNavigation.tsx:71): `<Dialog.Overlay className="navigation-overlay" />`
- [ ] UI [line 72](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/components/ui/CustomerNavigation.tsx:72): `<Dialog.Content className="customer-navigation-drawer customer-sidebar" onCloseAutoFocus={event => { if (navigating.current) event.preventDefault(); }}>`
- [ ] UI [line 75](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/components/ui/CustomerNavigation.tsx:75): `<Dialog.Title className="sr-only">`
- [ ] UI [line 76](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/components/ui/CustomerNavigation.tsx:76): `<Dialog.Description className="sr-only">`

<a id="src-components-ui-datepicker-tsx"></a>

### src/components/ui/DatePicker.tsx

- [ ] State [line 32](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/components/ui/DatePicker.tsx:32): `[open, setOpen] = useState(false)`
- [ ] UI [line 37](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/components/ui/DatePicker.tsx:37): `<Popover.Root open={open} onOpenChange={setOpen} modal>`
- [ ] UI [line 38](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/components/ui/DatePicker.tsx:38): `<Popover.Trigger asChild>`
- [ ] UI [line 44](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/components/ui/DatePicker.tsx:44): `<Popover.Portal>`
- [ ] UI [line 45](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/components/ui/DatePicker.tsx:45): `<Popover.Content className="date-picker-popover" side="bottom" sideOffset={7} align="start" collisionPadding={16}>`
- [ ] UI [line 62](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/components/ui/DatePicker.tsx:62): `<Popover.Arrow className="date-picker-arrow" />`

<a id="src-components-ui-languagemenu-tsx"></a>

### src/components/ui/LanguageMenu.tsx

- [ ] UI [line 7](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/components/ui/LanguageMenu.tsx:7): `<DropdownMenu.Root>`
- [ ] UI [line 8](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/components/ui/LanguageMenu.tsx:8): `<DropdownMenu.Trigger type="button" className="language-menu-trigger" aria-label={t("Language")}>`
- [ ] UI [line 11](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/components/ui/LanguageMenu.tsx:11): `<DropdownMenu.Portal>`
- [ ] UI [line 11](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/components/ui/LanguageMenu.tsx:11): `<DropdownMenu.Content className="language-menu-content" align="end" sideOffset={8} collisionPadding={16}>`
- [ ] UI [line 12](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/components/ui/LanguageMenu.tsx:12): `<DropdownMenu.RadioGroup value={locale} onValueChange={value => setLocale(value as typeof locale)}>`
- [ ] UI [line 13](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/components/ui/LanguageMenu.tsx:13): `<DropdownMenu.RadioItem className="language-menu-item" key={language.value} value={language.value}>`
- [ ] UI [line 14](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/components/ui/LanguageMenu.tsx:14): `<DropdownMenu.ItemIndicator>`

<a id="src-components-ui-otpinput-tsx"></a>

### src/components/ui/OtpInput.tsx

- [ ] State [line 17](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/components/ui/OtpInput.tsx:17): `[internal, setInternal] = useState("")`

<a id="src-components-ui-pagination-tsx"></a>

### src/components/ui/Pagination.tsx

- [ ] State [line 6](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/components/ui/Pagination.tsx:6): `[draft,setDraft]=useState("")`

<a id="src-customeraccount-tsx"></a>

### src/CustomerAccount.tsx

- [ ] State [line 33](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerAccount.tsx:33): `[preferencesAccess, setPreferencesAccess] = useState<string &#124; null>(null)`
- [ ] State [line 40](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerAccount.tsx:40): `[error,setError]=useState("")`
- [ ] URL state [line 41](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerAccount.tsx:41): `params.get("invite")`
- [ ] UI [line 79](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerAccount.tsx:79): `<LanguageMenu/>`
- [ ] State [line 98](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerAccount.tsx:98): `[busy,setBusy]=useState(false)`
- [ ] State [line 98](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerAccount.tsx:98): `[error,setError]=useState("")`
- [ ] State [line 98](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerAccount.tsx:98): `[saved,setSaved]=useState(false)`
- [ ] State [line 108](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerAccount.tsx:108): `[busy,setBusy]=useState(false)`
- [ ] State [line 108](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerAccount.tsx:108): `[message,setMessage]=useState("")`
- [ ] State [line 108](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerAccount.tsx:108): `[error,setError]=useState("")`
- [ ] State [line 113](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerAccount.tsx:113): `[busy,setBusy]=useState(false)`
- [ ] State [line 113](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerAccount.tsx:113): `[error,setError]=useState("")`

<a id="src-customerauth-tsx"></a>

### src/CustomerAuth.tsx

- [ ] State [line 22](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerAuth.tsx:22): `[challenge,setChallenge] = useState<Challenge&#124;null>(()=>register?pending():null)`
- [ ] State [line 25](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerAuth.tsx:25): `[loginEmail,setLoginEmail]=useState("")`
- [ ] State [line 26](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerAuth.tsx:26): `[trustDevice,setTrustDevice]=useState(false)`
- [ ] State [line 27](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerAuth.tsx:27): `[trustAvailable,setTrustAvailable]=useState(false)`
- [ ] State [line 28](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerAuth.tsx:28): `[trustNotice,setTrustNotice]=useState(false)`
- [ ] State [line 29](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerAuth.tsx:29): `[loginChallenge,setLoginChallenge]=useState("")`
- [ ] State [line 30](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerAuth.tsx:30): `[busy,setBusy]=useState(false)`
- [ ] State [line 30](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerAuth.tsx:30): `[error,setError]=useState("")`
- [ ] State [line 30](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerAuth.tsx:30): `[notice,setNotice]=useState("")`
- [ ] State [line 31](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerAuth.tsx:31): `[showPassword,setShowPassword]=useState(false)`
- [ ] State [line 31](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerAuth.tsx:31): `[remember,setRemember]=useState(false)`
- [ ] UI [line 54](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerAuth.tsx:54): `<LanguageMenu/>`
- [ ] UI [line 61](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerAuth.tsx:61): `<OtpInput name="code" autoFocus invalid={Boolean(error)} ariaLabel={t("Verification code")}/>`
- [ ] UI [line 68](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerAuth.tsx:68): `<OtpInput name="login_code" autoFocus invalid={Boolean(error)} ariaLabel={t("Verification code")}/>`

<a id="src-customercontacts-tsx"></a>

### src/CustomerContacts.tsx

- [ ] State [line 8](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerContacts.tsx:8): `[open,setOpen]=useState(false)`
- [ ] State [line 8](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerContacts.tsx:8): `[busy,setBusy]=useState(false)`
- [ ] State [line 8](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerContacts.tsx:8): `[error,setError]=useState("")`
- [ ] State [line 8](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerContacts.tsx:8): `[notice,setNotice]=useState("")`
- [ ] State [line 9](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerContacts.tsx:9): `[pending,setPending]=useState<{challenge:string;email:string;stage:"old"&#124;"new"}&#124;null>(null)`
- [ ] UI [line 13](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerContacts.tsx:13): `<OtpInput name="code" autoFocus invalid={Boolean(error)}/>`

<a id="src-customerenrollments-tsx"></a>

### src/CustomerEnrollments.tsx

- [ ] State [line 14](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerEnrollments.tsx:14): `[reason,setReason]=useState("")`
- [ ] State [line 14](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerEnrollments.tsx:14): `[error,setError]=useState("")`

<a id="src-customernotifications-tsx"></a>

### src/CustomerNotifications.tsx

- [ ] State [line 18](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerNotifications.tsx:18): `[open,setOpen]=useState(false)`
- [ ] State [line 18](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerNotifications.tsx:18): `[view,setView]=useState<"all"&#124;"unread">("all")`
- [ ] UI [line 28](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerNotifications.tsx:28): `<Tabs.Root value={view} onValueChange={value=>setView(value as "all"&#124;"unread")}>`
- [ ] UI [line 28](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerNotifications.tsx:28): `<Tabs.List className="notification-page-tabs" aria-label={t("Notification views")}>`
- [ ] UI [line 28](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerNotifications.tsx:28): `<Tabs.Trigger value="all">`
- [ ] UI [line 28](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerNotifications.tsx:28): `<Tabs.Trigger value="unread">`
- [ ] UI [line 29](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerNotifications.tsx:29): `<Popover.Root open={open} onOpenChange={setOpen}>`
- [ ] UI [line 29](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerNotifications.tsx:29): `<Popover.Trigger className="topbar-icon notification-trigger" aria-label={unread?t("Notifications, {{count}} unread", {count:unread}):t("Notifications")}>`
- [ ] UI [line 29](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerNotifications.tsx:29): `<Popover.Portal>`
- [ ] UI [line 29](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerNotifications.tsx:29): `<Popover.Content aria-label="Notifications" className="customer-notification-popover" align="end" sideOffset={10} collisionPadding={12}>`
- [ ] UI [line 29](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerNotifications.tsx:29): `<Popover.Arrow className="notification-popover-arrow"/>`

<a id="src-customerpasswordreset-tsx"></a>

### src/CustomerPasswordReset.tsx

- [ ] State [line 15](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerPasswordReset.tsx:15): `[resendSeconds,setResendSeconds]=useState(0)`
- [ ] State [line 17](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerPasswordReset.tsx:17): `[challenge, setChallenge] = useState("")`
- [ ] State [line 18](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerPasswordReset.tsx:18): `[resetToken, setResetToken] = useState("")`
- [ ] State [line 19](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerPasswordReset.tsx:19): `[email, setEmail] = useState("")`
- [ ] State [line 20](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerPasswordReset.tsx:20): `[busy, setBusy] = useState(false)`
- [ ] State [line 21](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerPasswordReset.tsx:21): `[error, setError] = useState("")`
- [ ] State [line 22](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerPasswordReset.tsx:22): `[done, setDone] = useState(false)`
- [ ] State [line 23](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerPasswordReset.tsx:23): `[visible, setVisible] = useState(false)`
- [ ] UI [line 45](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerPasswordReset.tsx:45): `<LanguageMenu/>`
- [ ] UI [line 52](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerPasswordReset.tsx:52): `<OtpInput name="code" autoFocus invalid={Boolean(error)} ariaLabel={t("Reset code")}/>`

<a id="src-customerpreferences-tsx"></a>

### src/CustomerPreferences.tsx

- [ ] State [line 8](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerPreferences.tsx:8): `[busy,setBusy]=useState(false)`
- [ ] State [line 8](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerPreferences.tsx:8): `[error,setError]=useState("")`
- [ ] State [line 8](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerPreferences.tsx:8): `[notice,setNotice]=useState("")`

<a id="src-customerwaitlist-tsx"></a>

### src/CustomerWaitlist.tsx

- [ ] UI [line 73](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerWaitlist.tsx:73): `<Select.Root value={value} onValueChange={onChange}>`
- [ ] UI [line 73](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerWaitlist.tsx:73): `<Select.Trigger className="account-trigger workflow-select" aria-label={label}>`
- [ ] UI [line 73](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerWaitlist.tsx:73): `<Select.Value placeholder={label}/>`
- [ ] UI [line 73](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerWaitlist.tsx:73): `<Select.Icon>`
- [ ] UI [line 73](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerWaitlist.tsx:73): `<Select.Portal>`
- [ ] UI [line 73](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerWaitlist.tsx:73): `<Select.Content position="popper" sideOffset={6} className="workflow-options">`
- [ ] UI [line 73](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerWaitlist.tsx:73): `<Select.ScrollUpButton>`
- [ ] UI [line 73](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerWaitlist.tsx:73): `<Select.Viewport>`
- [ ] UI [line 73](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerWaitlist.tsx:73): `<Select.Item key={i.value} value={i.value} className="workflow-option">`
- [ ] UI [line 73](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerWaitlist.tsx:73): `<Select.ItemText>`
- [ ] UI [line 73](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerWaitlist.tsx:73): `<Select.ItemIndicator>`
- [ ] UI [line 73](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerWaitlist.tsx:73): `<Select.ScrollDownButton>`
- [ ] State [line 85](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerWaitlist.tsx:85): `[branch, setBranch] = useState("")`
- [ ] State [line 85](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerWaitlist.tsx:85): `[service, setService] = useState("")`
- [ ] State [line 85](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerWaitlist.tsx:85): `[session, setSession] = useState("")`
- [ ] State [line 86](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerWaitlist.tsx:86): `[from, setFrom] = useState("")`
- [ ] State [line 86](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerWaitlist.tsx:86): `[through, setThrough] = useState("")`
- [ ] State [line 86](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerWaitlist.tsx:86): `[consent, setConsent] = useState(false)`
- [ ] State [line 86](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerWaitlist.tsx:86): `[page, setPage] = useState(1)`
- [ ] State [line 87](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerWaitlist.tsx:87): `[sessionPage, setSessionPage] = useState(1)`
- [ ] State [line 87](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerWaitlist.tsx:87): `[offerPage, setOfferPage] = useState(1)`
- [ ] UI [line 110](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerWaitlist.tsx:110): `<DatePicker value={from} onChange={v => { setFrom(v); if (v > through) setThrough(v); }} label={t("From date")}/>`
- [ ] UI [line 111](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerWaitlist.tsx:111): `<DatePicker value={through} min={from} onChange={setThrough} label={t("Through date")}/>`
- [ ] State [line 122](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerWaitlist.tsx:122): `[agreed, setAgreed] = useState(false)`
- [ ] State [line 122](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerWaitlist.tsx:122): `[payment, setPayment] = useState("")`
- [ ] State [line 122](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerWaitlist.tsx:122): `[enrollment, setEnrollment] = useState("")`
- [ ] State [line 123](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerWaitlist.tsx:123): `[now, setNow] = useState(Date.now())`

<a id="src-customerwallet-tsx"></a>

### src/CustomerWallet.tsx

- [ ] State [line 55](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerWallet.tsx:55): `[action, setAction] = useState<Action &#124; null>(null)`
- [ ] State [line 56](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerWallet.tsx:56): `[accepted, setAccepted] = useState(false)`
- [ ] State [line 57](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerWallet.tsx:57): `[operation, setOperation] = useState("")`
- [ ] State [line 58](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerWallet.tsx:58): `[notice, setNotice] = useState("")`
- [ ] UI [line 272](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerWallet.tsx:272): `<Dialog.Root open={Boolean(action)} onOpenChange={(value) => { if (!value && !save.isPending) setAction(null); }} >`
- [ ] UI [line 278](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerWallet.tsx:278): `<Dialog.Portal>`
- [ ] UI [line 279](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerWallet.tsx:279): `<Dialog.Overlay className="wallet-overlay" />`
- [ ] UI [line 280](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerWallet.tsx:280): `<Dialog.Content className="wallet-dialog" onEscapeKeyDown={(e) => { if (save.isPending) e.preventDefault(); }} onPointerDownOutside={(e) => { if (save.isPending) e.preventDefault(); }} >`
- [ ] UI [line 289](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerWallet.tsx:289): `<Dialog.Title>`
- [ ] UI [line 300](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerWallet.tsx:300): `<Dialog.Description>`
- [ ] UI [line 337](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerWallet.tsx:337): `<Dialog.Close className="secondary-button" disabled={save.isPending} >`
- [ ] UI [line 359](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/CustomerWallet.tsx:359): `<Dialog.Close className="wallet-close" disabled={save.isPending} aria-label={t("Close")} >`

<a id="src-i18n-tsx"></a>

### src/i18n.tsx

- [ ] State [line 47](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/i18n.tsx:47): `[locale, updateLocale] = useState<Locale>(getLocale)`

<a id="src-legal-tsx"></a>

### src/legal.tsx

- [ ] State [line 41](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/legal.tsx:41): `[acceptedKey, setAcceptedKey] = useState<string &#124; null>(null)`
- [ ] UI [line 98](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/legal.tsx:98): `<LanguageMenu />`
- [ ] State [line 124](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/legal.tsx:124): `[busy, setBusy] = useState(false)`
- [ ] State [line 125](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/legal.tsx:125): `[error, setError] = useState("")`
- [ ] UI [line 138](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/legal.tsx:138): `<RadixDialog.Root open>`
- [ ] UI [line 138](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/legal.tsx:138): `<RadixDialog.Portal>`
- [ ] UI [line 138](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/legal.tsx:138): `<RadixDialog.Overlay asChild>`
- [ ] UI [line 139](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/legal.tsx:139): `<RadixDialog.Content asChild onEscapeKeyDown={(event) => event.preventDefault()} onPointerDownOutside={(event) => event.preventDefault()}>`
- [ ] UI [line 141](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/legal.tsx:141): `<RadixDialog.Title asChild>`
- [ ] UI [line 142](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/legal.tsx:142): `<RadixDialog.Description asChild>`

<a id="src-notfoundpage-tsx"></a>

### src/NotFoundPage.tsx

- [ ] UI [line 8](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/NotFoundPage.tsx:8): `<LanguageMenu />`

<a id="src-paymentrequestpage-tsx"></a>

### src/PaymentRequestPage.tsx

- [ ] State [line 27](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/PaymentRequestPage.tsx:27): `[tipPercent, setTipPercent] = useState(0)`
- [ ] State [line 28](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/PaymentRequestPage.tsx:28): `[customTip, setCustomTip] = useState("")`
- [ ] State [line 29](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/PaymentRequestPage.tsx:29): `[saveCard, setSaveCard] = useState(false)`
- [ ] State [line 30](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/PaymentRequestPage.tsx:30): `[previewRetrySeconds, setPreviewRetrySeconds] = useState<number &#124; null>(null)`
- [ ] UI [line 204](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/PaymentRequestPage.tsx:204): `<LanguageMenu />`
- [ ] State [line 241](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/PaymentRequestPage.tsx:241): `[result,setResult]=useState(value)`

<a id="src-photogallery-tsx"></a>

### src/PhotoGallery.tsx

- [ ] State [line 6](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/PhotoGallery.tsx:6): `[index,setIndex]=useState(0)`

<a id="src-savecardpage-tsx"></a>

### src/SaveCardPage.tsx

- [ ] State [line 29](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/SaveCardPage.tsx:29): `[consented, setConsented] = useState(false)`
- [ ] UI [line 68](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/SaveCardPage.tsx:68): `<LanguageMenu />`

<a id="src-trusteddevices-tsx"></a>

### src/TrustedDevices.tsx

- [ ] State [line 9](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/TrustedDevices.tsx:9): `[pending,setPending]=useState<string&#124;null>(null)`
- [ ] State [line 9](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/TrustedDevices.tsx:9): `[busy,setBusy]=useState(false)`
- [ ] State [line 9](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/TrustedDevices.tsx:9): `[error,setError]=useState("")`

<a id="src-visitpackplanner-tsx"></a>

### src/VisitPackPlanner.tsx

- [ ] State [line 11](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/VisitPackPlanner.tsx:11): `[open,setOpen]=useState(()=>new URLSearchParams(location.search).get("pack")===id)`
- [ ] State [line 11](/Users/vensandrot/Documents/repositories/DationUS_CustomerPlatform/src/VisitPackPlanner.tsx:11): `[page,setPage]=useState(1)`
