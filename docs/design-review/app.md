# DationUS_OrgApp: route and state checklist

Source snapshot: 2026-11-06. **Inventory, not visual acceptance.** Generated from route declarations, native route files, imports, state hooks and interactive components. Dynamic branches and declarative tab arrays still require the route's manual state audit. Re-run the generator to discover new surfaces; record acceptance separately in EVIDENCE.md.

## Every route's acceptance gate

- Inventory: inspect all reachable components and enumerate tabs, query-driven views, nested editors, menus and dialogs (including role-only actions). Source marker list below is a discovery aid, not proof of exhaustiveness.
- Data: loading, empty, populated, pagination/filter/search, stale/deleted record, read failure and retry. Mark genuinely inapplicable cases with a reason.
- Editing: validation, dirty/back/cancel, pending/double submit, success, failure before submission, uncertain response after submission, retry/recovery. Never fabricate payment success.
- Access: signed out/expired, restricted role/branch, deep link, revoked permission and account change.
- Visual: website 320/430/768/1280; native phone portrait and tablet portrait/landscape. Normal text by default; controlled large-text check then restore. en/es/ru; light/dark; keyboard focus, reduced motion and screen reader.
- Evidence: exact URL/state/role/locale/theme/viewport, screenshot, observed result and fix/check. A redirect to login does not verify the protected page.

## Routes (65)

### APP-001 — `/+not-found`

Entry: [src/app/+not-found.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/+not-found.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/components/ui.tsx](#src-components-ui-tsx), [src/design/motion.tsx](#src-design-motion-tsx)

### APP-002 — `/action-inbox`

Entry: [src/app/action-inbox.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/action-inbox.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/app/action-inbox.tsx](#src-app-action-inbox-tsx), [src/components/ui.tsx](#src-components-ui-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx), [src/components/DetailedPagination.tsx](#src-components-detailedpagination-tsx), [src/components/WorkflowControls.tsx](#src-components-workflowcontrols-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx), [src/components/Choice.tsx](#src-components-choice-tsx), [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/components/Field.tsx](#src-components-field-tsx)

### APP-003 — `/appearance`

Entry: [src/app/appearance.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/appearance.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: No markers detected; inspect page manually.

### APP-004 — `/booking/[id]`

Entry: [src/app/booking/[id].tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/booking/[id].tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/components/BookingExtras.tsx](#src-components-bookingextras-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/bookings/BookingPanels.tsx](#src-components-bookings-bookingpanels-tsx), [src/components/ui.tsx](#src-components-ui-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx), [src/components/Field.tsx](#src-components-field-tsx), [src/components/WorkflowControls.tsx](#src-components-workflowcontrols-tsx), [src/components/Choice.tsx](#src-components-choice-tsx), [src/components/DetailedPagination.tsx](#src-components-detailedpagination-tsx), [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/components/Payments.tsx](#src-components-payments-tsx), [src/components/BookingFinancialActions.tsx](#src-components-bookingfinancialactions-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx), [src/components/bookings/ManagementPaymentRequests.tsx](#src-components-bookings-managementpaymentrequests-tsx), [src/components/ToggleField.tsx](#src-components-togglefield-tsx), [src/components/bookings/BookingManagement.tsx](#src-components-bookings-bookingmanagement-tsx), [src/components/DateField.tsx](#src-components-datefield-tsx)

### APP-005 — `/booking/new`

Entry: [src/app/booking/new.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/booking/new.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/app/booking/new.tsx](#src-app-booking-new-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/ui.tsx](#src-components-ui-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/components/FormSheet.tsx](#src-components-formsheet-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx), [src/components/Field.tsx](#src-components-field-tsx), [src/components/DateField.tsx](#src-components-datefield-tsx), [src/components/TimeField.tsx](#src-components-timefield-tsx), [src/components/WorkflowControls.tsx](#src-components-workflowcontrols-tsx), [src/components/Choice.tsx](#src-components-choice-tsx), [src/components/DetailedPagination.tsx](#src-components-detailedpagination-tsx), [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx)

### APP-006 — `/booking/payments/[id]`

Entry: [src/app/booking/payments/[id].tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/booking/payments/[id].tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/ui.tsx](#src-components-ui-tsx), [src/components/bookings/ManagementPaymentRequests.tsx](#src-components-bookings-managementpaymentrequests-tsx), [src/components/Field.tsx](#src-components-field-tsx), [src/components/ToggleField.tsx](#src-components-togglefield-tsx), [src/components/Payments.tsx](#src-components-payments-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/components/BookingFinancialActions.tsx](#src-components-bookingfinancialactions-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx), [src/components/WorkflowControls.tsx](#src-components-workflowcontrols-tsx), [src/components/Choice.tsx](#src-components-choice-tsx), [src/components/DetailedPagination.tsx](#src-components-detailedpagination-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx)

### APP-007 — `/booking-recovery`

Entry: [src/app/booking-recovery.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/booking-recovery.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/app/booking-recovery.tsx](#src-app-booking-recovery-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/components/ui.tsx](#src-components-ui-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx), [src/components/WorkflowControls.tsx](#src-components-workflowcontrols-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx), [src/components/Choice.tsx](#src-components-choice-tsx), [src/components/DetailedPagination.tsx](#src-components-detailedpagination-tsx), [src/components/Field.tsx](#src-components-field-tsx), [src/components/DateField.tsx](#src-components-datefield-tsx)

### APP-008 — `/bookings`

Entry: [src/app/bookings.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/bookings.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/app/bookings.tsx](#src-app-bookings-tsx), [src/components/bookings/BookingFiltersPanel.tsx](#src-components-bookings-bookingfilterspanel-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/ui.tsx](#src-components-ui-tsx), [src/components/bookings/BookingManagement.tsx](#src-components-bookings-bookingmanagement-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx), [src/components/Field.tsx](#src-components-field-tsx), [src/components/DateField.tsx](#src-components-datefield-tsx), [src/components/WorkflowControls.tsx](#src-components-workflowcontrols-tsx), [src/components/Choice.tsx](#src-components-choice-tsx), [src/components/DetailedPagination.tsx](#src-components-detailedpagination-tsx), [src/components/ToggleField.tsx](#src-components-togglefield-tsx), [src/components/CsvExport.tsx](#src-components-csvexport-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx), [src/components/BookingCalendar.tsx](#src-components-bookingcalendar-tsx), [src/components/SegmentedControl.tsx](#src-components-segmentedcontrol-tsx)

### APP-009 — `/branch/edit/[id]`

Entry: [src/app/branch/edit/[id].tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/branch/edit/[id].tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/components/ui.tsx](#src-components-ui-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/BranchEditor.tsx](#src-components-brancheditor-tsx), [src/components/BranchTools.tsx](#src-components-branchtools-tsx), [src/components/CollapsibleContent.tsx](#src-components-collapsiblecontent-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/components/DetailedPagination.tsx](#src-components-detailedpagination-tsx), [src/components/WorkflowControls.tsx](#src-components-workflowcontrols-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx), [src/components/Choice.tsx](#src-components-choice-tsx), [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/components/Field.tsx](#src-components-field-tsx), [src/components/BranchWorkerPicker.tsx](#src-components-branchworkerpicker-tsx), [src/components/UserAvatar.tsx](#src-components-useravatar-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx), [src/components/FormSheet.tsx](#src-components-formsheet-tsx), [src/components/DateField.tsx](#src-components-datefield-tsx), [src/components/TimeField.tsx](#src-components-timefield-tsx), [src/components/Schedules.tsx](#src-components-schedules-tsx), [src/components/OpeningHoursEditor.tsx](#src-components-openinghourseditor-tsx), [src/components/SegmentedControl.tsx](#src-components-segmentedcontrol-tsx), [src/components/ServiceBranches.tsx](#src-components-servicebranches-tsx), [src/components/ServiceAssignments.tsx](#src-components-serviceassignments-tsx), [src/components/AssignmentSettings.tsx](#src-components-assignmentsettings-tsx), [src/components/PaymentPolicyFields.tsx](#src-components-paymentpolicyfields-tsx), [src/components/ToggleField.tsx](#src-components-togglefield-tsx), [src/components/AssignmentPaymentFields.tsx](#src-components-assignmentpaymentfields-tsx), [src/components/ServiceTools.tsx](#src-components-servicetools-tsx), [src/components/ServiceAddonEditor.tsx](#src-components-serviceaddoneditor-tsx), [src/components/TabPanel.tsx](#src-components-tabpanel-tsx), [src/components/OrganizationTranslations.tsx](#src-components-organizationtranslations-tsx), [src/components/RecordActivity.tsx](#src-components-recordactivity-tsx), [src/components/ServiceAuditHistory.tsx](#src-components-serviceaudithistory-tsx), [src/components/ReviewsPanel.tsx](#src-components-reviewspanel-tsx), [src/components/LocationMap.tsx](#src-components-locationmap-tsx), [src/components/PhotoGallery.tsx](#src-components-photogallery-tsx), [src/components/ReorderablePhotos.tsx](#src-components-reorderablephotos-tsx), [src/components/EntityImage.tsx](#src-components-entityimage-tsx)

### APP-010 — `/branch/new`

Entry: [src/app/branch/new.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/branch/new.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/components/ui.tsx](#src-components-ui-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/BranchEditor.tsx](#src-components-brancheditor-tsx), [src/components/BranchTools.tsx](#src-components-branchtools-tsx), [src/components/CollapsibleContent.tsx](#src-components-collapsiblecontent-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/components/DetailedPagination.tsx](#src-components-detailedpagination-tsx), [src/components/WorkflowControls.tsx](#src-components-workflowcontrols-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx), [src/components/Choice.tsx](#src-components-choice-tsx), [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/components/Field.tsx](#src-components-field-tsx), [src/components/BranchWorkerPicker.tsx](#src-components-branchworkerpicker-tsx), [src/components/UserAvatar.tsx](#src-components-useravatar-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx), [src/components/FormSheet.tsx](#src-components-formsheet-tsx), [src/components/DateField.tsx](#src-components-datefield-tsx), [src/components/TimeField.tsx](#src-components-timefield-tsx), [src/components/Schedules.tsx](#src-components-schedules-tsx), [src/components/OpeningHoursEditor.tsx](#src-components-openinghourseditor-tsx), [src/components/SegmentedControl.tsx](#src-components-segmentedcontrol-tsx), [src/components/ServiceBranches.tsx](#src-components-servicebranches-tsx), [src/components/ServiceAssignments.tsx](#src-components-serviceassignments-tsx), [src/components/AssignmentSettings.tsx](#src-components-assignmentsettings-tsx), [src/components/PaymentPolicyFields.tsx](#src-components-paymentpolicyfields-tsx), [src/components/ToggleField.tsx](#src-components-togglefield-tsx), [src/components/AssignmentPaymentFields.tsx](#src-components-assignmentpaymentfields-tsx), [src/components/ServiceTools.tsx](#src-components-servicetools-tsx), [src/components/ServiceAddonEditor.tsx](#src-components-serviceaddoneditor-tsx), [src/components/TabPanel.tsx](#src-components-tabpanel-tsx), [src/components/OrganizationTranslations.tsx](#src-components-organizationtranslations-tsx), [src/components/RecordActivity.tsx](#src-components-recordactivity-tsx), [src/components/ServiceAuditHistory.tsx](#src-components-serviceaudithistory-tsx), [src/components/ReviewsPanel.tsx](#src-components-reviewspanel-tsx), [src/components/LocationMap.tsx](#src-components-locationmap-tsx), [src/components/PhotoGallery.tsx](#src-components-photogallery-tsx), [src/components/ReorderablePhotos.tsx](#src-components-reorderablephotos-tsx), [src/components/EntityImage.tsx](#src-components-entityimage-tsx)

### APP-011 — `/branches`

Entry: [src/app/branches.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/branches.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/components/ui.tsx](#src-components-ui-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/Directory.tsx](#src-components-directory-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/components/ResponsiveGrid.tsx](#src-components-responsivegrid-tsx), [src/components/DirectoryActions.tsx](#src-components-directoryactions-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx), [src/components/Field.tsx](#src-components-field-tsx), [src/components/WorkflowControls.tsx](#src-components-workflowcontrols-tsx), [src/components/Choice.tsx](#src-components-choice-tsx), [src/components/DetailedPagination.tsx](#src-components-detailedpagination-tsx), [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx)

### APP-012 — `/categories`

Entry: [src/app/categories.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/categories.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/app/categories.tsx](#src-app-categories-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/ui.tsx](#src-components-ui-tsx), [src/components/OrganizationTranslations.tsx](#src-components-organizationtranslations-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx), [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/components/Field.tsx](#src-components-field-tsx), [src/components/WorkflowControls.tsx](#src-components-workflowcontrols-tsx), [src/components/Choice.tsx](#src-components-choice-tsx), [src/components/DetailedPagination.tsx](#src-components-detailedpagination-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx), [src/components/EntityImage.tsx](#src-components-entityimage-tsx), [src/components/ReorderablePhotos.tsx](#src-components-reorderablephotos-tsx), [src/components/FormSheet.tsx](#src-components-formsheet-tsx), [src/components/DateField.tsx](#src-components-datefield-tsx), [src/components/TimeField.tsx](#src-components-timefield-tsx)

### APP-013 — `/class/[id]`

Entry: [src/app/class/[id].tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/class/[id].tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/components/DetailedPagination.tsx](#src-components-detailedpagination-tsx), [src/components/WorkflowControls.tsx](#src-components-workflowcontrols-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx), [src/components/ui.tsx](#src-components-ui-tsx), [src/components/Choice.tsx](#src-components-choice-tsx), [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/components/Field.tsx](#src-components-field-tsx), [src/components/ClassManagement.tsx](#src-components-classmanagement-tsx), [src/components/ClassActivity.tsx](#src-components-classactivity-tsx), [src/components/CollapsibleContent.tsx](#src-components-collapsiblecontent-tsx), [src/components/EnrollmentDirectoryRow.tsx](#src-components-enrollmentdirectoryrow-tsx), [src/components/EnrollmentActions.tsx](#src-components-enrollmentactions-tsx), [src/components/DateField.tsx](#src-components-datefield-tsx), [src/components/TimeField.tsx](#src-components-timefield-tsx), [src/components/EnrollmentReview.tsx](#src-components-enrollmentreview-tsx), [src/components/FormSheet.tsx](#src-components-formsheet-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx)

### APP-014 — `/class-program/new`

Entry: [src/app/class-program/new.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/class-program/new.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/components/ui.tsx](#src-components-ui-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/ServiceCreate.tsx](#src-components-servicecreate-tsx), [src/components/PaymentPolicyFields.tsx](#src-components-paymentpolicyfields-tsx), [src/components/Field.tsx](#src-components-field-tsx), [src/components/ToggleField.tsx](#src-components-togglefield-tsx), [src/components/WorkflowControls.tsx](#src-components-workflowcontrols-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx), [src/components/Choice.tsx](#src-components-choice-tsx), [src/components/DetailedPagination.tsx](#src-components-detailedpagination-tsx), [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/components/ResponsiveGrid.tsx](#src-components-responsivegrid-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx)

### APP-015 — `/classes`

Entry: [src/app/classes.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/classes.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/app/classes.tsx](#src-app-classes-tsx), [src/components/SegmentedControl.tsx](#src-components-segmentedcontrol-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/ui.tsx](#src-components-ui-tsx), [src/components/ClassCalendar.tsx](#src-components-classcalendar-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx), [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/components/ClassManagement.tsx](#src-components-classmanagement-tsx), [src/components/ClassActivity.tsx](#src-components-classactivity-tsx), [src/components/CollapsibleContent.tsx](#src-components-collapsiblecontent-tsx), [src/components/EnrollmentDirectoryRow.tsx](#src-components-enrollmentdirectoryrow-tsx), [src/components/EnrollmentActions.tsx](#src-components-enrollmentactions-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx), [src/components/Field.tsx](#src-components-field-tsx), [src/components/DateField.tsx](#src-components-datefield-tsx), [src/components/TimeField.tsx](#src-components-timefield-tsx), [src/components/WorkflowControls.tsx](#src-components-workflowcontrols-tsx), [src/components/Choice.tsx](#src-components-choice-tsx), [src/components/DetailedPagination.tsx](#src-components-detailedpagination-tsx), [src/components/EnrollmentReview.tsx](#src-components-enrollmentreview-tsx), [src/components/FormSheet.tsx](#src-components-formsheet-tsx), [src/components/Directory.tsx](#src-components-directory-tsx), [src/components/ResponsiveGrid.tsx](#src-components-responsivegrid-tsx), [src/components/DirectoryActions.tsx](#src-components-directoryactions-tsx)

### APP-016 — `/create-organization`

Entry: [src/app/create-organization.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/create-organization.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/app/create-organization.tsx](#src-app-create-organization-tsx), [src/components/ui.tsx](#src-components-ui-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx), [src/components/Field.tsx](#src-components-field-tsx), [src/components/WorkflowControls.tsx](#src-components-workflowcontrols-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx), [src/components/Choice.tsx](#src-components-choice-tsx), [src/components/DetailedPagination.tsx](#src-components-detailedpagination-tsx), [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/components/SettingsForms.tsx](#src-components-settingsforms-tsx), [src/components/EntityImage.tsx](#src-components-entityimage-tsx), [src/components/ToggleField.tsx](#src-components-togglefield-tsx)

### APP-017 — `/customer/edit/[id]`

Entry: [src/app/customer/edit/[id].tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/customer/edit/[id].tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/components/ui.tsx](#src-components-ui-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/CustomerEditor.tsx](#src-components-customereditor-tsx), [src/components/Field.tsx](#src-components-field-tsx), [src/components/Choice.tsx](#src-components-choice-tsx), [src/components/DetailedPagination.tsx](#src-components-detailedpagination-tsx), [src/components/WorkflowControls.tsx](#src-components-workflowcontrols-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx), [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/components/ToggleField.tsx](#src-components-togglefield-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx)

### APP-018 — `/customer/new`

Entry: [src/app/customer/new.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/customer/new.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/components/ui.tsx](#src-components-ui-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/CustomerEditor.tsx](#src-components-customereditor-tsx), [src/components/Field.tsx](#src-components-field-tsx), [src/components/Choice.tsx](#src-components-choice-tsx), [src/components/DetailedPagination.tsx](#src-components-detailedpagination-tsx), [src/components/WorkflowControls.tsx](#src-components-workflowcontrols-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx), [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/components/ToggleField.tsx](#src-components-togglefield-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx)

### APP-019 — `/customer-follow-up`

Entry: [src/app/customer-follow-up/index.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/customer-follow-up/index.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/components/Retention.tsx](#src-components-retention-tsx), [src/components/ResponsiveGrid.tsx](#src-components-responsivegrid-tsx), [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/ui.tsx](#src-components-ui-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx), [src/components/DetailedPagination.tsx](#src-components-detailedpagination-tsx), [src/components/WorkflowControls.tsx](#src-components-workflowcontrols-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx), [src/components/Choice.tsx](#src-components-choice-tsx), [src/components/Field.tsx](#src-components-field-tsx)

### APP-020 — `/customer-follow-up/settings`

Entry: [src/app/customer-follow-up/settings.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/customer-follow-up/settings.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/components/Retention.tsx](#src-components-retention-tsx), [src/components/ResponsiveGrid.tsx](#src-components-responsivegrid-tsx), [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/ui.tsx](#src-components-ui-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx), [src/components/DetailedPagination.tsx](#src-components-detailedpagination-tsx), [src/components/WorkflowControls.tsx](#src-components-workflowcontrols-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx), [src/components/Choice.tsx](#src-components-choice-tsx), [src/components/Field.tsx](#src-components-field-tsx)

### APP-021 — `/customer-invite/[token]`

Entry: [src/app/customer-invite/[token].tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/customer-invite/[token].tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/components/CustomerHandoff.tsx](#src-components-customerhandoff-tsx), [src/components/AuthLayout.tsx](#src-components-authlayout-tsx), [src/components/ui.tsx](#src-components-ui-tsx), [src/design/motion.tsx](#src-design-motion-tsx)

### APP-022 — `/customers`

Entry: [src/app/customers.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/customers.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/components/ui.tsx](#src-components-ui-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/Directory.tsx](#src-components-directory-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/components/ResponsiveGrid.tsx](#src-components-responsivegrid-tsx), [src/components/DirectoryActions.tsx](#src-components-directoryactions-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx), [src/components/Field.tsx](#src-components-field-tsx), [src/components/WorkflowControls.tsx](#src-components-workflowcontrols-tsx), [src/components/Choice.tsx](#src-components-choice-tsx), [src/components/DetailedPagination.tsx](#src-components-detailedpagination-tsx), [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx)

### APP-023 — `/dashboard`

Entry: [src/app/dashboard.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/dashboard.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/app/dashboard.tsx](#src-app-dashboard-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/SegmentedControl.tsx](#src-components-segmentedcontrol-tsx), [src/components/ui.tsx](#src-components-ui-tsx), [src/components/DashboardConfirm.tsx](#src-components-dashboardconfirm-tsx), [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx), [src/components/ResponsiveGrid.tsx](#src-components-responsivegrid-tsx), [src/components/TabPanel.tsx](#src-components-tabpanel-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx), [src/components/WorkflowControls.tsx](#src-components-workflowcontrols-tsx), [src/components/Choice.tsx](#src-components-choice-tsx), [src/components/DetailedPagination.tsx](#src-components-detailedpagination-tsx), [src/components/Field.tsx](#src-components-field-tsx), [src/components/DateField.tsx](#src-components-datefield-tsx), [src/components/DashboardCharts.tsx](#src-components-dashboardcharts-tsx)

### APP-024 — `/day-closures`

Entry: [src/app/day-closures.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/day-closures.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/app/day-closures.tsx](#src-app-day-closures-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/components/ui.tsx](#src-components-ui-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx), [src/components/WorkflowControls.tsx](#src-components-workflowcontrols-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx), [src/components/Choice.tsx](#src-components-choice-tsx), [src/components/DetailedPagination.tsx](#src-components-detailedpagination-tsx), [src/components/Field.tsx](#src-components-field-tsx), [src/components/DateField.tsx](#src-components-datefield-tsx)

### APP-025 — `/docs`

Entry: [src/app/docs.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/docs.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/app/docs.tsx](#src-app-docs-tsx), [src/components/ui.tsx](#src-components-ui-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx), [src/components/DetailedPagination.tsx](#src-components-detailedpagination-tsx), [src/components/WorkflowControls.tsx](#src-components-workflowcontrols-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx), [src/components/Choice.tsx](#src-components-choice-tsx), [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/components/Field.tsx](#src-components-field-tsx)

### APP-026 — `/enrollment/[id]`

Entry: [src/app/enrollment/[id].tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/enrollment/[id].tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/app/enrollment/[id].tsx](#src-app-enrollment--id--tsx), [src/components/EnrollmentReview.tsx](#src-components-enrollmentreview-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/ui.tsx](#src-components-ui-tsx), [src/components/Field.tsx](#src-components-field-tsx), [src/components/WorkflowControls.tsx](#src-components-workflowcontrols-tsx), [src/components/Choice.tsx](#src-components-choice-tsx), [src/components/DetailedPagination.tsx](#src-components-detailedpagination-tsx), [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/components/EnrollmentActions.tsx](#src-components-enrollmentactions-tsx), [src/components/DateField.tsx](#src-components-datefield-tsx), [src/components/TimeField.tsx](#src-components-timefield-tsx), [src/components/RelatedBookings.tsx](#src-components-relatedbookings-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx)

### APP-027 — `/forgot-password`

Entry: [src/app/forgot-password.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/forgot-password.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/app/forgot-password.tsx](#src-app-forgot-password-tsx), [src/components/OtpInput.tsx](#src-components-otpinput-tsx), [src/components/ui.tsx](#src-components-ui-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/AuthLayout.tsx](#src-components-authlayout-tsx), [src/components/PasswordField.tsx](#src-components-passwordfield-tsx), [src/components/Field.tsx](#src-components-field-tsx)

### APP-028 — `/home`

Entry: [src/app/home.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/home.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: No markers detected; inspect page manually.

### APP-029 — `/`

Entry: [src/app/index.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/index.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: No markers detected; inspect page manually.

### APP-030 — `/intake-forms/[id]`

Entry: [src/app/intake-forms/[id].tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/intake-forms/[id].tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/components/IntakeForms.tsx](#src-components-intakeforms-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/components/ui.tsx](#src-components-ui-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx), [src/components/WorkflowControls.tsx](#src-components-workflowcontrols-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx), [src/components/Choice.tsx](#src-components-choice-tsx), [src/components/DetailedPagination.tsx](#src-components-detailedpagination-tsx), [src/components/Field.tsx](#src-components-field-tsx)

### APP-031 — `/intake-forms`

Entry: [src/app/intake-forms/index.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/intake-forms/index.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/components/IntakeForms.tsx](#src-components-intakeforms-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/components/ui.tsx](#src-components-ui-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx), [src/components/WorkflowControls.tsx](#src-components-workflowcontrols-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx), [src/components/Choice.tsx](#src-components-choice-tsx), [src/components/DetailedPagination.tsx](#src-components-detailedpagination-tsx), [src/components/Field.tsx](#src-components-field-tsx)

### APP-032 — `/invite/[token]`

Entry: [src/app/invite/[token].tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/invite/[token].tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/app/invite/[token].tsx](#src-app-invite--token--tsx), [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/UserAvatar.tsx](#src-components-useravatar-tsx), [src/components/ui.tsx](#src-components-ui-tsx), [src/components/AuthLayout.tsx](#src-components-authlayout-tsx), [src/components/Field.tsx](#src-components-field-tsx)

### APP-033 — `/legal/[document]`

Entry: [src/app/legal/[document].tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/legal/[document].tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/components/DetailedPagination.tsx](#src-components-detailedpagination-tsx), [src/components/WorkflowControls.tsx](#src-components-workflowcontrols-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx), [src/components/ui.tsx](#src-components-ui-tsx), [src/components/Choice.tsx](#src-components-choice-tsx), [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/components/Field.tsx](#src-components-field-tsx)

### APP-034 — `/legal-acceptance`

Entry: [src/app/legal-acceptance.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/legal-acceptance.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/app/legal-acceptance.tsx](#src-app-legal-acceptance-tsx), [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/ui.tsx](#src-components-ui-tsx)

### APP-035 — `/login`

Entry: [src/app/login.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/login.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/app/login.tsx](#src-app-login-tsx), [src/components/OtpInput.tsx](#src-components-otpinput-tsx), [src/components/ui.tsx](#src-components-ui-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/BiometricSignInOffer.tsx](#src-components-biometricsigninoffer-tsx), [src/components/AuthLayout.tsx](#src-components-authlayout-tsx), [src/components/Field.tsx](#src-components-field-tsx)

### APP-036 — `/module/[id]`

Entry: [src/app/module/[id].tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/module/[id].tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: No markers detected; inspect page manually.

### APP-037 — `/my-bookings/new`

Entry: [src/app/my-bookings/new.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/my-bookings/new.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/app/my-bookings/new.tsx](#src-app-my-bookings-new-tsx), [src/components/DetailedPagination.tsx](#src-components-detailedpagination-tsx), [src/components/WorkflowControls.tsx](#src-components-workflowcontrols-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx), [src/components/ui.tsx](#src-components-ui-tsx), [src/components/Choice.tsx](#src-components-choice-tsx), [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/components/Field.tsx](#src-components-field-tsx), [src/components/DateField.tsx](#src-components-datefield-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx)

### APP-038 — `/my-calendar`

Entry: [src/app/my-calendar.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/my-calendar.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/components/WorkerAppointments.tsx](#src-components-workerappointments-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/ui.tsx](#src-components-ui-tsx), [src/components/WorkerWeek.tsx](#src-components-workerweek-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx), [src/components/WorkerActions.tsx](#src-components-workeractions-tsx), [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/components/Field.tsx](#src-components-field-tsx), [src/components/DetailedPagination.tsx](#src-components-detailedpagination-tsx), [src/components/WorkflowControls.tsx](#src-components-workflowcontrols-tsx), [src/components/Choice.tsx](#src-components-choice-tsx)

### APP-039 — `/my-day`

Entry: [src/app/my-day.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/my-day.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/components/WorkerAppointments.tsx](#src-components-workerappointments-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/ui.tsx](#src-components-ui-tsx), [src/components/WorkerWeek.tsx](#src-components-workerweek-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx), [src/components/WorkerActions.tsx](#src-components-workeractions-tsx), [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/components/Field.tsx](#src-components-field-tsx), [src/components/DetailedPagination.tsx](#src-components-detailedpagination-tsx), [src/components/WorkflowControls.tsx](#src-components-workflowcontrols-tsx), [src/components/Choice.tsx](#src-components-choice-tsx)

### APP-040 — `/notifications`

Entry: [src/app/notifications.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/notifications.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/app/notifications.tsx](#src-app-notifications-tsx), [src/components/ui.tsx](#src-components-ui-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/NotificationFeed.tsx](#src-components-notificationfeed-tsx), [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/components/TabPanel.tsx](#src-components-tabpanel-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx)

### APP-041 — `/open`

Entry: [src/app/open.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/open.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/app/open.tsx](#src-app-open-tsx), [src/components/ui.tsx](#src-components-ui-tsx), [src/design/motion.tsx](#src-design-motion-tsx)

### APP-042 — `/organization-settings`

Entry: [src/app/organization-settings.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/organization-settings.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/app/organization-settings.tsx](#src-app-organization-settings-tsx), [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/ui.tsx](#src-components-ui-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx), [src/components/TabPanel.tsx](#src-components-tabpanel-tsx), [src/components/SettingsForms.tsx](#src-components-settingsforms-tsx), [src/components/EntityImage.tsx](#src-components-entityimage-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx), [src/components/ToggleField.tsx](#src-components-togglefield-tsx), [src/components/Field.tsx](#src-components-field-tsx), [src/components/WorkflowControls.tsx](#src-components-workflowcontrols-tsx), [src/components/Choice.tsx](#src-components-choice-tsx), [src/components/DetailedPagination.tsx](#src-components-detailedpagination-tsx), [src/components/OrganizationPayments.tsx](#src-components-organizationpayments-tsx), [src/components/OrganizationTranslations.tsx](#src-components-organizationtranslations-tsx)

### APP-043 — `/organizations`

Entry: [src/app/organizations.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/organizations.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/ui.tsx](#src-components-ui-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx)

### APP-044 — `/pay/[token]`

Entry: [src/app/pay/[token].tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/pay/[token].tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/components/CustomerHandoff.tsx](#src-components-customerhandoff-tsx), [src/components/AuthLayout.tsx](#src-components-authlayout-tsx), [src/components/ui.tsx](#src-components-ui-tsx), [src/design/motion.tsx](#src-design-motion-tsx)

### APP-045 — `/photos/[kind]/[id]`

Entry: [src/app/photos/[kind]/[id].tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/photos/[kind]/[id].tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/components/ui.tsx](#src-components-ui-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx), [src/components/EntityImage.tsx](#src-components-entityimage-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx), [src/components/PhotoGallery.tsx](#src-components-photogallery-tsx), [src/components/ReorderablePhotos.tsx](#src-components-reorderablephotos-tsx), [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx)

### APP-046 — `/profile/setup`

Entry: [src/app/profile/setup.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/profile/setup.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/app/profile/setup.tsx](#src-app-profile-setup-tsx), [src/components/AuthLayout.tsx](#src-components-authlayout-tsx), [src/components/ui.tsx](#src-components-ui-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/EntityImage.tsx](#src-components-entityimage-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx)

### APP-047 — `/profile`

Entry: [src/app/profile.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/profile.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/app/profile.tsx](#src-app-profile-tsx), [src/components/AccountSettingsForms.tsx](#src-components-accountsettingsforms-tsx), [src/components/OtpInput.tsx](#src-components-otpinput-tsx), [src/components/ui.tsx](#src-components-ui-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/TrustedDevices.tsx](#src-components-trusteddevices-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/components/Field.tsx](#src-components-field-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx), [src/components/BiometricSettings.tsx](#src-components-biometricsettings-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx), [src/components/TabPanel.tsx](#src-components-tabpanel-tsx), [src/components/EntityImage.tsx](#src-components-entityimage-tsx)

### APP-048 — `/record/[kind]/[id]`

Entry: [src/app/record/[kind]/[id].tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/record/[kind]/[id].tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/app/record/[kind]/[id].tsx](#src-app-record--kind---id--tsx), [src/components/ServiceWorkspace.tsx](#src-components-serviceworkspace-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/ui.tsx](#src-components-ui-tsx), [src/components/DetailedPagination.tsx](#src-components-detailedpagination-tsx), [src/components/WorkflowControls.tsx](#src-components-workflowcontrols-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx), [src/components/Choice.tsx](#src-components-choice-tsx), [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/components/Field.tsx](#src-components-field-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx), [src/components/TabPanel.tsx](#src-components-tabpanel-tsx), [src/components/ServiceCreate.tsx](#src-components-servicecreate-tsx), [src/components/PaymentPolicyFields.tsx](#src-components-paymentpolicyfields-tsx), [src/components/ToggleField.tsx](#src-components-togglefield-tsx), [src/components/ResponsiveGrid.tsx](#src-components-responsivegrid-tsx), [src/components/ServiceBranches.tsx](#src-components-servicebranches-tsx), [src/components/FormSheet.tsx](#src-components-formsheet-tsx), [src/components/DateField.tsx](#src-components-datefield-tsx), [src/components/TimeField.tsx](#src-components-timefield-tsx), [src/components/ServiceTools.tsx](#src-components-servicetools-tsx), [src/components/ServiceAddonEditor.tsx](#src-components-serviceaddoneditor-tsx), [src/components/OrganizationTranslations.tsx](#src-components-organizationtranslations-tsx), [src/components/PhotoGallery.tsx](#src-components-photogallery-tsx), [src/components/ReorderablePhotos.tsx](#src-components-reorderablephotos-tsx), [src/components/EntityImage.tsx](#src-components-entityimage-tsx), [src/components/RecordActivity.tsx](#src-components-recordactivity-tsx), [src/components/ServiceAuditHistory.tsx](#src-components-serviceaudithistory-tsx), [src/components/ReviewsPanel.tsx](#src-components-reviewspanel-tsx), [src/components/DirectoryActions.tsx](#src-components-directoryactions-tsx), [src/components/CustomerWorkspace.tsx](#src-components-customerworkspace-tsx), [src/components/CustomerTools.tsx](#src-components-customertools-tsx), [src/components/RelatedBookings.tsx](#src-components-relatedbookings-tsx), [src/components/BranchEditor.tsx](#src-components-brancheditor-tsx), [src/components/BranchTools.tsx](#src-components-branchtools-tsx), [src/components/CollapsibleContent.tsx](#src-components-collapsiblecontent-tsx), [src/components/BranchWorkerPicker.tsx](#src-components-branchworkerpicker-tsx), [src/components/UserAvatar.tsx](#src-components-useravatar-tsx), [src/components/Schedules.tsx](#src-components-schedules-tsx), [src/components/OpeningHoursEditor.tsx](#src-components-openinghourseditor-tsx), [src/components/SegmentedControl.tsx](#src-components-segmentedcontrol-tsx), [src/components/ServiceAssignments.tsx](#src-components-serviceassignments-tsx), [src/components/AssignmentSettings.tsx](#src-components-assignmentsettings-tsx), [src/components/AssignmentPaymentFields.tsx](#src-components-assignmentpaymentfields-tsx), [src/components/LocationMap.tsx](#src-components-locationmap-tsx), [src/components/PaymentPolicyOverride.tsx](#src-components-paymentpolicyoverride-tsx), [src/components/ServicePrice.tsx](#src-components-serviceprice-tsx), [src/components/Directory.tsx](#src-components-directory-tsx)

### APP-049 — `/recovery-report`

Entry: [src/app/recovery-report.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/recovery-report.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/app/recovery-report.tsx](#src-app-recovery-report-tsx), [src/components/RecoveryChart.tsx](#src-components-recoverychart-tsx), [src/components/ui.tsx](#src-components-ui-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx), [src/components/WorkflowControls.tsx](#src-components-workflowcontrols-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx), [src/components/Choice.tsx](#src-components-choice-tsx), [src/components/DetailedPagination.tsx](#src-components-detailedpagination-tsx), [src/components/Field.tsx](#src-components-field-tsx)

### APP-050 — `/register`

Entry: [src/app/register.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/register.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/app/register.tsx](#src-app-register-tsx), [src/components/OtpInput.tsx](#src-components-otpinput-tsx), [src/components/ui.tsx](#src-components-ui-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/AuthLayout.tsx](#src-components-authlayout-tsx), [src/components/PasswordField.tsx](#src-components-passwordfield-tsx), [src/components/Field.tsx](#src-components-field-tsx)

### APP-051 — `/save-card/[token]`

Entry: [src/app/save-card/[token].tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/save-card/[token].tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/components/CustomerHandoff.tsx](#src-components-customerhandoff-tsx), [src/components/AuthLayout.tsx](#src-components-authlayout-tsx), [src/components/ui.tsx](#src-components-ui-tsx), [src/design/motion.tsx](#src-design-motion-tsx)

### APP-052 — `/service/edit/[id]`

Entry: [src/app/service/edit/[id].tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/service/edit/[id].tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/components/ui.tsx](#src-components-ui-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/ServiceWorkspace.tsx](#src-components-serviceworkspace-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/components/DetailedPagination.tsx](#src-components-detailedpagination-tsx), [src/components/WorkflowControls.tsx](#src-components-workflowcontrols-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx), [src/components/Choice.tsx](#src-components-choice-tsx), [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/components/Field.tsx](#src-components-field-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx), [src/components/TabPanel.tsx](#src-components-tabpanel-tsx), [src/components/ServiceCreate.tsx](#src-components-servicecreate-tsx), [src/components/PaymentPolicyFields.tsx](#src-components-paymentpolicyfields-tsx), [src/components/ToggleField.tsx](#src-components-togglefield-tsx), [src/components/ResponsiveGrid.tsx](#src-components-responsivegrid-tsx), [src/components/ServiceBranches.tsx](#src-components-servicebranches-tsx), [src/components/FormSheet.tsx](#src-components-formsheet-tsx), [src/components/DateField.tsx](#src-components-datefield-tsx), [src/components/TimeField.tsx](#src-components-timefield-tsx), [src/components/ServiceTools.tsx](#src-components-servicetools-tsx), [src/components/ServiceAddonEditor.tsx](#src-components-serviceaddoneditor-tsx), [src/components/OrganizationTranslations.tsx](#src-components-organizationtranslations-tsx), [src/components/PhotoGallery.tsx](#src-components-photogallery-tsx), [src/components/ReorderablePhotos.tsx](#src-components-reorderablephotos-tsx), [src/components/EntityImage.tsx](#src-components-entityimage-tsx), [src/components/RecordActivity.tsx](#src-components-recordactivity-tsx), [src/components/ServiceAuditHistory.tsx](#src-components-serviceaudithistory-tsx), [src/components/ReviewsPanel.tsx](#src-components-reviewspanel-tsx), [src/components/DirectoryActions.tsx](#src-components-directoryactions-tsx)

### APP-053 — `/service/new`

Entry: [src/app/service/new.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/service/new.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/components/ui.tsx](#src-components-ui-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/ServiceCreate.tsx](#src-components-servicecreate-tsx), [src/components/PaymentPolicyFields.tsx](#src-components-paymentpolicyfields-tsx), [src/components/Field.tsx](#src-components-field-tsx), [src/components/ToggleField.tsx](#src-components-togglefield-tsx), [src/components/WorkflowControls.tsx](#src-components-workflowcontrols-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx), [src/components/Choice.tsx](#src-components-choice-tsx), [src/components/DetailedPagination.tsx](#src-components-detailedpagination-tsx), [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/components/ResponsiveGrid.tsx](#src-components-responsivegrid-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx)

### APP-054 — `/services`

Entry: [src/app/services.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/services.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/components/ui.tsx](#src-components-ui-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/Directory.tsx](#src-components-directory-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/components/ResponsiveGrid.tsx](#src-components-responsivegrid-tsx), [src/components/DirectoryActions.tsx](#src-components-directoryactions-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx), [src/components/Field.tsx](#src-components-field-tsx), [src/components/WorkflowControls.tsx](#src-components-workflowcontrols-tsx), [src/components/Choice.tsx](#src-components-choice-tsx), [src/components/DetailedPagination.tsx](#src-components-detailedpagination-tsx), [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx)

### APP-055 — `/team/[kind]/[id]`

Entry: [src/app/team/[kind]/[id].tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/[kind]/[id].tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/app/team/[kind]/[id].tsx](#src-app-team--kind---id--tsx), [src/components/team/WorkerPermissions.tsx](#src-components-team-workerpermissions-tsx), [src/components/ui.tsx](#src-components-ui-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/ToggleField.tsx](#src-components-togglefield-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/components/team/WorkerInvitationBanner.tsx](#src-components-team-workerinvitationbanner-tsx), [src/components/TabPanel.tsx](#src-components-tabpanel-tsx), [src/components/OrganizationTranslations.tsx](#src-components-organizationtranslations-tsx), [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/components/Field.tsx](#src-components-field-tsx), [src/components/WorkflowControls.tsx](#src-components-workflowcontrols-tsx), [src/components/Choice.tsx](#src-components-choice-tsx), [src/components/DetailedPagination.tsx](#src-components-detailedpagination-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx), [src/components/Schedules.tsx](#src-components-schedules-tsx), [src/components/OpeningHoursEditor.tsx](#src-components-openinghourseditor-tsx), [src/components/TimeField.tsx](#src-components-timefield-tsx), [src/components/SegmentedControl.tsx](#src-components-segmentedcontrol-tsx), [src/components/FormSheet.tsx](#src-components-formsheet-tsx), [src/components/DateField.tsx](#src-components-datefield-tsx), [src/components/RecordActivity.tsx](#src-components-recordactivity-tsx), [src/components/ServiceAuditHistory.tsx](#src-components-serviceaudithistory-tsx), [src/components/ReviewsPanel.tsx](#src-components-reviewspanel-tsx), [src/components/team/MemberPermissions.tsx](#src-components-team-memberpermissions-tsx)

### APP-056 — `/team`

Entry: [src/app/team/index.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/index.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/app/team/index.tsx](#src-app-team-index-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/ui.tsx](#src-components-ui-tsx), [src/components/ResponsiveGrid.tsx](#src-components-responsivegrid-tsx), [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx), [src/components/DetailedPagination.tsx](#src-components-detailedpagination-tsx), [src/components/WorkflowControls.tsx](#src-components-workflowcontrols-tsx), [src/components/Choice.tsx](#src-components-choice-tsx), [src/components/Field.tsx](#src-components-field-tsx)

### APP-057 — `/team/invite`

Entry: [src/app/team/invite.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/invite.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/app/team/invite.tsx](#src-app-team-invite-tsx), [src/components/DetailedPagination.tsx](#src-components-detailedpagination-tsx), [src/components/WorkflowControls.tsx](#src-components-workflowcontrols-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx), [src/components/ui.tsx](#src-components-ui-tsx), [src/components/Choice.tsx](#src-components-choice-tsx), [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/components/Field.tsx](#src-components-field-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx), [src/components/ToggleField.tsx](#src-components-togglefield-tsx)

### APP-058 — `/team/roles`

Entry: [src/app/team/roles.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/roles.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/app/team/roles.tsx](#src-app-team-roles-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/RoleControls.tsx](#src-components-rolecontrols-tsx), [src/components/CollapsibleContent.tsx](#src-components-collapsiblecontent-tsx), [src/components/ToggleField.tsx](#src-components-togglefield-tsx), [src/components/ui.tsx](#src-components-ui-tsx), [src/components/Field.tsx](#src-components-field-tsx), [src/components/WorkflowControls.tsx](#src-components-workflowcontrols-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx), [src/components/Choice.tsx](#src-components-choice-tsx), [src/components/DetailedPagination.tsx](#src-components-detailedpagination-tsx), [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx)

### APP-059 — `/transactions`

Entry: [src/app/transactions.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/transactions.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/app/transactions.tsx](#src-app-transactions-tsx), [src/components/RelatedBookings.tsx](#src-components-relatedbookings-tsx), [src/components/ui.tsx](#src-components-ui-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/DetailedPagination.tsx](#src-components-detailedpagination-tsx), [src/components/WorkflowControls.tsx](#src-components-workflowcontrols-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx), [src/components/Choice.tsx](#src-components-choice-tsx), [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/components/Field.tsx](#src-components-field-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx), [src/components/StripeReconciliation.tsx](#src-components-stripereconciliation-tsx), [src/components/FormSheet.tsx](#src-components-formsheet-tsx), [src/components/DateField.tsx](#src-components-datefield-tsx), [src/components/TimeField.tsx](#src-components-timefield-tsx)

### APP-060 — `/waitlist`

Entry: [src/app/waitlist/index.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/waitlist/index.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/components/Waitlist.tsx](#src-components-waitlist-tsx), [src/components/CollapsibleContent.tsx](#src-components-collapsiblecontent-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/components/ui.tsx](#src-components-ui-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx), [src/components/WorkflowControls.tsx](#src-components-workflowcontrols-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx), [src/components/Choice.tsx](#src-components-choice-tsx), [src/components/DetailedPagination.tsx](#src-components-detailedpagination-tsx), [src/components/Field.tsx](#src-components-field-tsx), [src/components/DateField.tsx](#src-components-datefield-tsx)

### APP-061 — `/waitlist/new`

Entry: [src/app/waitlist/new.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/waitlist/new.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/components/Waitlist.tsx](#src-components-waitlist-tsx), [src/components/CollapsibleContent.tsx](#src-components-collapsiblecontent-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/components/ui.tsx](#src-components-ui-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx), [src/components/WorkflowControls.tsx](#src-components-workflowcontrols-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx), [src/components/Choice.tsx](#src-components-choice-tsx), [src/components/DetailedPagination.tsx](#src-components-detailedpagination-tsx), [src/components/Field.tsx](#src-components-field-tsx), [src/components/DateField.tsx](#src-components-datefield-tsx)

### APP-062 — `/worker-earnings`

Entry: [src/app/worker-earnings.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/worker-earnings.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/app/worker-earnings.tsx](#src-app-worker-earnings-tsx), [src/components/WorkflowControls.tsx](#src-components-workflowcontrols-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx), [src/components/ui.tsx](#src-components-ui-tsx), [src/components/Choice.tsx](#src-components-choice-tsx), [src/components/DetailedPagination.tsx](#src-components-detailedpagination-tsx), [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/components/Field.tsx](#src-components-field-tsx), [src/components/CsvExport.tsx](#src-components-csvexport-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx), [src/components/DateField.tsx](#src-components-datefield-tsx)

### APP-063 — `/worker-payment/[id]`

Entry: [src/app/worker-payment/[id].tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/worker-payment/[id].tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: [src/components/SkeletonBar.tsx](#src-components-skeletonbar-tsx), [src/design/motion.tsx](#src-design-motion-tsx), [src/components/Payments.tsx](#src-components-payments-tsx), [src/components/ui.tsx](#src-components-ui-tsx), [src/components/SheetPresence.tsx](#src-components-sheetpresence-tsx), [src/components/BookingFinancialActions.tsx](#src-components-bookingfinancialactions-tsx), [src/components/Sheet.tsx](#src-components-sheet-tsx), [src/components/Field.tsx](#src-components-field-tsx), [src/components/WorkflowControls.tsx](#src-components-workflowcontrols-tsx), [src/components/Choice.tsx](#src-components-choice-tsx), [src/components/DetailedPagination.tsx](#src-components-detailedpagination-tsx), [src/components/PageElements.tsx](#src-components-pageelements-tsx), [src/components/bookings/ManagementPaymentRequests.tsx](#src-components-bookings-managementpaymentrequests-tsx), [src/components/ToggleField.tsx](#src-components-togglefield-tsx)

### APP-064 — `/workers`

Entry: [src/app/workers.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/workers.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: No markers detected; inspect page manually.

### APP-065 — `/workspace`

Entry: [src/app/workspace.tsx](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/workspace.tsx).

- [ ] Enumerate nested states and applicable roles
- [ ] Compare base and every nested view
- [ ] Exercise data/error/edit/recovery states
- [ ] Verify access and deep links
- [ ] Verify responsive/language/theme/accessibility matrix

State-bearing dependencies: No markers detected; inspect page manually.

## State and dialog discovery index

Includes shared UI even when it is not reachable from a sidebar. State hooks may include internal implementation state; classify during page inspection. URL-driven and imperative dialogs may require additional manual cases.

<a id="src-app--layout-tsx"></a>

### src/app/_layout.tsx

- [ ] State [line 53](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/_layout.tsx:53): `[bootstrapReady, setBootstrapReady] = useState(false)`
- [ ] State [line 54](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/_layout.tsx:54): `[sessionError, setSessionError] = useState(false)`
- [ ] State [line 58](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/_layout.tsx:58): `[leaving, setLeaving] = useState(false)`
- [ ] State [line 59](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/_layout.tsx:59): `[recoveryError, setRecoveryError] = useState(false)`
- [ ] UI [line 393](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/_layout.tsx:393): `<UnsavedChangesDialog />`

<a id="src-app-action-inbox-tsx"></a>

### src/app/action-inbox.tsx

- [ ] State [line 56](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/action-inbox.tsx:56): `[kind, setKind] = useState("ALL")`
- [ ] State [line 57](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/action-inbox.tsx:57): `[page, setPage] = useState(1)`

<a id="src-app-booking-recovery-tsx"></a>

### src/app/booking-recovery.tsx

- [ ] State [line 56](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/booking-recovery.tsx:56): `[branch, setBranch] = useState<WorkflowChoice &#124; null>(null)`
- [ ] State [line 57](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/booking-recovery.tsx:57): `[worker, setWorker] = useState<WorkflowChoice &#124; null>(null)`
- [ ] State [line 58](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/booking-recovery.tsx:58): `[date, setDate] = useState( new Intl.DateTimeFormat("en-CA").format(new Date()), )`
- [ ] State [line 61](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/booking-recovery.tsx:61): `[page, setPage] = useState(1)`
- [ ] State [line 62](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/booking-recovery.tsx:62): `[selected, setSelected] = useState<Affected &#124; null>(null)`
- [ ] State [line 63](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/booking-recovery.tsx:63): `[message, setMessage] = useState("")`
- [ ] UI [line 294](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/booking-recovery.tsx:294): `<SheetPresence>`
- [ ] State [line 321](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/booking-recovery.tsx:321): `[day, setDay] = useState(date)`
- [ ] State [line 322](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/booking-recovery.tsx:322): `[worker, setWorker] = useState("")`
- [ ] State [line 323](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/booking-recovery.tsx:323): `[start, setStart] = useState("")`
- [ ] State [line 324](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/booking-recovery.tsx:324): `[confirmed, setConfirmed] = useState(false)`
- [ ] UI [line 390](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/booking-recovery.tsx:390): `<Sheet title={t("Find replacement")} onClose={onClose} busy={change.isPending} >`

<a id="src-app-booking-new-tsx"></a>

### src/app/booking/new.tsx

- [ ] State [line 97](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/booking/new.tsx:97): `[branch, setBranch] = useState<ChoiceItem &#124; null>(null)`
- [ ] State [line 98](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/booking/new.tsx:98): `[newCustomer, setNewCustomer] = useState(false)`
- [ ] State [line 99](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/booking/new.tsx:99): `[customerConflict, setCustomerConflict] = useState(false)`
- [ ] State [line 100](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/booking/new.tsx:100): `[customer, setCustomer] = useState<ChoiceItem &#124; null>(null)`
- [ ] State [line 101](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/booking/new.tsx:101): `[service, setService] = useState<ChoiceItem &#124; null>(null)`
- [ ] State [line 102](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/booking/new.tsx:102): `[worker, setWorker] = useState<ChoiceItem &#124; null>(null)`
- [ ] State [line 103](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/booking/new.tsx:103): `[slot, setSlot] = useState<ChoiceItem &#124; null>(null)`
- [ ] State [line 104](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/booking/new.tsx:104): `[startingDate] = useState(() => initialDate ?? format(new Date(), "yyyy-MM-dd"))`
- [ ] State [line 105](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/booking/new.tsx:105): `[date, setDate] = useState(startingDate)`
- [ ] State [line 106](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/booking/new.tsx:106): `[addonIds, setAddonIds] = useState<string[]>([])`
- [ ] State [line 107](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/booking/new.tsx:107): `[paymentAction, setPaymentAction] = useState("PAY_LATER")`
- [ ] State [line 108](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/booking/new.tsx:108): `[paymentMethod, setPaymentMethod] = useState("CASH")`
- [ ] State [line 109](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/booking/new.tsx:109): `[deposit, setDeposit] = useState("")`
- [ ] State [line 110](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/booking/new.tsx:110): `[confirm, setConfirm] = useState(false)`
- [ ] State [line 111](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/booking/new.tsx:111): `[override, setOverride] = useState(false)`
- [ ] State [line 112](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/booking/new.tsx:112): `[overrideReason, setOverrideReason] = useState("")`
- [ ] State [line 117](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/booking/new.tsx:117): `[notes, setNotes] = useState("")`
- [ ] State [line 118](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/booking/new.tsx:118): `[pending, setPending] = useState<CreateBookingPayload &#124; null>(null)`
- [ ] State [line 119](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/booking/new.tsx:119): `[ready, setReady] = useState(false)`
- [ ] State [line 120](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/booking/new.tsx:120): `[busy, setBusy] = useState(false)`
- [ ] State [line 122](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/booking/new.tsx:122): `[error, setError] = useState("")`
- [ ] State [line 123](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/booking/new.tsx:123): `[restoreAttempt, setRestoreAttempt] = useState(0)`
- [ ] State [line 124](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/booking/new.tsx:124): `[nextPayment, setNextPayment] = useState<string &#124; null>(null)`
- [ ] State [line 125](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/booking/new.tsx:125): `[createdId, setCreatedId] = useState<string &#124; null>(null)`
- [ ] State [line 178](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/booking/new.tsx:178): `[seededBranch, setSeededBranch] = useState(false)`
- [ ] State [line 188](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/booking/new.tsx:188): `[seededCustomer, setSeededCustomer] = useState<string &#124; null>(null)`
- [ ] State [line 220](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/booking/new.tsx:220): `[seededSource, setSeededSource] = useState<string &#124; null>(null)`
- [ ] UI [line 863](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/booking/new.tsx:863): `<SheetPresence>`
- [ ] UI [line 864](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/booking/new.tsx:864): `<FormSheet title="New customer" permissions={["CREATE_CUSTOMER"]} onClose={() => setNewCustomer(false)} fields={[ { key: "first", label: "First name", required: true, maxLength: 255, }, { key: "last", label: "Last name", maxLength: 255 }, { key: "email", label: "Email address", maxLength: 255 }, { key: "phone", label: "Phone number", maxLength: 20 }, ]} write={async (v) => { const contact = (value: string) => value.trim() ? [{ value, label: "", primary: true }] : []; let body: ReturnType<typeof customerPayload>; try { body = customerPayload({ first: String(v.first), last: String(v.last), notes … (read source)`

<a id="src-app-bookings-tsx"></a>

### src/app/bookings.tsx

- [ ] State [line 83](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/bookings.tsx:83): `[page, setPage] = useState(1)`
- [ ] State [line 84](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/bookings.tsx:84): `[searchDraft, setSearchDraft] = useState({ source: params.customer_search ?? "", value: params.customer_search ?? "", })`
- [ ] State [line 88](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/bookings.tsx:88): `[filtersOpen, setFiltersOpen] = useState(false)`
- [ ] State [line 89](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/bookings.tsx:89): `[statusOpen, setStatusOpen] = useState(false)`
- [ ] UI [line 452](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/bookings.tsx:452): `<SegmentedControl label={t("Booking display")} value={view} onChange={(value) => update({ view: value })} options={[ { value: "calendar", label: t("Calendar"), icon: <CalendarDays size={16} color={colors.text} />, }, { value: "list", label: t("List"), icon: <List size={16} color={colors.text} />, }, ]} />`
- [ ] UI [line 584](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/bookings.tsx:584): `<SheetPresence>`
- [ ] UI [line 585](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/bookings.tsx:585): `<Sheet title={t("Status")} onClose={() => setStatusOpen(false)}>`

<a id="src-app-categories-tsx"></a>

### src/app/categories.tsx

- [ ] State [line 52](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/categories.tsx:52): `[edit, setEdit] = useState<ServiceCategory &#124; "new" &#124; null>(null)`
- [ ] State [line 53](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/categories.tsx:53): `[remove, setRemove] = useState<ServiceCategory &#124; null>(null)`
- [ ] State [line 54](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/categories.tsx:54): `[dragging, setDragging] = useState(false)`
- [ ] UI [line 200](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/categories.tsx:200): `<SheetPresence>`
- [ ] UI [line 212](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/categories.tsx:212): `<SheetPresence>`
- [ ] UI [line 213](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/categories.tsx:213): `<FormSheet title="Remove category?" description="Services using it will have no category." permissions={["DELETE_SERVICE"]} wide fields={[]} onClose={() => setRemove(null)} write={() => api.delete('${prefix}/${remove.id}')} />`
- [ ] State [line 237](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/categories.tsx:237): `[category, setCategory] = useState(initialCategory)`
- [ ] State [line 238](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/categories.tsx:238): `[photo, setPhoto] = useState<SelectedImage &#124; null>(null)`
- [ ] State [line 239](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/categories.tsx:239): `[imageError, setImageError] = useState("")`
- [ ] State [line 245](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/categories.tsx:245): `[name, setName] = useState(category?.name ?? "")`
- [ ] State [line 246](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/categories.tsx:246): `[color, setColor] = useState(category?.color ?? "#6366f1")`
- [ ] State [line 247](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/categories.tsx:247): `[tab, setTab] = useState("details")`
- [ ] State [line 248](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/categories.tsx:248): `[imageBusy, setImageBusy] = useState(false)`
- [ ] State [line 250](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/categories.tsx:250): `[baseline, setBaseline] = useState(fingerprint)`
- [ ] UI [line 276](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/categories.tsx:276): `<Sheet title={t(category ? "Edit category" : "New category")} busy={action.busy &#124;&#124; imageBusy} onClose={onClose} beforeClose={(dismiss) => requestLeave(() => dismiss())} >`
- [ ] UI [line 288](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/categories.tsx:288): `<Tabs value={tab} onChange={(next) => requestLeave( () => setTab(next), Object.keys(useUnsavedStore.getState().entries).filter( (id) => id !== draftId, ), ) } items={[ { value: "details", label: t("Details") }, { value: "translations", label: t("Translations") }, ]} />`

<a id="src-app-classes-tsx"></a>

### src/app/classes.tsx

- [ ] State [line 52](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/classes.tsx:52): `[scheduleOpen, setScheduleOpen] = useState(false)`
- [ ] State [line 53](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/classes.tsx:53): `[page, setPage] = useState(1)`
- [ ] State [line 54](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/classes.tsx:54): `[view, setView] = useState("calendar")`
- [ ] State [line 56](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/classes.tsx:56): `[tab, setTab] = useState( params.view === "programs" ? "programs" : "sessions", )`
- [ ] UI [line 110](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/classes.tsx:110): `<Tabs value={tab} onChange={setTab} items={[ { value: "sessions", label: t("Calendar"), icon: ( <CalendarDays size={16} color={ tab === "sessions" ? colors.text : colors["text-subtle"] } /> ), }, ...(permits(org, ["VIEW_SERVICES"]) ? [ { value: "programs", label: t("Programs"), icon: ( <UsersRound size={16} color={ tab === "programs" ? colors.text : colors["text-subtle"] } /> ), }, ] : []), ...(permits(org, ["VIEW_BILLING"]) ? [ { value: "enrollments", label: t("Enrollments"), icon: ( <UsersRound size={16} color={ tab === "enrollments" ? colors.text : colors["text-subtle"] } /> ), }, ] : []),  … (read source)`
- [ ] UI [line 189](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/classes.tsx:189): `<SegmentedControl label={t("Calendar display")} value={view} onChange={setView} options={[ { value: "calendar", label: t("Calendar"), icon: <CalendarDays size={16} color={colors.text} />, }, { value: "list", label: t("List"), icon: <List size={16} color={colors.text} />, }, ]} />`

<a id="src-app-create-organization-tsx"></a>

### src/app/create-organization.tsx

- [ ] State [line 44](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/create-organization.tsx:44): `[logo, setLogo] = useState<SelectedImage &#124; null>(null)`
- [ ] State [line 45](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/create-organization.tsx:45): `[picking, setPicking] = useState(false)`
- [ ] State [line 50](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/create-organization.tsx:50): `[form, setForm] = useState(empty)`
- [ ] State [line 51](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/create-organization.tsx:51): `[slugEdited, setSlugEdited] = useState(false)`
- [ ] State [line 52](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/create-organization.tsx:52): `[step, setStep] = useState(0)`
- [ ] State [line 53](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/create-organization.tsx:53): `[review, setReview] = useState(false)`
- [ ] State [line 54](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/create-organization.tsx:54): `[accepted, setAccepted] = useState(false)`
- [ ] State [line 55](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/create-organization.tsx:55): `[created, setCreated] = useState<{ id: string; company_name: string; } &#124; null>(null)`
- [ ] State [line 59](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/create-organization.tsx:59): `[message, setMessage] = useState("")`
- [ ] State [line 60](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/create-organization.tsx:60): `[opening, setOpening] = useState(false)`
- [ ] State [line 138](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/create-organization.tsx:138): `[checking, setChecking] = useState(false)`

<a id="src-app-dashboard-tsx"></a>

### src/app/dashboard.tsx

- [ ] State [line 72](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/dashboard.tsx:72): `[requestedTab, setTab] = useState(billing ? "overview" : "operations")`
- [ ] State [line 75](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/dashboard.tsx:75): `[branch, setBranch] = useState("")`
- [ ] State [line 79](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/dashboard.tsx:79): `[upcomingWidth, setUpcomingWidth] = useState(0)`
- [ ] State [line 81](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/dashboard.tsx:81): `[range, setRange] = useState<DashboardAnalyticsRange>("month")`
- [ ] State [line 82](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/dashboard.tsx:82): `[period, setPeriod] = useState("week")`
- [ ] State [line 83](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/dashboard.tsx:83): `[performanceFrom, setPerformanceFrom] = useState("")`
- [ ] State [line 84](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/dashboard.tsx:84): `[performanceTo, setPerformanceTo] = useState("")`
- [ ] State [line 86](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/dashboard.tsx:86): `[from, setFrom] = useState(() => format(subDays(new Date(), 29), "yyyy-MM-dd"), )`
- [ ] State [line 89](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/dashboard.tsx:89): `[to, setTo] = useState(() => format(new Date(), "yyyy-MM-dd"))`
- [ ] State [line 90](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/dashboard.tsx:90): `[currency, setCurrency] = useState("")`
- [ ] State [line 91](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/dashboard.tsx:91): `[breakdown, setBreakdown] = useState(false)`
- [ ] State [line 92](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/dashboard.tsx:92): `[help, setHelp] = useState<{ title: string; description: string; } &#124; null>(null)`
- [ ] UI [line 323](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/dashboard.tsx:323): `<DashboardConfirm id={b.id} />`
- [ ] UI [line 335](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/dashboard.tsx:335): `<SheetPresence>`
- [ ] UI [line 337](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/dashboard.tsx:337): `<Sheet title={t(help.title)} onClose={() => setHelp(null)}>`
- [ ] UI [line 369](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/dashboard.tsx:369): `<Tabs bordered={false} value={tab} onChange={setTab} items={[ ...(billing ? [ { value: "overview", label: t("Overview"), icon: ( <LayoutDashboard size={16} color={ tab === "overview" ? colors.text : colors["text-subtle"] } /> ), }, ] : []), { value: "operations", label: t("Operations"), icon: ( <Activity size={16} color={ tab === "operations" ? colors.text : colors["text-subtle"] } /> ), }, { value: "performance", label: t("Team & services"), icon: ( <UsersRound size={16} color={ tab === "performance" ? colors.text : colors["text-subtle"] } /> ), }, ]} />`
- [ ] UI [line 434](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/dashboard.tsx:434): `<SegmentedControl label={t("Range")} value={range} onChange={(v) => setRange(v as DashboardAnalyticsRange)} options={[ { value: "week", label: t("Week") }, { value: "month", label: t("Month") }, { value: "lifetime", label: t("Lifetime") }, { value: "custom", label: t("Custom") }, ]} />`
- [ ] UI [line 452](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/dashboard.tsx:452): `<SegmentedControl label={t("Performance period")} value={performanceCustom ? "" : period} onChange={(value) => { setPeriod(value); setPerformanceFrom(""); setPerformanceTo(""); }} options={[{ value: "week", label: t("Week") }, { value: "month", label: t("Month") }]} />`

<a id="src-app-day-closures-tsx"></a>

### src/app/day-closures.tsx

- [ ] State [line 62](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/day-closures.tsx:62): `[branch, setBranch] = useState<WorkflowChoice &#124; null>(null)`
- [ ] State [line 63](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/day-closures.tsx:63): `[worker, setWorker] = useState<WorkflowChoice &#124; null>(null)`
- [ ] State [line 64](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/day-closures.tsx:64): `[date, setDate] = useState("")`
- [ ] State [line 65](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/day-closures.tsx:65): `[reason, setReason] = useState("")`
- [ ] State [line 66](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/day-closures.tsx:66): `[confirmed, setConfirmed] = useState(false)`
- [ ] State [line 67](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/day-closures.tsx:67): `[operationKey, setKey] = useState(randomUUID)`
- [ ] State [line 68](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/day-closures.tsx:68): `[page, setPage] = useState(1)`
- [ ] State [line 69](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/day-closures.tsx:69): `[cancelling, setCancelling] = useState<Closure &#124; null>(null)`
- [ ] UI [line 399](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/day-closures.tsx:399): `<SheetPresence>`
- [ ] UI [line 400](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/day-closures.tsx:400): `<Sheet title={t("Cancel remaining visits")} busy={cancel.isPending} onClose={() => setCancelling(null)} >`

<a id="src-app-docs-tsx"></a>

### src/app/docs.tsx

- [ ] State [line 85](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/docs.tsx:85): `[scrollY] = useState(() => new Animated.Value(0))`
- [ ] State [line 86](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/docs.tsx:86): `[navTop, setNavTop] = useState(0)`
- [ ] State [line 88](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/docs.tsx:88): `[search, setSearch] = useState("")`
- [ ] State [line 89](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/docs.tsx:89): `[active, setActive] = useState(section ?? content[0].id)`
- [ ] State [line 90](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/docs.tsx:90): `[linkError, setLinkError] = useState("")`
- [ ] State [line 91](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/docs.tsx:91): `[scrollTarget, setScrollTarget] = useState<{ y: number; key: number }>()`

<a id="src-app-enrollment--id--tsx"></a>

### src/app/enrollment/[id].tsx

- [ ] State [line 39](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/enrollment/[id].tsx:39): `[review, setReview] = useState<string &#124; null>(null)`
- [ ] UI [line 156](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/enrollment/[id].tsx:156): `<SheetPresence>`

<a id="src-app-forgot-password-tsx"></a>

### src/app/forgot-password.tsx

- [ ] State [line 13](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/forgot-password.tsx:13): `[email, setEmail] = useState("")`
- [ ] State [line 14](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/forgot-password.tsx:14): `[challenge, setChallenge] = useState("")`
- [ ] State [line 15](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/forgot-password.tsx:15): `[code, setCode] = useState("")`
- [ ] State [line 16](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/forgot-password.tsx:16): `[resetToken, setResetToken] = useState("")`
- [ ] State [line 17](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/forgot-password.tsx:17): `[password, setPassword] = useState("")`
- [ ] State [line 18](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/forgot-password.tsx:18): `[confirmation, setConfirmation] = useState("")`
- [ ] State [line 19](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/forgot-password.tsx:19): `[done, setDone] = useState(false)`
- [ ] State [line 20](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/forgot-password.tsx:20): `[busy, setBusy] = useState(false)`
- [ ] State [line 21](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/forgot-password.tsx:21): `[error, setError] = useState("")`
- [ ] UI [line 99](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/forgot-password.tsx:99): `<OtpInput label={t("Reset code")} value={code} onChangeText={setCode} keyboardType="number-pad" maxLength={6} autoComplete="one-time-code" editable={!busy} />`

<a id="src-app-invite--token--tsx"></a>

### src/app/invite/[token].tsx

- [ ] State [line 29](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/invite/[token].tsx:29): `[busy, setBusy] = useState(false)`
- [ ] State [line 30](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/invite/[token].tsx:30): `[error, setError] = useState("")`
- [ ] State [line 31](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/invite/[token].tsx:31): `[done, setDone] = useState("")`
- [ ] State [line 32](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/invite/[token].tsx:32): `[declining, setDeclining] = useState(false)`
- [ ] State [line 33](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/invite/[token].tsx:33): `[reason, setReason] = useState("")`

<a id="src-app-legal-acceptance-tsx"></a>

### src/app/legal-acceptance.tsx

- [ ] State [line 28](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/legal-acceptance.tsx:28): `[agreed, setAgreed] = useState(false)`
- [ ] State [line 29](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/legal-acceptance.tsx:29): `[busy, setBusy] = useState(false)`
- [ ] State [line 30](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/legal-acceptance.tsx:30): `[error, setError] = useState("")`

<a id="src-app-login-tsx"></a>

### src/app/login.tsx

- [ ] State [line 25](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/login.tsx:25): `[offerForUser, setOfferForUser] = useState<string &#124; null>(null)`
- [ ] State [line 26](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/login.tsx:26): `[remember, setRemember] = useState(false)`
- [ ] State [line 27](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/login.tsx:27): `[showPassword, setShowPassword] = useState(false)`
- [ ] State [line 29](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/login.tsx:29): `[email, setEmail] = useState("")`
- [ ] State [line 30](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/login.tsx:30): `[password, setPassword] = useState("")`
- [ ] State [line 31](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/login.tsx:31): `[codeHelp,setCodeHelp]=useState(false)`
- [ ] State [line 32](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/login.tsx:32): `[trustDevice,setTrustDevice]=useState(false)`
- [ ] State [line 33](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/login.tsx:33): `[trustAvailable,setTrustAvailable]=useState(false)`
- [ ] State [line 34](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/login.tsx:34): `[trustNotice,setTrustNotice]=useState(false)`
- [ ] State [line 35](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/login.tsx:35): `[challenge, setChallenge] = useState("")`
- [ ] State [line 36](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/login.tsx:36): `[code, setCode] = useState("")`
- [ ] State [line 37](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/login.tsx:37): `[busy, setBusy] = useState(false)`
- [ ] State [line 38](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/login.tsx:38): `[biometricBusy, setBiometricBusy] = useState(false)`
- [ ] State [line 39](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/login.tsx:39): `[error, setError] = useState("")`
- [ ] UI [line 307](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/login.tsx:307): `<OtpInput label={t("Verification code")} value={code} onChangeText={setCode} editable={!busy}/>`

<a id="src-app-my-bookings-new-tsx"></a>

### src/app/my-bookings/new.tsx

- [ ] State [line 60](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/my-bookings/new.tsx:60): `[branch, setBranch] = useState( org.branches.find((b) => b.is_primary) ?? org.branches[0], )`
- [ ] State [line 63](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/my-bookings/new.tsx:63): `[channel, setChannel] = useState<BookingChannel>("WALK_IN")`
- [ ] State [line 64](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/my-bookings/new.tsx:64): `[date, setDate] = useState(() => bookingDate(branch?.timezone ?? "UTC"), )`
- [ ] State [line 67](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/my-bookings/new.tsx:67): `[service, setService] = useState<ChoiceItem &#124; null>(null)`
- [ ] State [line 68](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/my-bookings/new.tsx:68): `[customer, setCustomer] = useState<ChoiceItem &#124; null>(null)`
- [ ] State [line 69](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/my-bookings/new.tsx:69): `[slot, setSlot] = useState<ChoiceItem &#124; null>(null)`
- [ ] State [line 70](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/my-bookings/new.tsx:70): `[outsideHours, setOutsideHours] = useState(false)`
- [ ] State [line 71](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/my-bookings/new.tsx:71): `[overrideReason, setOverrideReason] = useState("")`
- [ ] State [line 72](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/my-bookings/new.tsx:72): `[mode, setMode] = useState<"existing" &#124; "new">("existing")`
- [ ] State [line 73](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/my-bookings/new.tsx:73): `[first, setFirst] = useState("")`
- [ ] State [line 74](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/my-bookings/new.tsx:74): `[last, setLast] = useState("")`
- [ ] State [line 75](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/my-bookings/new.tsx:75): `[email, setEmail] = useState("")`
- [ ] State [line 76](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/my-bookings/new.tsx:76): `[phone, setPhone] = useState("")`
- [ ] State [line 77](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/my-bookings/new.tsx:77): `[notes, setNotes] = useState("")`
- [ ] State [line 78](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/my-bookings/new.tsx:78): `[pending, setPending] = useState<OwnBookingPayload &#124; null>(null)`
- [ ] State [line 79](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/my-bookings/new.tsx:79): `[resolvedCreated, setResolvedCreated] = useState(false)`
- [ ] State [line 80](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/my-bookings/new.tsx:80): `[ready, setReady] = useState(false)`
- [ ] State [line 81](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/my-bookings/new.tsx:81): `[attempt, setAttempt] = useState(0)`
- [ ] State [line 82](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/my-bookings/new.tsx:82): `[busy, setBusy] = useState(false)`
- [ ] State [line 83](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/my-bookings/new.tsx:83): `[error, setError] = useState("")`
- [ ] State [line 84](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/my-bookings/new.tsx:84): `[created, setCreated] = useState<OwnBookingCreated &#124; null>(null)`
- [ ] UI [line 350](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/my-bookings/new.tsx:350): `<Tabs value={channel} onChange={(v) => { setChannel(v); setOutsideHours(false); setOverrideReason(""); setSlot(null); }} items={[ { value: "WALK_IN", label: t("Walk-in") }, { value: "PHONE", label: t("Phone booking") }, ]} />`
- [ ] UI [line 556](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/my-bookings/new.tsx:556): `<Tabs value={mode} onChange={setMode} items={[ { value: "existing", label: t("Existing customer") }, { value: "new", label: t("New customer") }, ]} />`

<a id="src-app-notifications-tsx"></a>

### src/app/notifications.tsx

- [ ] State [line 34](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/notifications.tsx:34): `[busy, setBusy] = useState(false)`
- [ ] State [line 37](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/notifications.tsx:37): `[lastUnreadCount, setLastUnreadCount] = useState(0)`
- [ ] State [line 38](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/notifications.tsx:38): `[error, setError] = useState("")`

<a id="src-app-open-tsx"></a>

### src/app/open.tsx

- [ ] State [line 12](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/open.tsx:12): `[access,setAccess]=useState<{actor:string;orgs:Organization[];worker_orgs:WorkerOrganization[]}&#124;null>(null)`
- [ ] State [line 13](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/open.tsx:13): `[error,setError]=useState("")`
- [ ] State [line 14](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/open.tsx:14): `[retry,setRetry]=useState(0)`
- [ ] State [line 16](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/open.tsx:16): `[busy,setBusy]=useState(false)`

<a id="src-app-organization-settings-tsx"></a>

### src/app/organization-settings.tsx

- [ ] State [line 43](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/organization-settings.tsx:43): `[tab, setTab] = useState<string>( tabs.some(([id]) => id === params.tab) ? params.tab! : "general", )`
- [ ] UI [line 66](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/organization-settings.tsx:66): `<Tabs value={tab} onChange={(v) => requestLeave(() => setTab(v))} items={tabs.map(([value, label]) => ({ value, label: t(label) }))} />`

<a id="src-app-profile-tsx"></a>

### src/app/profile.tsx

- [ ] State [line 33](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/profile.tsx:33): `[tab, setTab] = useState<AccountTab>( params.tab === "phones" &#124;&#124; params.tab === "security" ? params.tab : "profile", )`
- [ ] UI [line 46](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/profile.tsx:46): `<Tabs value={tab} items={[ { value: "profile", label: t("Profile") }, { value: "phones", label: t("Phone numbers") }, { value: "security", label: t("Security") }, ]} onChange={(next: AccountTab) => { if (next !== tab) requestLeave(() => { setTab(next); router.setParams({ tab: next }); }); }} />`
- [ ] State [line 76](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/profile.tsx:76): `[first, setFirst] = useState(user.first_name)`
- [ ] State [line 77](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/profile.tsx:77): `[last, setLast] = useState(user.last_name)`
- [ ] State [line 78](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/profile.tsx:78): `[busy, setBusy] = useState(false)`
- [ ] State [line 79](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/profile.tsx:79): `[imageBusy, setImageBusy] = useState(false)`
- [ ] State [line 80](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/profile.tsx:80): `[message, setMessage] = useState("")`

<a id="src-app-profile-setup-tsx"></a>

### src/app/profile/setup.tsx

- [ ] State [line 18](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/profile/setup.tsx:18): `[busy, setBusy] = useState(false)`

<a id="src-app-record--kind---id--tsx"></a>

### src/app/record/[kind]/[id].tsx

- [ ] State [line 88](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/record/[kind]/[id].tsx:88): `[tab, setTab] = useState("overview")`
- [ ] UI [line 186](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/record/[kind]/[id].tsx:186): `<Tabs value={tab} onChange={setTab} items={items} />`

<a id="src-app-recovery-report-tsx"></a>

### src/app/recovery-report.tsx

- [ ] State [line 44](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/recovery-report.tsx:44): `[days, setDays] = useState("30")`
- [ ] State [line 45](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/recovery-report.tsx:45): `[branch, setBranch] = useState<WorkflowChoice &#124; null>(null)`

<a id="src-app-register-tsx"></a>

### src/app/register.tsx

- [ ] State [line 22](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/register.tsx:22): `[resendAt, setResendAt] = useState(0)`
- [ ] State [line 26](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/register.tsx:26): `[first, setFirst] = useState("")`
- [ ] State [line 27](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/register.tsx:27): `[last, setLast] = useState("")`
- [ ] State [line 28](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/register.tsx:28): `[email, setEmail] = useState("")`
- [ ] State [line 29](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/register.tsx:29): `[password, setPassword] = useState("")`
- [ ] State [line 30](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/register.tsx:30): `[agreed, setAgreed] = useState(false)`
- [ ] State [line 31](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/register.tsx:31): `[challenge, setChallenge] = useState("")`
- [ ] State [line 32](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/register.tsx:32): `[code, setCode] = useState("")`
- [ ] State [line 33](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/register.tsx:33): `[error, setError] = useState("")`
- [ ] State [line 34](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/register.tsx:34): `[busy, setBusy] = useState(false)`
- [ ] UI [line 135](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/register.tsx:135): `<OtpInput label={t("Verification code")} value={code} onChangeText={(value) => setCode(value.replace(/\D/g, ""))} keyboardType="number-pad" maxLength={6} autoComplete="one-time-code" editable={!busy} />`

<a id="src-app-team--kind---id--tsx"></a>

### src/app/team/[kind]/[id].tsx

- [ ] State [line 79](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/[kind]/[id].tsx:79): `[tab, setTab] = useState("profile")`
- [ ] UI [line 134](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/[kind]/[id].tsx:134): `<Tabs value={tab} onChange={(v) => requestLeave(() => setTab(v))} items={[ { value: "profile", label: t(kind === "staff" ? "Configure" : "Profile"), }, ...(kind === "staff" ? [{ value: "history", label: t("Audit history") }] : [ { value: "permissions", label: t("Worker access") }, { value: "schedule", label: t("Schedule") }, { value: "reviews", label: t("Reviews") }, ...(permits(org, ["MANAGE_ORG_SETTINGS"], true) ? [{ value: "translations", label: t("Translations") }] : []), ]), ]} />`
- [ ] State [line 250](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/[kind]/[id].tsx:250): `[branches, setBranches] = useState<BranchChoice[]>( profileBranches(person.branches), )`
- [ ] State [line 253](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/[kind]/[id].tsx:253): `[roleId, setRoleId] = useState(staff ? person.role.id : "")`
- [ ] State [line 254](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/[kind]/[id].tsx:254): `[profession, setProfession] = useState( !staff ? (person.profession ?? "") : "", )`
- [ ] State [line 257](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/[kind]/[id].tsx:257): `[about, setAbout] = useState(!staff ? (person.about ?? "") : "")`
- [ ] State [line 258](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/[kind]/[id].tsx:258): `[show, setShow] = useState(!staff && person.show_on_booking)`
- [ ] State [line 259](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/[kind]/[id].tsx:259): `[tips, setTips] = useState(!staff && person.accepts_tips)`
- [ ] State [line 260](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/[kind]/[id].tsx:260): `[sms, setSms] = useState(!staff && person.enable_sms)`
- [ ] State [line 261](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/[kind]/[id].tsx:261): `[confirm, setConfirm] = useState< "save" &#124; "toggle" &#124; "remove" &#124; "resend" &#124; null >(() => teamAction && teamShortcutAllowed(org, actor?.id, kind, person, teamAction) && (teamAction !== "resend" &#124;&#124; person.latest_invite) ? teamAction as "toggle" &#124; "remove" &#124; "resend" : null)`
- [ ] State [line 264](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/[kind]/[id].tsx:264): `[reason, setReason] = useState("")`
- [ ] State [line 265](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/[kind]/[id].tsx:265): `[ack, setAck] = useState(false)`
- [ ] State [line 266](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/[kind]/[id].tsx:266): `[error, setError] = useState("")`
- [ ] State [line 267](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/[kind]/[id].tsx:267): `[notice, setNotice] = useState("")`
- [ ] State [line 268](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/[kind]/[id].tsx:268): `[removed, setRemoved] = useState(false)`
- [ ] State [line 290](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/[kind]/[id].tsx:290): `[permissionDraft, setPermissionDraft] = useState<PermissionDraft>()`
- [ ] State [line 291](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/[kind]/[id].tsx:291): `[permissionReset, setPermissionReset] = useState(0)`
- [ ] State [line 320](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/[kind]/[id].tsx:320): `[uncertain, setUncertain] = useState(false)`
- [ ] State [line 438](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/[kind]/[id].tsx:438): `[observedTab, setObservedTab] = useState(activeTab)`
- [ ] UI [line 619](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/[kind]/[id].tsx:619): `<BranchSelection orgId={org.id} value={branches} onChange={setBranches} disabled={action.isPending} />`
- [ ] UI [line 733](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/[kind]/[id].tsx:733): `<SheetPresence>`
- [ ] UI [line 734](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/[kind]/[id].tsx:734): `<Sheet title={t( confirm === "save" ? "Review changes" : confirm === "remove" ? "Remove access" : confirm === "resend" ? "Send invitation" : person.is_active ? "Deactivate" : "Activate", )} busy={action.isPending} onClose={() => setConfirm(null)} >`

<a id="src-app-team-index-tsx"></a>

### src/app/team/index.tsx

- [ ] State [line 43](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/index.tsx:43): `[tab, setTab] = useState( ["all", "staff", "workers", "pending"].includes(params.view ?? "") ? params.view! : "all", )`
- [ ] State [line 48](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/index.tsx:48): `[page, setPage] = useState(1)`
- [ ] State [line 49](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/index.tsx:49): `[draft, setDraft] = useState("")`
- [ ] State [line 50](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/index.tsx:50): `[search, setSearch] = useState("")`
- [ ] State [line 51](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/index.tsx:51): `[role, setRole] = useState("")`
- [ ] State [line 52](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/index.tsx:52): `[status, setStatus] = useState("")`
- [ ] UI [line 156](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/index.tsx:156): `<Tabs bordered={false} value={tab} onChange={(v) => { setTab(v); setPage(1); }} items={["all", "staff", "workers", "pending"].map((value) => ({ value, label: t(value[0].toUpperCase() + value.slice(1)), }))} />`
- [ ] State [line 256](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/index.tsx:256): `[menu, setMenu] = useState(false)`
- [ ] UI [line 355](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/index.tsx:355): `<SheetPresence>`
- [ ] UI [line 355](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/index.tsx:355): `<Sheet title={name} onClose={() => setMenu(false)}>`

<a id="src-app-team-invite-tsx"></a>

### src/app/team/invite.tsx

- [ ] State [line 47](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/invite.tsx:47): `[email, setEmail] = useState("")`
- [ ] State [line 48](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/invite.tsx:48): `[first, setFirst] = useState("")`
- [ ] State [line 49](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/invite.tsx:49): `[last, setLast] = useState("")`
- [ ] State [line 50](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/invite.tsx:50): `[message, setMessage] = useState("")`
- [ ] State [line 51](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/invite.tsx:51): `[asStaff, setAsStaff] = useState(canStaff)`
- [ ] State [line 52](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/invite.tsx:52): `[asWorker, setAsWorker] = useState(!canStaff)`
- [ ] State [line 53](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/invite.tsx:53): `[role, setRole] = useState("")`
- [ ] State [line 54](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/invite.tsx:54): `[profession, setProfession] = useState("")`
- [ ] State [line 55](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/invite.tsx:55): `[staffBranches, setStaffBranches] = useState<BranchChoice[]>([])`
- [ ] State [line 56](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/invite.tsx:56): `[workerBranches, setWorkerBranches] = useState<BranchChoice[]>([])`
- [ ] State [line 57](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/invite.tsx:57): `[error, setError] = useState("")`
- [ ] UI [line 244](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/invite.tsx:244): `<BranchSelection orgId={org.id} value={staffBranches} onChange={setStaffBranches} disabled={save.isPending} />`
- [ ] UI [line 284](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/invite.tsx:284): `<BranchSelection orgId={org.id} value={workerBranches} onChange={setWorkerBranches} disabled={save.isPending} />`

<a id="src-app-team-roles-tsx"></a>

### src/app/team/roles.tsx

- [ ] State [line 45](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/roles.tsx:45): `[selectedDraft, setDraft] = useState<OrgRole &#124; null>(null)`
- [ ] State [line 46](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/roles.tsx:46): `[tab, setTab] = useState<"configure" &#124; "audit">("configure")`
- [ ] State [line 47](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/roles.tsx:47): `[reason, setReason] = useState("")`
- [ ] State [line 48](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/roles.tsx:48): `[confirm, setConfirm] = useState<"save" &#124; "retire" &#124; "restore" &#124; null>( null, )`
- [ ] UI [line 166](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/roles.tsx:166): `<Tabs value={tab} onChange={setTab} items={[ { value: "configure", label: t("Configure"), icon: <SlidersHorizontal size={16} color={colors.text} /> }, { value: "audit", label: t("Audit history"), icon: <History size={16} color={colors.text} /> }, ]} />`
- [ ] UI [line 318](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/roles.tsx:318): `<SheetPresence>`
- [ ] UI [line 319](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/team/roles.tsx:319): `<Sheet title={t( confirm === "save" ? "Confirm role changes" : confirm === "retire" ? "Retire custom role?" : "Restore custom role?", )} busy={save.isPending} onClose={() => setConfirm(null)} >`

<a id="src-app-transactions-tsx"></a>

### src/app/transactions.tsx

- [ ] State [line 40](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/transactions.tsx:40): `[branch, setBranch] = useState<EntityChoice &#124; null>(null)`
- [ ] State [line 41](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/transactions.tsx:41): `[from, setFrom] = useState("")`
- [ ] State [line 42](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/transactions.tsx:42): `[to, setTo] = useState("")`
- [ ] State [line 43](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/transactions.tsx:43): `[type, setType] = useState("")`
- [ ] State [line 44](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/transactions.tsx:44): `[status, setStatus] = useState("")`
- [ ] State [line 199](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/transactions.tsx:199): `[expanded, setExpanded] = useState(false)`

<a id="src-app-worker-earnings-tsx"></a>

### src/app/worker-earnings.tsx

- [ ] State [line 52](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/worker-earnings.tsx:52): `[tab, setTab] = useState<"money" &#124; "visits">("money")`
- [ ] State [line 53](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/worker-earnings.tsx:53): `[branch, setBranch] = useState<EntityChoice &#124; null>(null)`
- [ ] State [line 54](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/worker-earnings.tsx:54): `[worker, setWorker] = useState<EntityChoice &#124; null>(null)`
- [ ] State [line 55](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/worker-earnings.tsx:55): `[help, setHelp] = useState(false)`
- [ ] State [line 56](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/worker-earnings.tsx:56): `[scrollX] = useState(() => new Animated.Value(0))`
- [ ] State [line 60](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/worker-earnings.tsx:60): `[from, setFrom] = useState(() => format(subDays(new Date(), 29), "yyyy-MM-dd"), )`
- [ ] State [line 63](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/worker-earnings.tsx:63): `[to, setTo] = useState(() => format(new Date(), "yyyy-MM-dd"))`
- [ ] UI [line 285](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/app/worker-earnings.tsx:285): `<Tabs value={tab} onChange={setTab} items={[ { value: "money", label: t("Collections and tips") }, { value: "visits", label: t("Visit activity") }, ]} />`

<a id="src-components-accountsettingsforms-tsx"></a>

### src/components/AccountSettingsForms.tsx

- [ ] State [line 49](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/AccountSettingsForms.tsx:49): `[open, setOpen] = useState(false)`
- [ ] State [line 49](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/AccountSettingsForms.tsx:49): `[newEmail, setNewEmail] = useState("")`
- [ ] State [line 49](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/AccountSettingsForms.tsx:49): `[code, setCode] = useState("")`
- [ ] State [line 50](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/AccountSettingsForms.tsx:50): `[pending, setPending] = useState<EmailChallenge &#124; null>(null)`
- [ ] State [line 50](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/AccountSettingsForms.tsx:50): `[busy, setBusy] = useState(false)`
- [ ] State [line 50](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/AccountSettingsForms.tsx:50): `[message, setMessage] = useState("")`
- [ ] State [line 51](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/AccountSettingsForms.tsx:51): `[completed, setCompleted] = useState(false)`
- [ ] State [line 51](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/AccountSettingsForms.tsx:51): `[uncertain, setUncertain] = useState(false)`
- [ ] UI [line 109](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/AccountSettingsForms.tsx:109): `<SheetPresence>`
- [ ] UI [line 109](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/AccountSettingsForms.tsx:109): `<Sheet busy={busy} title={t(!pending ? "Change email address" : pending.stage === "old" ? "Confirm your current email" : "Verify your new email")} onClose={() => setOpen(false)}>`
- [ ] UI [line 112](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/AccountSettingsForms.tsx:112): `<OtpInput label={t("Verification code")} value={code} onChangeText={v => setCode(v.replace(/\D/g, "").slice(0, 6))} keyboardType="number-pad" autoComplete="one-time-code" maxLength={6} editable={!busy && !uncertain}/>`
- [ ] State [line 125](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/AccountSettingsForms.tsx:125): `[adding, setAdding] = useState(false)`
- [ ] State [line 125](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/AccountSettingsForms.tsx:125): `[digits, setDigits] = useState("")`
- [ ] State [line 125](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/AccountSettingsForms.tsx:125): `[busy, setBusy] = useState(false)`
- [ ] State [line 125](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/AccountSettingsForms.tsx:125): `[message, setMessage] = useState("")`
- [ ] State [line 126](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/AccountSettingsForms.tsx:126): `[remove, setRemove] = useState<PhoneEntry &#124; null>(null)`
- [ ] State [line 126](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/AccountSettingsForms.tsx:126): `[refreshOnly, setRefreshOnly] = useState(false)`
- [ ] UI [line 207](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/AccountSettingsForms.tsx:207): `<SheetPresence>`
- [ ] UI [line 207](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/AccountSettingsForms.tsx:207): `<Sheet title={t("Remove phone number?")} busy={busy} onClose={() => setRemove(null)}>`
- [ ] State [line 216](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/AccountSettingsForms.tsx:216): `[shown, setShown] = useState(false)`
- [ ] State [line 225](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/AccountSettingsForms.tsx:225): `[currentPassword, setCurrentPassword] = useState("")`
- [ ] State [line 225](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/AccountSettingsForms.tsx:225): `[next, setNext] = useState("")`
- [ ] State [line 225](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/AccountSettingsForms.tsx:225): `[confirm, setConfirm] = useState("")`
- [ ] State [line 226](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/AccountSettingsForms.tsx:226): `[busy, setBusy] = useState(false)`
- [ ] State [line 226](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/AccountSettingsForms.tsx:226): `[message, setMessage] = useState("")`
- [ ] State [line 226](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/AccountSettingsForms.tsx:226): `[confirmLogout, setConfirmLogout] = useState(false)`
- [ ] State [line 227](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/AccountSettingsForms.tsx:227): `[completed, setCompleted] = useState<"password" &#124; "sessions" &#124; null>(null)`
- [ ] State [line 227](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/AccountSettingsForms.tsx:227): `[uncertain, setUncertain] = useState(false)`
- [ ] UI [line 280](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/AccountSettingsForms.tsx:280): `<SheetPresence>`
- [ ] UI [line 280](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/AccountSettingsForms.tsx:280): `<Sheet title={t("Sign out everywhere?")} busy={busy} onClose={() => setConfirmLogout(false)}>`

<a id="src-components-assignmentpaymentfields-tsx"></a>

### src/components/AssignmentPaymentFields.tsx

- [ ] State [line 71](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/AssignmentPaymentFields.tsx:71): `[price, setPrice] = useState("")`
- [ ] State [line 72](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/AssignmentPaymentFields.tsx:72): `[panelWidth, setPanelWidth] = useState(0)`

<a id="src-components-assignmentsettings-tsx"></a>

### src/components/AssignmentSettings.tsx

- [ ] State [line 37](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/AssignmentSettings.tsx:37): `[availableWidth, setAvailableWidth] = useState(0)`
- [ ] State [line 39](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/AssignmentSettings.tsx:39): `[initial, setInitial] = useState(() => assignmentDraft(record))`
- [ ] State [line 40](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/AssignmentSettings.tsx:40): `[draft, setDraft] = useState(initial)`

<a id="src-components-authlayout-tsx"></a>

### src/components/AuthLayout.tsx

- [ ] State [line 50](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/AuthLayout.tsx:50): `[languages, setLanguages] = useState(false)`

<a id="src-components-biometricsettings-tsx"></a>

### src/components/BiometricSettings.tsx

- [ ] State [line 10](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BiometricSettings.tsx:10): `[available, setAvailable] = useState(supportsBiometrics)`
- [ ] State [line 12](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BiometricSettings.tsx:12): `[busy, setBusy] = useState(false)`
- [ ] State [line 13](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BiometricSettings.tsx:13): `[message, setMessage] = useState("")`

<a id="src-components-biometricsigninoffer-tsx"></a>

### src/components/BiometricSignInOffer.tsx

- [ ] State [line 20](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BiometricSignInOffer.tsx:20): `[rememberChoice, setRememberChoice] = useState(false)`
- [ ] State [line 21](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BiometricSignInOffer.tsx:21): `[busy, setBusy] = useState(false)`
- [ ] State [line 22](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BiometricSignInOffer.tsx:22): `[error, setError] = useState("")`

<a id="src-components-bookingcalendar-tsx"></a>

### src/components/BookingCalendar.tsx

- [ ] State [line 55](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BookingCalendar.tsx:55): `[now, setNow] = useState(() => new Date())`

<a id="src-components-bookingextras-tsx"></a>

### src/components/BookingExtras.tsx

- [ ] State [line 34](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BookingExtras.tsx:34): `[open, setOpen] = useState(false)`
- [ ] State [line 35](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BookingExtras.tsx:35): `[ids, setIds] = useState<string[]>([])`
- [ ] State [line 36](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BookingExtras.tsx:36): `[reason, setReason] = useState("")`
- [ ] State [line 37](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BookingExtras.tsx:37): `[confirmed, setConfirmed] = useState(false)`
- [ ] State [line 38](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BookingExtras.tsx:38): `[closing, setClosing] = useState(false)`
- [ ] State [line 39](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BookingExtras.tsx:39): `[conflict, setConflict] = useState(false)`
- [ ] UI [line 84](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BookingExtras.tsx:84): `<SheetPresence>`
- [ ] UI [line 85](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BookingExtras.tsx:85): `<Sheet title={t("Add extras")} busy={action.busy} onClose={() => setOpen(false)} >`
- [ ] State [line 203](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BookingExtras.tsx:203): `[open, setOpen] = useState(false)`
- [ ] State [line 204](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BookingExtras.tsx:204): `[page, setPage] = useState(1)`

<a id="src-components-bookingfinancialactions-tsx"></a>

### src/components/BookingFinancialActions.tsx

- [ ] State [line 41](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BookingFinancialActions.tsx:41): `[mode, setMode] = useState<"charge" &#124; "refund" &#124; null>(null)`
- [ ] State [line 42](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BookingFinancialActions.tsx:42): `[target, setTarget] = useState<BookingPaymentLedgerRow &#124; null>(null)`
- [ ] State [line 43](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BookingFinancialActions.tsx:43): `[card, setCard] = useState( booking.customer?.cards?.find((c) => c.is_default)?.id ?? booking.customer?.cards?.[0]?.id ?? "", )`
- [ ] State [line 48](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BookingFinancialActions.tsx:48): `[amount, setAmount] = useState("")`
- [ ] State [line 49](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BookingFinancialActions.tsx:49): `[tip, setTip] = useState("0")`
- [ ] State [line 50](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BookingFinancialActions.tsx:50): `[reason, setReason] = useState("")`
- [ ] State [line 51](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BookingFinancialActions.tsx:51): `[confirmed, setConfirmed] = useState(false)`
- [ ] State [line 52](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BookingFinancialActions.tsx:52): `[notice, setNotice] = useState("")`
- [ ] UI [line 199](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BookingFinancialActions.tsx:199): `<SheetPresence>`
- [ ] UI [line 200](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BookingFinancialActions.tsx:200): `<Sheet title={t(mode === "charge" ? "Charge saved card" : "Manage refunds")} busy={operation.busy} onClose={() => setMode(null)} >`

<a id="src-components-bookings-bookingfilterspanel-tsx"></a>

### src/components/bookings/BookingFiltersPanel.tsx

- [ ] State [line 13](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/bookings/BookingFiltersPanel.tsx:13): `[progress] = useState(() => new Animated.Value(open ? 1 : 0))`
- [ ] State [line 14](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/bookings/BookingFiltersPanel.tsx:14): `[height, setHeight] = useState(0)`

<a id="src-components-bookings-bookingmanagement-tsx"></a>

### src/components/bookings/BookingManagement.tsx

- [ ] State [line 67](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/bookings/BookingManagement.tsx:67): `[menuOpen, setMenuOpen] = useState(false)`
- [ ] State [line 68](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/bookings/BookingManagement.tsx:68): `[action, setAction] = useState<BookingAction &#124; null>(null)`
- [ ] State [line 69](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/bookings/BookingManagement.tsx:69): `[clock, setClock] = useState(() => Date.now())`
- [ ] UI [line 136](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/bookings/BookingManagement.tsx:136): `<SheetPresence>`
- [ ] UI [line 137](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/bookings/BookingManagement.tsx:137): `<Sheet title={t("Manage booking")} onClose={() => setMenuOpen(false)}>`
- [ ] UI [line 223](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/bookings/BookingManagement.tsx:223): `<SheetPresence>`
- [ ] State [line 261](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/bookings/BookingManagement.tsx:261): `[initialVersion] = useState(booking.updated_at)`
- [ ] State [line 262](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/bookings/BookingManagement.tsx:262): `[reason, setReason] = useState("")`
- [ ] State [line 263](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/bookings/BookingManagement.tsx:263): `[overrideReason, setOverrideReason] = useState("")`
- [ ] State [line 264](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/bookings/BookingManagement.tsx:264): `[initiator, setInitiator] = useState<BookingCancellationInitiator>("BUSINESS_DECISION")`
- [ ] State [line 266](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/bookings/BookingManagement.tsx:266): `[applyFee, setApplyFee] = useState(false)`
- [ ] State [line 267](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/bookings/BookingManagement.tsx:267): `[waive, setWaive] = useState(false)`
- [ ] State [line 268](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/bookings/BookingManagement.tsx:268): `[busy, setBusy] = useState(false)`
- [ ] State [line 269](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/bookings/BookingManagement.tsx:269): `[uncertain, setUncertain] = useState(false)`
- [ ] State [line 270](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/bookings/BookingManagement.tsx:270): `[message, setMessage] = useState("")`
- [ ] State [line 271](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/bookings/BookingManagement.tsx:271): `[conflict, setConflict] = useState(false)`
- [ ] State [line 272](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/bookings/BookingManagement.tsx:272): `[worker, setWorker] = useState(booking.worker_id)`
- [ ] State [line 273](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/bookings/BookingManagement.tsx:273): `[slot, setSlot] = useState("")`
- [ ] State [line 274](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/bookings/BookingManagement.tsx:274): `[date, setDate] = useState(() => new Intl.DateTimeFormat("en-CA", { timeZone: booking.branch_timezone_snapshot, year: "numeric", month: "2-digit", day: "2-digit", }).format(new Date(booking.starts_at)), )`
- [ ] State [line 284](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/bookings/BookingManagement.tsx:284): `[initialDate] = useState(date)`
- [ ] UI [line 503](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/bookings/BookingManagement.tsx:503): `<Sheet title={t(action === "CANCEL" ? "Confirm cancellation" : action === "NO_SHOW" ? "Confirm no-show" : bookingActionLabels[action])} busy={busy} onClose={close} beforeClose={(dismiss) => requestLeave(() => dismiss())} >`

<a id="src-components-bookings-bookingpanels-tsx"></a>

### src/components/bookings/BookingPanels.tsx

- [ ] State [line 257](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/bookings/BookingPanels.tsx:257): `[historyWidth, setHistoryWidth] = useState(0)`
- [ ] State [line 261](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/bookings/BookingPanels.tsx:261): `[expanded, setExpanded] = useState<string &#124; null>(null)`
- [ ] State [line 405](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/bookings/BookingPanels.tsx:405): `[open, setOpen] = useState(false)`

<a id="src-components-bookings-managementpaymentrequests-tsx"></a>

### src/components/bookings/ManagementPaymentRequests.tsx

- [ ] State [line 51](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/bookings/ManagementPaymentRequests.tsx:51): `[amount, setAmount] = useState(() => initialPrincipal && /^\d+$/.test(initialPrincipal) && Number.isSafeInteger(Number(initialPrincipal)) ? (Number(initialPrincipal) / 100).toFixed(2) : "")`
- [ ] State [line 52](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/bookings/ManagementPaymentRequests.tsx:52): `[tips, setTips] = useState(true)`
- [ ] State [line 54](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/bookings/ManagementPaymentRequests.tsx:54): `[sendEmail, setSendEmail] = useState( !worker && !!booking.customer?.primary_email, )`
- [ ] State [line 57](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/bookings/ManagementPaymentRequests.tsx:57): `[cancelId, setCancelId] = useState<string &#124; null>(null)`
- [ ] State [line 58](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/bookings/ManagementPaymentRequests.tsx:58): `[reason, setReason] = useState("")`
- [ ] State [line 59](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/bookings/ManagementPaymentRequests.tsx:59): `[busy, setBusy] = useState(false)`
- [ ] State [line 60](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/bookings/ManagementPaymentRequests.tsx:60): `[uncertain, setUncertain] = useState(false)`
- [ ] State [line 61](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/bookings/ManagementPaymentRequests.tsx:61): `[message, setMessage] = useState("")`

<a id="src-components-brancheditor-tsx"></a>

### src/components/BranchEditor.tsx

- [ ] State [line 130](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BranchEditor.tsx:130): `[requestedTab, setTab] = useState("details")`
- [ ] State [line 132](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BranchEditor.tsx:132): `[dateRequest, setDateRequest] = useState<{ date: string; key: number; }>()`
- [ ] State [line 136](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BranchEditor.tsx:136): `[initial, setInitial] = useState(() => branchDraft(branch))`
- [ ] State [line 137](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BranchEditor.tsx:137): `[form, setForm] = useState(initial)`
- [ ] State [line 138](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BranchEditor.tsx:138): `[busy, setBusy] = useState(false)`
- [ ] State [line 139](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BranchEditor.tsx:139): `[error, setError] = useState("")`
- [ ] State [line 140](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BranchEditor.tsx:140): `[uncertain, setUncertain] = useState(false)`
- [ ] State [line 141](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BranchEditor.tsx:141): `[saved, setSaved] = useState<string &#124; null>(null)`
- [ ] UI [line 413](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BranchEditor.tsx:413): `<Tabs value={tab} onChange={(next) => requestLeave(() => setTab(next))} items={[ { value: "details", label: t("Details") }, { value: "policies", label: t("Policies & booking") }, ...(branch ? [ { value: "hours", label: t("Hours") }, ...(canViewWorkers ? [{ value: "workers", label: t("Workers") }] : []), { value: "services", label: t("Services") }, { value: "reviews", label: t("Reviews") }, ...(permits(org, ["MANAGE_ORG_SETTINGS"], true) ? [{ value: "translations", label: t("Translations") }] : []), ] : []), ]} />`

<a id="src-components-branchtools-tsx"></a>

### src/components/BranchTools.tsx

- [ ] State [line 54](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BranchTools.tsx:54): `[selectedTab, setTab] = useState<"workers" &#124; "services">("workers")`
- [ ] State [line 55](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BranchTools.tsx:55): `[page, setPage] = useState(1)`
- [ ] State [line 56](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BranchTools.tsx:56): `[add, setAdd] = useState(false)`
- [ ] State [line 57](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BranchTools.tsx:57): `[remove, setRemove] = useState<BranchWorker &#124; null>(null)`
- [ ] State [line 58](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BranchTools.tsx:58): `[error, setError] = useState("")`
- [ ] State [line 61](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BranchTools.tsx:61): `[search, setSearch] = useState("")`
- [ ] State [line 62](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BranchTools.tsx:62): `[query, setQuery] = useState("")`
- [ ] State [line 63](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BranchTools.tsx:63): `[status, setStatus] = useState("")`
- [ ] State [line 64](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BranchTools.tsx:64): `[serviceStatus, setServiceStatus] = useState("")`
- [ ] State [line 65](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BranchTools.tsx:65): `[expanded, setExpanded] = useState<string &#124; null>(null)`
- [ ] UI [line 362](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BranchTools.tsx:362): `<SheetPresence>`
- [ ] UI [line 367](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BranchTools.tsx:367): `<SheetPresence>`
- [ ] UI [line 369](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BranchTools.tsx:369): `<FormSheet title="Remove from branch" description={'${remove.user.first_name} ${remove.user.last_name} · ${b.name}'} fields={[]} permissions={["UPDATE_WORKER"]} onClose={() => setRemove(null)} write={() => api.delete( '/orgs/${org.id}/branches/${b.id}/workers/${remove.id}', ) } />`
- [ ] State [line 395](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BranchTools.tsx:395): `[worker, setWorker] = useState<WorkerSummary &#124; null>(null)`
- [ ] State [line 396](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BranchTools.tsx:396): `[primary, setPrimary] = useState(false)`
- [ ] State [line 397](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BranchTools.tsx:397): `[confirm, setConfirm] = useState(false)`
- [ ] UI [line 400](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BranchTools.tsx:400): `<Sheet title={t("Add worker to branch")} busy={action.busy} onClose={onClose}>`
- [ ] State [line 467](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BranchTools.tsx:467): `[value, setValue] = useState<ChoiceItem &#124; null>(null)`
- [ ] State [line 468](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BranchTools.tsx:468): `[busy, setBusy] = useState(false)`
- [ ] State [line 469](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BranchTools.tsx:469): `[error, setError] = useState("")`
- [ ] State [line 470](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BranchTools.tsx:470): `[session, setSession] = useState(() => randomUUID())`
- [ ] State [line 534](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BranchTools.tsx:534): `[target, setTarget] = useState<BranchLifecycleTarget &#124; null>(null)`
- [ ] UI [line 552](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BranchTools.tsx:552): `<SheetPresence>`

<a id="src-components-branchworkerpicker-tsx"></a>

### src/components/BranchWorkerPicker.tsx

- [ ] State [line 26](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BranchWorkerPicker.tsx:26): `[search, setSearch] = useState("")`
- [ ] State [line 27](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/BranchWorkerPicker.tsx:27): `[query, setQuery] = useState("")`

<a id="src-components-choice-tsx"></a>

### src/components/Choice.tsx

- [ ] State [line 39](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Choice.tsx:39): `[open, setOpen] = useState(false)`
- [ ] UI [line 88](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Choice.tsx:88): `<Modal supportedOrientations={["portrait", "portrait-upside-down", "landscape-left", "landscape-right"]} visible={open} transparent animationType="none" onShow={overlay.enter} onRequestClose={close} >`
- [ ] State [line 167](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Choice.tsx:167): `[draft, setDraft] = useState("")`
- [ ] State [line 168](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Choice.tsx:168): `[search, setSearch] = useState("")`
- [ ] State [line 169](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Choice.tsx:169): `[page, setPage] = useState(1)`

<a id="src-components-classactivity-tsx"></a>

### src/components/ClassActivity.tsx

- [ ] State [line 11](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ClassActivity.tsx:11): `[open,setOpen]=useState(false)`

<a id="src-components-classcalendar-tsx"></a>

### src/components/ClassCalendar.tsx

- [ ] State [line 37](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ClassCalendar.tsx:37): `[month, setMonth] = useState(() => localDate( new Date(), Intl.DateTimeFormat().resolvedOptions().timeZone, ).slice(0, 7), )`

<a id="src-components-classmanagement-tsx"></a>

### src/components/ClassManagement.tsx

- [ ] State [line 117](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ClassManagement.tsx:117): `[mode, setMode] = useState<"edit" &#124; "move" &#124; "cancel" &#124; "reserve" &#124; "actions" &#124; null>( null, )`
- [ ] State [line 120](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ClassManagement.tsx:120): `[result, setResult] = useState<{ message: string; failed: boolean } &#124; null>(null)`
- [ ] UI [line 266](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ClassManagement.tsx:266): `<SheetPresence>`
- [ ] UI [line 266](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ClassManagement.tsx:266): `<Sheet title={t("Class actions")} onClose={()=>setMode(null)}>`
- [ ] UI [line 272](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ClassManagement.tsx:272): `<FormSheet key={mode} title={ mode === "edit" ? "Edit session" : mode === "move" ? "Move one class" : "Cancel this class" } description={mode === "edit" ? undefined : '${s.service_name_snapshot} · ${timeFormat.format(new Date(s.starts_at))} – ${timeFormat.format(new Date(s.ends_at))} · ${t("Attendees: {{count}}", { count: s.booked_spots })}'} cancelLabel={mode === "edit" ? undefined : "Keep current class"} submitLabel={mode === "edit" ? undefined : mode === "move" ? "Move this occurrence" : "Cancel class and notify"} summary={mode === "edit" ? undefined : <View style={{ padding: 16, borderRadi … (read source)`
- [ ] State [line 360](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ClassManagement.tsx:360): `[customer, setCustomer] = useState<ChoiceItem &#124; null>(null)`
- [ ] State [line 361](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ClassManagement.tsx:361): `[enrollment, setEnrollment] = useState<ClassEnrollment &#124; null>(null)`
- [ ] State [line 362](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ClassManagement.tsx:362): `[override, setOverride] = useState(false)`
- [ ] State [line 363](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ClassManagement.tsx:363): `[confirm, setConfirm] = useState(false)`
- [ ] UI [line 378](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ClassManagement.tsx:378): `<Sheet title={t("Reserve attendee")} busy={action.busy} onClose={onClose}>`
- [ ] UI [line 511](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ClassManagement.tsx:511): `<Sheet title={title} busy={busy} onClose={onClose}>`
- [ ] State [line 523](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ClassManagement.tsx:523): `[step, setStep] = useState(1)`
- [ ] State [line 527](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ClassManagement.tsx:527): `[branch, setBranch] = useState<EntityChoice &#124; null>(null)`
- [ ] State [line 528](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ClassManagement.tsx:528): `[service, setService] = useState<EntityChoice &#124; null>(null)`
- [ ] State [line 529](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ClassManagement.tsx:529): `[lead, setLead] = useState<ChoiceItem &#124; null>(null)`
- [ ] State [line 530](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ClassManagement.tsx:530): `[assistants, setAssistants] = useState<ChoiceItem[]>([])`
- [ ] State [line 531](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ClassManagement.tsx:531): `[date, setDate] = useState(format(new Date(), "yyyy-MM-dd"))`
- [ ] State [line 532](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ClassManagement.tsx:532): `[time, setTime] = useState("09:00")`
- [ ] State [line 533](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ClassManagement.tsx:533): `[mode, setMode] = useState("ONCE")`
- [ ] State [line 534](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ClassManagement.tsx:534): `[weeklySlots, setWeeklySlots] = useState<WeeklySlot[]>([ { id: "first", weekday: 1, time: "09:00" }, ])`
- [ ] State [line 537](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ClassManagement.tsx:537): `[count, setCount] = useState("1")`
- [ ] State [line 538](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ClassManagement.tsx:538): `[dates, setDates] = useState<{ date: string; time: string }[]>([])`
- [ ] State [line 539](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ClassManagement.tsx:539): `[capacity, setCapacity] = useState("8")`
- [ ] State [line 540](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ClassManagement.tsx:540): `[minimum, setMinimum] = useState("1")`
- [ ] State [line 541](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ClassManagement.tsx:541): `[cutoff, setCutoff] = useState("0")`
- [ ] State [line 542](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ClassManagement.tsx:542): `[notes, setNotes] = useState("")`
- [ ] State [line 543](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ClassManagement.tsx:543): `[series, setSeries] = useState("")`
- [ ] State [line 544](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ClassManagement.tsx:544): `[confirm, setConfirm] = useState(false)`
- [ ] State [line 1049](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ClassManagement.tsx:1049): `[page, setPage] = useState(1)`
- [ ] State [line 1065](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ClassManagement.tsx:1065): `[selectedBranch, setBranch] = useState<EntityChoice &#124; null>(null)`
- [ ] State [line 1066](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ClassManagement.tsx:1066): `[selectedService, setService] = useState<string &#124; null>(null)`
- [ ] State [line 1067](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ClassManagement.tsx:1067): `[customer, setCustomer] = useState<ChoiceItem &#124; null>(null)`
- [ ] State [line 1068](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ClassManagement.tsx:1068): `[series, setSeries] = useState<ChoiceItem &#124; null>(null)`
- [ ] State [line 1069](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ClassManagement.tsx:1069): `[date, setDate] = useState(() => format(new Date(Date.now() + 86400000), "yyyy-MM-dd"))`
- [ ] State [line 1070](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ClassManagement.tsx:1070): `[time, setTime] = useState(() => format(new Date(), "HH:mm"))`
- [ ] State [line 1071](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ClassManagement.tsx:1071): `[override, setOverride] = useState(false)`
- [ ] State [line 1071](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ClassManagement.tsx:1071): `[notice, setNotice] = useState("")`
- [ ] State [line 1118](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ClassManagement.tsx:1118): `[capacity, setCapacity] = useState(String(s.capacity))`
- [ ] State [line 1119](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ClassManagement.tsx:1119): `[minimum, setMinimum] = useState(String(s.minimum_attendees))`
- [ ] State [line 1120](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ClassManagement.tsx:1120): `[cutoff, setCutoff] = useState(String(s.booking_cutoff_minutes))`
- [ ] State [line 1121](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ClassManagement.tsx:1121): `[saved, setSaved] = useState(false)`

<a id="src-components-collapsiblecontent-tsx"></a>

### src/components/CollapsibleContent.tsx

- [ ] State [line 6](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/CollapsibleContent.tsx:6): `[progress]=useState(()=>new Animated.Value(open?1:0))`
- [ ] State [line 6](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/CollapsibleContent.tsx:6): `[height,setHeight]=useState<number&#124;null>(null)`
- [ ] State [line 7](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/CollapsibleContent.tsx:7): `[visited,setVisited]=useState(open)`

<a id="src-components-csvexport-tsx"></a>

### src/components/CsvExport.tsx

- [ ] State [line 42](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/CsvExport.tsx:42): `[busy, setBusy] = useState(false)`
- [ ] State [line 43](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/CsvExport.tsx:43): `[error, setError] = useState("")`

<a id="src-components-customereditor-tsx"></a>

### src/components/CustomerEditor.tsx

- [ ] State [line 85](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/CustomerEditor.tsx:85): `[initial] = useState(() => customer ? customerDraft(customer) : { ...customerDraft(), emails: [{ value: "", label: "", primary: true }], phones: [{ value: "", label: "", primary: true }], }, )`
- [ ] State [line 94](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/CustomerEditor.tsx:94): `[active, setActive] = useState(customer?.is_active ?? true)`
- [ ] State [line 95](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/CustomerEditor.tsx:95): `[sendInvite, setSendInvite] = useState(true)`
- [ ] State [line 96](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/CustomerEditor.tsx:96): `[dismissed, setDismissed] = useState(false)`
- [ ] State [line 97](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/CustomerEditor.tsx:97): `[draft, setDraft] = useState(initial)`
- [ ] State [line 98](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/CustomerEditor.tsx:98): `[busy, setBusy] = useState(false)`
- [ ] State [line 99](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/CustomerEditor.tsx:99): `[saved, setSaved] = useState<string &#124; null>(null)`
- [ ] State [line 100](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/CustomerEditor.tsx:100): `[uncertain, setUncertain] = useState(false)`
- [ ] State [line 101](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/CustomerEditor.tsx:101): `[error, setError] = useState("")`
- [ ] State [line 102](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/CustomerEditor.tsx:102): `[matches, setMatches] = useState<DuplicateCustomerError["matches"]>([])`

<a id="src-components-customerhandoff-tsx"></a>

### src/components/CustomerHandoff.tsx

- [ ] State [line 15](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/CustomerHandoff.tsx:15): `[busy, setBusy] = useState(false)`
- [ ] State [line 16](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/CustomerHandoff.tsx:16): `[error, setError] = useState("")`

<a id="src-components-customertools-tsx"></a>

### src/components/CustomerTools.tsx

- [ ] State [line 33](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/CustomerTools.tsx:33): `[panelWidth, setPanelWidth] = useState(0)`
- [ ] State [line 37](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/CustomerTools.tsx:37): `[invite, setInvite] = useState(false)`
- [ ] State [line 38](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/CustomerTools.tsx:38): `[message, setMessage] = useState("")`
- [ ] UI [line 109](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/CustomerTools.tsx:109): `<SheetPresence>`
- [ ] UI [line 110](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/CustomerTools.tsx:110): `<FormSheet title="Invite customer" description="Send an email invitation to connect this customer to their portal account." permissions={["UPDATE_CUSTOMER"]} fields={[ { key: "email", label: "Email address", initial: c.primary_email ?? "", required: true, maxLength: 254, }, { key: "message", label: "Message", maxLength: 1000 }, ]} onClose={() => setInvite(false)} write={async (v) => { await api.post('/orgs/${org.id}/customers/${c.id}/invite', { email: String(v.email).trim(), message: String(v.message).trim() &#124;&#124; undefined, }); setMessage(t("Invitation sent")); }} />`
- [ ] State [line 144](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/CustomerTools.tsx:144): `[mode, setMode] = useState< &#124; { kind: "default" &#124; "remove" &#124; "cancel"; id: string; label: string } &#124; null >(null)`
- [ ] State [line 148](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/CustomerTools.tsx:148): `[share, setShare] = useState<CardSaveRequest &#124; null>(null)`
- [ ] State [line 149](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/CustomerTools.tsx:149): `[shareError, setShareError] = useState("")`
- [ ] State [line 165](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/CustomerTools.tsx:165): `[sendEmail, setSendEmail] = useState(false)`
- [ ] UI [line 280](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/CustomerTools.tsx:280): `<SheetPresence>`
- [ ] UI [line 281](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/CustomerTools.tsx:281): `<FormSheet title={ mode.kind === "default" ? "Set as default" : mode.kind === "remove" ? "Remove saved card?" : "Cancel link" } description={ mode.kind === "remove" ? t("{{card}} will no longer be available for staff charges.", { card: mode.label }) : mode.label } summary={mode.kind === "remove" ? <View style={{ gap: 8 }}> {cards.data?.find(card => card.id === mode.id)?.is_default ? <View style={{ padding: 12, borderWidth: 1, borderColor: colors.border, borderRadius: 8, backgroundColor: colors["surface-muted"] }}> <Muted>{t("The next most recently saved card, if available, becomes the default. … (read source)`
- [ ] UI [line 318](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/CustomerTools.tsx:318): `<SheetPresence>`
- [ ] UI [line 319](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/CustomerTools.tsx:319): `<Sheet title={t("Scan to save a card")} onClose={() => setShare(null)}>`

<a id="src-components-customerworkspace-tsx"></a>

### src/components/CustomerWorkspace.tsx

- [ ] State [line 83](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/CustomerWorkspace.tsx:83): `[tab, setTab] = useState("details")`
- [ ] State [line 84](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/CustomerWorkspace.tsx:84): `[editing, setEditing] = useState(false)`
- [ ] State [line 85](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/CustomerWorkspace.tsx:85): `[draft, setDraft] = useState(() => customerDraft(c))`
- [ ] State [line 86](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/CustomerWorkspace.tsx:86): `[active, setActive] = useState(c.is_active)`
- [ ] State [line 87](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/CustomerWorkspace.tsx:87): `[error, setError] = useState("")`
- [ ] State [line 88](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/CustomerWorkspace.tsx:88): `[baseline, setBaseline] = useState(() => JSON.stringify({ draft: customerDraft(c), active: c.is_active }), )`
- [ ] UI [line 240](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/CustomerWorkspace.tsx:240): `<Tabs value={tab} onChange={(next) => requestLeave( () => setTab(next), Object.keys(useUnsavedStore.getState().entries).filter( (id) => id !== draftId, ), ) } items={[ { value: "details", label: t("Details"), icon: ( <User size={16} color={tab === "details" ? colors.text : colors["text-subtle"]} /> ), }, { value: "contacts", label: t("Contacts"), icon: ( <Mail size={16} color={tab === "contacts" ? colors.text : colors["text-subtle"]} /> ), }, { value: "account", label: t("Account & payments"), icon: ( <CreditCard size={16} color={tab === "account" ? colors.text : colors["text-subtle"]} /> ), } … (read source)`

<a id="src-components-dashboardcharts-tsx"></a>

### src/components/DashboardCharts.tsx

- [ ] State [line 38](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/DashboardCharts.tsx:38): `[width, setWidth] = useState(0)`
- [ ] State [line 39](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/DashboardCharts.tsx:39): `[view, setView] = useState("activity")`
- [ ] State [line 40](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/DashboardCharts.tsx:40): `[visible, setVisible] = useState<string[]>( definitions.map((d) => d.key), )`
- [ ] State [line 43](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/DashboardCharts.tsx:43): `[selection, setSelection] = useState<number &#124; null>(null)`
- [ ] State [line 48](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/DashboardCharts.tsx:48): `[details, setDetails] = useState(false)`
- [ ] UI [line 109](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/DashboardCharts.tsx:109): `<SegmentedControl label={t("Chart view")} value={view} onChange={setView} options={[ { value: "activity", label: t("Activity") }, { value: "cumulative", label: t("Cumulative") }, ]} />`

<a id="src-components-dashboardconfirm-tsx"></a>

### src/components/DashboardConfirm.tsx

- [ ] State [line 9](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/DashboardConfirm.tsx:9): `[done, setDone] = useState(false)`

<a id="src-components-datefield-tsx"></a>

### src/components/DateField.tsx

- [ ] State [line 29](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/DateField.tsx:29): `[open, setOpen] = useState(false)`
- [ ] UI [line 85](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/DateField.tsx:85): `<SheetPresence disabled={Platform.OS !== "ios"}>`
- [ ] UI [line 87](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/DateField.tsx:87): `<Sheet title={label} onClose={() => setOpen(false)}>`

<a id="src-components-detailedpagination-tsx"></a>

### src/components/DetailedPagination.tsx

- [ ] State [line 13](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/DetailedPagination.tsx:13): `[draft, setDraft] = useState({page: current, value: ""})`

<a id="src-components-directory-tsx"></a>

### src/components/Directory.tsx

- [ ] State [line 67](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Directory.tsx:67): `[page, setPage] = useState(1)`
- [ ] State [line 68](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Directory.tsx:68): `[draft, setDraft] = useState("")`
- [ ] State [line 69](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Directory.tsx:69): `[search, setSearch] = useState("")`
- [ ] State [line 70](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Directory.tsx:70): `[filter, setFilter] = useState<DirectoryFilter>("all")`
- [ ] State [line 71](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Directory.tsx:71): `[category, setCategory] = useState("")`
- [ ] State [line 72](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Directory.tsx:72): `[pageSize, setPageSize] = useState(kind === "branches" ? 12 : 20)`
- [ ] State [line 73](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Directory.tsx:73): `[target, setTarget] = useState<DirectoryTarget &#124; null>(null)`
- [ ] UI [line 583](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Directory.tsx:583): `<Tabs bordered={false} value={filter} onChange={(value) => { setFilter(value); setPage(1); }} items={ kind === "customers" ? [ { value: "all" as const, label: t("All") }, { value: "linked" as const, label: t("With account") }, { value: "guest" as const, label: t("Guests") }, ] : [ { value: "all" as const, label: t("All") }, { value: "active" as const, label: t("Active") }, { value: "inactive" as const, label: t("Inactive") }, ] } />`
- [ ] UI [line 757](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Directory.tsx:757): `<SheetPresence>`

<a id="src-components-directoryactions-tsx"></a>

### src/components/DirectoryActions.tsx

- [ ] State [line 41](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/DirectoryActions.tsx:41): `[action, setAction] = useState<DirectoryAction &#124; null>( target.action ?? null, )`
- [ ] State [line 44](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/DirectoryActions.tsx:44): `[reason, setReason] = useState("")`
- [ ] State [line 45](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/DirectoryActions.tsx:45): `[mode, setMode] = useState<"RESTORE" &#124; "START_FRESH">("RESTORE")`
- [ ] State [line 46](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/DirectoryActions.tsx:46): `[busy, setBusy] = useState(false)`
- [ ] State [line 47](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/DirectoryActions.tsx:47): `[error, setError] = useState("")`
- [ ] State [line 48](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/DirectoryActions.tsx:48): `[uncertain, setUncertain] = useState(false)`
- [ ] UI [line 142](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/DirectoryActions.tsx:142): `<Sheet title={action ? t(label) : t("Actions")} busy={busy} onClose={() => void close()} >`

<a id="src-components-enrollmentactions-tsx"></a>

### src/components/EnrollmentActions.tsx

- [ ] State [line 32](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/EnrollmentActions.tsx:32): `[mode, setMode] = useState<string &#124; null>(null)`
- [ ] State [line 33](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/EnrollmentActions.tsx:33): `[amount, setAmount] = useState("")`
- [ ] State [line 34](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/EnrollmentActions.tsx:34): `[method, setMethod] = useState("CASH")`
- [ ] State [line 35](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/EnrollmentActions.tsx:35): `[refundMethod, setRefundMethod] = useState("CASH")`
- [ ] State [line 36](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/EnrollmentActions.tsx:36): `[reason, setReason] = useState("")`
- [ ] State [line 37](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/EnrollmentActions.tsx:37): `[payment, setPayment] = useState("")`
- [ ] State [line 38](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/EnrollmentActions.tsx:38): `[session, setSession] = useState("")`
- [ ] State [line 39](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/EnrollmentActions.tsx:39): `[visits, setVisits] = useState("1")`
- [ ] State [line 40](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/EnrollmentActions.tsx:40): `[confirmed, setConfirmed] = useState(false)`
- [ ] State [line 41](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/EnrollmentActions.tsx:41): `[cycleEnd, setCycleEnd] = useState(true)`
- [ ] State [line 42](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/EnrollmentActions.tsx:42): `[override, setOverride] = useState(false)`
- [ ] State [line 43](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/EnrollmentActions.tsx:43): `[date, setDate] = useState("")`
- [ ] State [line 44](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/EnrollmentActions.tsx:44): `[time, setTime] = useState("12:00")`
- [ ] State [line 45](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/EnrollmentActions.tsx:45): `[notice, setNotice] = useState("")`
- [ ] UI [line 272](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/EnrollmentActions.tsx:272): `<SheetPresence>`
- [ ] UI [line 273](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/EnrollmentActions.tsx:273): `<Sheet title={t( mode === "payment" ? "Record enrollment payment" : mode === "refund" ? "Refund enrollment payment" : mode === "deadline" ? "Extend payment deadline" : statusAction ? statusTitle : mode.replaceAll("_", " "), )} busy={busy} onClose={() => setMode(null)} >`

<a id="src-components-enrollmentdirectoryrow-tsx"></a>

### src/components/EnrollmentDirectoryRow.tsx

- [ ] State [line 16](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/EnrollmentDirectoryRow.tsx:16): `[review, setReview] = useState<string &#124; null>(null)`
- [ ] UI [line 31](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/EnrollmentDirectoryRow.tsx:31): `<SheetPresence>`

<a id="src-components-enrollmentreview-tsx"></a>

### src/components/EnrollmentReview.tsx

- [ ] State [line 26](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/EnrollmentReview.tsx:26): `[reason, setReason] = useState("")`
- [ ] State [line 27](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/EnrollmentReview.tsx:27): `[eligible, setEligible] = useState(true)`
- [ ] State [line 28](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/EnrollmentReview.tsx:28): `[revoked, setRevoked] = useState(false)`
- [ ] State [line 29](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/EnrollmentReview.tsx:29): `[amount, setAmount] = useState(() => { const cents = e.session_refund_allocations?.find( (a) => a.session_id === sessionId, )?.amount_cents; return cents === undefined ? "" : (cents / 100).toFixed(2); })`
- [ ] State [line 35](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/EnrollmentReview.tsx:35): `[initialAmount]=useState(amount)`
- [ ] State [line 35](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/EnrollmentReview.tsx:35): `[closeRequest,setCloseRequest]=useState<(()=>void)&#124;null>(null)`
- [ ] UI [line 52](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/EnrollmentReview.tsx:52): `<Sheet title={t("Review cancelled session")} busy={action.busy} onClose={onClose} beforeClose={requestClose} >`

<a id="src-components-entityimage-tsx"></a>

### src/components/EntityImage.tsx

- [ ] State [line 55](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/EntityImage.tsx:55): `[selected, setSelected] = useState<SelectedImage &#124; null>(null)`
- [ ] State [line 56](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/EntityImage.tsx:56): `[busy, setBusy] = useState(false)`
- [ ] State [line 57](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/EntityImage.tsx:57): `[message, setMessage] = useState("")`
- [ ] State [line 58](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/EntityImage.tsx:58): `[remove, setRemove] = useState(false)`
- [ ] State [line 59](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/EntityImage.tsx:59): `[refreshOnly, setRefreshOnly] = useState(false)`
- [ ] State [line 60](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/EntityImage.tsx:60): `[confirmationPending, setConfirmationPending] = useState(false)`
- [ ] UI [line 364](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/EntityImage.tsx:364): `<SheetPresence>`
- [ ] UI [line 365](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/EntityImage.tsx:365): `<Sheet title={t("Remove image")} busy={busy} onClose={() => setRemove(false)} >`

<a id="src-components-field-tsx"></a>

### src/components/Field.tsx

- [ ] State [line 20](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Field.tsx:20): `[focused, setFocused] = useState(false)`

<a id="src-components-formsheet-tsx"></a>

### src/components/FormSheet.tsx

- [ ] State [line 74](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/FormSheet.tsx:74): `[values, setValues] = useState<FormValues>(() => Object.fromEntries( fields.map((f) => [ f.key, f.initial ?? (f.type === "check" ? false : ""), ]), ), )`
- [ ] State [line 82](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/FormSheet.tsx:82): `[confirmed, setConfirmed] = useState(false)`
- [ ] State [line 83](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/FormSheet.tsx:83): `[initial] = useState(() => JSON.stringify(values))`
- [ ] State [line 84](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/FormSheet.tsx:84): `[saved, setSaved] = useState(false)`
- [ ] State [line 85](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/FormSheet.tsx:85): `[closeRequest, setCloseRequest] = useState<(() => void) &#124; null>(null)`
- [ ] State [line 99](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/FormSheet.tsx:99): `[observedUpdate, setObservedUpdate] = useState(fieldUpdates?.key)`

<a id="src-components-intakeforms-tsx"></a>

### src/components/IntakeForms.tsx

- [ ] State [line 61](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/IntakeForms.tsx:61): `[page, setPage] = useState(1)`
- [ ] State [line 211](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/IntakeForms.tsx:211): `[title, setTitle] = useState(current?.title ?? data.service.name)`
- [ ] State [line 212](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/IntakeForms.tsx:212): `[description, setDescription] = useState(current?.description ?? "")`
- [ ] State [line 213](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/IntakeForms.tsx:213): `[active, setActive] = useState(current?.active ?? true)`
- [ ] State [line 214](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/IntakeForms.tsx:214): `[assign, setAssign] = useState(false)`
- [ ] State [line 215](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/IntakeForms.tsx:215): `[fields, setFields] = useState<Question[]>(current?.fields ?? [])`
- [ ] State [line 216](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/IntakeForms.tsx:216): `[history, setHistory] = useState<Version &#124; null>(null)`
- [ ] State [line 217](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/IntakeForms.tsx:217): `[confirm, setConfirm] = useState(false)`
- [ ] UI [line 463](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/IntakeForms.tsx:463): `<SheetPresence>`
- [ ] UI [line 464](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/IntakeForms.tsx:464): `<Sheet title={'${t("Version")} ${history.revision} · ${history.title}'} onClose={() => setHistory(null)} >`
- [ ] UI [line 478](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/IntakeForms.tsx:478): `<SheetPresence>`
- [ ] UI [line 479](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/IntakeForms.tsx:479): `<Sheet title={t("Publish version")} busy={save.isPending} onClose={() => setConfirm(false)} >`

<a id="src-components-locationmap-tsx"></a>

### src/components/LocationMap.tsx

- [ ] State [line 11](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/LocationMap.tsx:11): `[failed, setFailed] = useState(false)`

<a id="src-components-notificationfeed-tsx"></a>

### src/components/NotificationFeed.tsx

- [ ] UI [line 96](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/NotificationFeed.tsx:96): `<Tabs value={filter} onChange={onFilter} items={[ { value: "all", label: t("All") }, { value: "unread", label: t("Unread"), count: unreadCount }, ]} />`

<a id="src-components-notificationpreview-tsx"></a>

### src/components/NotificationPreview.tsx

- [ ] State [line 44](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/NotificationPreview.tsx:44): `[error, setError] = useState("")`
- [ ] State [line 45](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/NotificationPreview.tsx:45): `[busy, setBusy] = useState(false)`

<a id="src-components-openinghourseditor-tsx"></a>

### src/components/OpeningHoursEditor.tsx

- [ ] State [line 62](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/OpeningHoursEditor.tsx:62): `[mode, setMode] = useState<"list" &#124; "calendar">("list")`
- [ ] State [line 63](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/OpeningHoursEditor.tsx:63): `[copy, setCopy] = useState<number &#124; null>(null)`
- [ ] State [line 64](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/OpeningHoursEditor.tsx:64): `[month, setMonth] = useState(today.slice(0, 7))`
- [ ] State [line 65](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/OpeningHoursEditor.tsx:65): `[selected, setSelected] = useState(today)`
- [ ] UI [line 110](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/OpeningHoursEditor.tsx:110): `<SegmentedControl label={t("Schedule view")} value={mode} onChange={setMode} options={[ { value: "list", label: t("List"), icon: <List size={14} color={colors["text-muted"]} />, }, { value: "calendar", label: t("Calendar"), icon: <CalendarDays size={14} color={colors["text-muted"]} />, }, ]} />`
- [ ] UI [line 383](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/OpeningHoursEditor.tsx:383): `<SheetPresence>`
- [ ] UI [line 385](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/OpeningHoursEditor.tsx:385): `<Sheet title={t("Copy this day to…")} onClose={() => setCopy(null)}>`

<a id="src-components-organizationpayments-tsx"></a>

### src/components/OrganizationPayments.tsx

- [ ] State [line 27](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/OrganizationPayments.tsx:27): `[accepted, setAccepted] = useState(false)`
- [ ] State [line 28](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/OrganizationPayments.tsx:28): `[message, setMessage] = useState("")`
- [ ] State [line 208](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/OrganizationPayments.tsx:208): `[mode, setMode] = useState(org.manual_payment_fee_mode)`
- [ ] State [line 209](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/OrganizationPayments.tsx:209): `[exact, setExact] = useState( org.manual_payment_fee_cents == null ? "" : String(org.manual_payment_fee_cents / 100), )`
- [ ] State [line 214](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/OrganizationPayments.tsx:214): `[rate, setRate] = useState( org.manual_payment_fee_rate_bps == null ? "" : String(org.manual_payment_fee_rate_bps / 100), )`
- [ ] State [line 219](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/OrganizationPayments.tsx:219): `[fixed, setFixed] = useState( org.manual_payment_fee_fixed_cents == null ? "" : String(org.manual_payment_fee_fixed_cents / 100), )`
- [ ] State [line 330](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/OrganizationPayments.tsx:330): `[address, setAddress] = useState(original)`
- [ ] State [line 331](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/OrganizationPayments.tsx:331): `[state, setState] = useState("")`
- [ ] State [line 332](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/OrganizationPayments.tsx:332): `[confirmed, setConfirmed] = useState(false)`
- [ ] State [line 333](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/OrganizationPayments.tsx:333): `[ending, setEnding] = useState<string &#124; null>(null)`
- [ ] State [line 334](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/OrganizationPayments.tsx:334): `[reason, setReason] = useState("")`
- [ ] State [line 335](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/OrganizationPayments.tsx:335): `[endConfirmed, setEndConfirmed] = useState(false)`
- [ ] UI [line 471](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/OrganizationPayments.tsx:471): `<SheetPresence>`
- [ ] UI [line 472](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/OrganizationPayments.tsx:472): `<Sheet title={t("End {{state}} registration?", { state: tax.active_registrations.find((registration) => registration.id === ending)?.state ?? tax.active_registrations.find((registration) => registration.id === ending)?.country ?? t("Tax") })} busy={end.isPending} onClose={() => { setEnding(null); setReason(""); setEndConfirmed(false); }} >`

<a id="src-components-organizationtranslations-tsx"></a>

### src/components/OrganizationTranslations.tsx

- [ ] State [line 25](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/OrganizationTranslations.tsx:25): `[pendingLanguage,setPendingLanguage]=useState<string&#124;null>(null)`
- [ ] State [line 27](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/OrganizationTranslations.tsx:27): `[entity,setEntity]=useState("")`
- [ ] State [line 27](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/OrganizationTranslations.tsx:27): `[locale,setLocale]=useState("")`
- [ ] State [line 27](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/OrganizationTranslations.tsx:27): `[status,setStatus]=useState("")`
- [ ] State [line 27](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/OrganizationTranslations.tsx:27): `[page,setPage]=useState(1)`
- [ ] State [line 27](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/OrganizationTranslations.tsx:27): `[queued,setQueued]=useState<number&#124;null>(null)`
- [ ] State [line 28](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/OrganizationTranslations.tsx:28): `[drafts,setDrafts]=useState<Record<string,TranslationDraftState>>({})`
- [ ] State [line 28](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/OrganizationTranslations.tsx:28): `[pendingLeave,setPendingLeave]=useState<(()=>void)&#124;null>(null)`
- [ ] UI [line 50](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/OrganizationTranslations.tsx:50): `<Tabs value={entity} onChange={v=>changeFilter(setEntity,v)} items={translationEntities.map(o=>({...o,label:t(o.label)}))}/>`
- [ ] State [line 62](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/OrganizationTranslations.tsx:62): `[contentWidth,setContentWidth]=useState(0)`
- [ ] State [line 70](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/OrganizationTranslations.tsx:70): `[draft,setDraft]=useState<{initial:string;text:string}&#124;null>(null)`
- [ ] State [line 70](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/OrganizationTranslations.tsx:70): `[discard,setDiscard]=useState(false)`
- [ ] State [line 90](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/OrganizationTranslations.tsx:90): `[draft,setDraft]=useState<TranslationDraftState>({dirty:false,busy:false})`
- [ ] State [line 90](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/OrganizationTranslations.tsx:90): `[closeRequest,setCloseRequest]=useState<(()=>void)&#124;null>(null)`
- [ ] UI [line 91](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/OrganizationTranslations.tsx:91): `<Sheet title={t("Translations")} busy={draft.busy} onClose={onClose} beforeClose={dismiss=>{if(draft.dirty)setCloseRequest(()=>()=>dismiss());else dismiss();}}>`

<a id="src-components-otpinput-tsx"></a>

### src/components/OtpInput.tsx

- [ ] State [line 9](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/OtpInput.tsx:9): `[focused,setFocused]=useState(false)`

<a id="src-components-pageelements-tsx"></a>

### src/components/PageElements.tsx

- [ ] State [line 25](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/PageElements.tsx:25): `[availableWidth, setAvailableWidth] = useState(0)`
- [ ] State [line 163](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/PageElements.tsx:163): `[layouts, setLayouts] = useState< Record<string, { x: number; width: number }> >({})`
- [ ] State [line 166](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/PageElements.tsx:166): `[indicator] = useState(() => ({ x: new Animated.Value(0), width: new Animated.Value(0), }))`
- [ ] State [line 171](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/PageElements.tsx:171): `[viewport, setViewport] = useState(0)`

<a id="src-components-passwordfield-tsx"></a>

### src/components/PasswordField.tsx

- [ ] State [line 12](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/PasswordField.tsx:12): `[visible, setVisible] = useState(false)`

<a id="src-components-paymentpolicyfields-tsx"></a>

### src/components/PaymentPolicyFields.tsx

- [ ] State [line 27](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/PaymentPolicyFields.tsx:27): `[text, setText] = useState(String(decimal ? value / 100 : value))`
- [ ] State [line 33](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/PaymentPolicyFields.tsx:33): `[observed, setObserved] = useState(value)`

<a id="src-components-paymentpolicyoverride-tsx"></a>

### src/components/PaymentPolicyOverride.tsx

- [ ] State [line 38](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/PaymentPolicyOverride.tsx:38): `[open, setOpen] = useState(false)`
- [ ] UI [line 59](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/PaymentPolicyOverride.tsx:59): `<SheetPresence>`
- [ ] State [line 89](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/PaymentPolicyOverride.tsx:89): `[custom, setCustom] = useState(!!value)`
- [ ] State [line 90](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/PaymentPolicyOverride.tsx:90): `[policy, setPolicy] = useState(value ?? BOOK_ONLY_POLICY)`
- [ ] State [line 91](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/PaymentPolicyOverride.tsx:91): `[amount, setAmount] = useState( ((value?.deposit?.value ?? 2500) / 100).toFixed(2), )`
- [ ] State [line 94](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/PaymentPolicyOverride.tsx:94): `[hold, setHold] = useState(String(value?.hold_minutes ?? 35))`
- [ ] State [line 95](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/PaymentPolicyOverride.tsx:95): `[publicMode, setPublicMode] = useState( publicBooking == null ? "inherit" : String(publicBooking), )`
- [ ] State [line 98](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/PaymentPolicyOverride.tsx:98): `[confirmed, setConfirmed] = useState(false)`
- [ ] UI [line 115](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/PaymentPolicyOverride.tsx:115): `<Sheet title={t("Customer payment policy")} busy={action.busy} onClose={onClose} >`

<a id="src-components-payments-tsx"></a>

### src/components/Payments.tsx

- [ ] State [line 81](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Payments.tsx:81): `[draft, setDraft] = useState({ ...initialManualPayment })`
- [ ] State [line 82](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Payments.tsx:82): `[tab, setTab] = useState<"history" &#124; "record" &#124; "request">( initialAction === "record" && canRecord ? "record" : initialAction === "request" && paymentLink ? "request" : "history", )`
- [ ] State [line 89](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Payments.tsx:89): `[pending, setPending] = useState<ManualPaymentBody &#124; null>(null)`
- [ ] State [line 90](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Payments.tsx:90): `[confirmation, setConfirmation] = useState<ManualPaymentBody &#124; null>( null, )`
- [ ] State [line 93](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Payments.tsx:93): `[ready, setReady] = useState(false)`
- [ ] State [line 94](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Payments.tsx:94): `[busy, setBusy] = useState(false)`
- [ ] State [line 95](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Payments.tsx:95): `[linkBusy, setLinkBusy] = useState(false)`
- [ ] State [line 96](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Payments.tsx:96): `[financialBusy, setFinancialBusy] = useState(false)`
- [ ] State [line 97](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Payments.tsx:97): `[terminalBusy, setTerminalBusy] = useState(false)`
- [ ] State [line 98](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Payments.tsx:98): `[collectionBlocked, setCollectionBlocked] = useState(!!paymentLink)`
- [ ] State [line 99](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Payments.tsx:99): `[message, setMessage] = useState("")`
- [ ] State [line 100](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Payments.tsx:100): `[restoreAttempt, setRestoreAttempt] = useState(0)`
- [ ] UI [line 801](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Payments.tsx:801): `<SheetPresence>`
- [ ] UI [line 802](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Payments.tsx:802): `<Sheet title={t("Confirm recorded payment")} onClose={() => setConfirmation(null)} busy={busy} >`

<a id="src-components-photogallery-tsx"></a>

### src/components/PhotoGallery.tsx

- [ ] State [line 36](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/PhotoGallery.tsx:36): `[dragging, setDragging] = useState(false)`
- [ ] State [line 37](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/PhotoGallery.tsx:37): `[busy, setBusy] = useState(false)`
- [ ] State [line 38](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/PhotoGallery.tsx:38): `[uploadBusy, setUploadBusy] = useState(false)`
- [ ] State [line 39](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/PhotoGallery.tsx:39): `[needsRefresh, setNeedsRefresh] = useState(false)`
- [ ] State [line 40](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/PhotoGallery.tsx:40): `[error, setError] = useState("")`
- [ ] State [line 41](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/PhotoGallery.tsx:41): `[remove, setRemove] = useState<string &#124; null>(null)`
- [ ] UI [line 275](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/PhotoGallery.tsx:275): `<SheetPresence>`
- [ ] UI [line 276](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/PhotoGallery.tsx:276): `<Sheet title={t("Remove image")} busy={busy} onClose={() => setRemove(null)} >`

<a id="src-components-recordactivity-tsx"></a>

### src/components/RecordActivity.tsx

- [ ] State [line 35](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/RecordActivity.tsx:35): `[page, setPage] = useState(1)`

<a id="src-components-recoverychart-tsx"></a>

### src/components/RecoveryChart.tsx

- [ ] State [line 10](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/RecoveryChart.tsx:10): `[width, setWidth] = useState(300)`
- [ ] State [line 11](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/RecoveryChart.tsx:11): `[selected, setSelected] = useState<string &#124; null>(null)`
- [ ] State [line 12](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/RecoveryChart.tsx:12): `[table, setTable] = useState(false)`

<a id="src-components-relatedbookings-tsx"></a>

### src/components/RelatedBookings.tsx

- [ ] State [line 35](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/RelatedBookings.tsx:35): `[page, setPage] = useState(1)`

<a id="src-components-reorderablephotos-tsx"></a>

### src/components/ReorderablePhotos.tsx

- [ ] State [line 64](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ReorderablePhotos.tsx:64): `[onSettled] = useState(() => () => { settled.current?.(); settled.current = null; })`
- [ ] State [line 68](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ReorderablePhotos.tsx:68): `[visual, setVisual] = useState<{ key: string; keys: string[]; settling: boolean; offsets: Record<string, number>; } &#124; null>(null)`
- [ ] State [line 323](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ReorderablePhotos.tsx:323): `[position, setPosition] = useState(() => ({ revision, y: new Animated.Value(offset), }))`
- [ ] State [line 400](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ReorderablePhotos.tsx:400): `[handlers] = useState<GestureResponderHandlers>( // PanResponder stores these closures; refs are read only when a gesture fires. // eslint-disable-next-line react-hooks/refs () => PanResponder.create({ onStartShouldSetPanResponder: () => !latest.current.disabled, onPanResponderGrant: (e) => { const locationY = e.nativeEvent.locationY; const generation = ++gesture.current.generation; gesture.current.active = true; gesture.current.startY = Number.NaN; gesture.current.dy = 0; latest.current.start(Number.NaN); // Touch pageY can be relative to a nested React root. Measure the grip // in the same w … (read source)`

<a id="src-components-responsivegrid-tsx"></a>

### src/components/ResponsiveGrid.tsx

- [ ] State [line 17](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ResponsiveGrid.tsx:17): `[width, setWidth] = useState(0)`

<a id="src-components-retention-tsx"></a>

### src/components/Retention.tsx

- [ ] State [line 60](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Retention.tsx:60): `[page, setPage] = useState(1)`
- [ ] State [line 61](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Retention.tsx:61): `[future, setFuture] = useState("false")`
- [ ] State [line 62](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Retention.tsx:62): `[branch, setBranch] = useState<WorkflowChoice &#124; null>(null)`
- [ ] State [line 293](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Retention.tsx:293): `[draft, setDraft] = useState({ baseline: service.rebooking_interval_days, value: service.rebooking_interval_days?.toString() ?? "", })`

<a id="src-components-reviewspanel-tsx"></a>

### src/components/ReviewsPanel.tsx

- [ ] State [line 17](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ReviewsPanel.tsx:17): `[page,setPage]=useState(1)`
- [ ] State [line 38](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ReviewsPanel.tsx:38): `[progress]=useState(()=>new Animated.Value(0))`

<a id="src-components-rolecontrols-tsx"></a>

### src/components/RoleControls.tsx

- [ ] State [line 62](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/RoleControls.tsx:62): `[open, setOpen] = useState<string[]>(["Bookings"])`
- [ ] State [line 132](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/RoleControls.tsx:132): `[search,setSearch]=useState("")`
- [ ] State [line 132](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/RoleControls.tsx:132): `[filter,setFilter]=useState("ALL")`
- [ ] State [line 133](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/RoleControls.tsx:133): `[panelWidth,setPanelWidth]=useState(0)`

<a id="src-components-schedules-tsx"></a>

### src/components/Schedules.tsx

- [ ] State [line 56](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Schedules.tsx:56): `[selectedBranch, setBranch] = useState(fixedBranch ?? branches[0]?.branch_id ?? "")`
- [ ] State [line 58](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Schedules.tsx:58): `[dateRequest, setDateRequest] = useState<{ date: string; key: number; }>()`
- [ ] UI [line 92](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Schedules.tsx:92): `<Tabs value={branch} onChange={next=>requestLeave(()=>{setBranch(next);setDateRequest(undefined);})} items={branches.map(b=>({value:b.branch_id,label:b.branch_name}))}/>`
- [ ] State [line 163](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Schedules.tsx:163): `[week, setWeek] = useState< Record<string, { start: string; end: string }[]> >(() => Object.fromEntries( days.map((_, n) => [ String(n), blocks .filter((b) => b.day_of_week === n) .map((b) => ({ start: b.start, end: b.end })), ]), ), )`
- [ ] State [line 175](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Schedules.tsx:175): `[from, setFrom] = useState(blocks[0]?.effective_from?.slice(0, 10) ?? "")`
- [ ] State [line 176](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Schedules.tsx:176): `[to, setTo] = useState(blocks[0]?.effective_to?.slice(0, 10) ?? "")`
- [ ] State [line 177](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Schedules.tsx:177): `[confirmed, setConfirmed] = useState(false)`
- [ ] State [line 193](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Schedules.tsx:193): `[initial, setInitial] = useState(week)`
- [ ] State [line 194](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Schedules.tsx:194): `[expectedBlocks, setExpectedBlocks] = useState(blocks)`
- [ ] State [line 196](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Schedules.tsx:196): `[original, setOriginal] = useState(fingerprint)`
- [ ] State [line 375](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Schedules.tsx:375): `[open, setOpen] = useState<"add" &#124; Exception &#124; null>( dateRequest ? "add" : null, )`
- [ ] State [line 385](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Schedules.tsx:385): `[observedDate, setObservedDate] = useState(dateRequest)`
- [ ] UI [line 406](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Schedules.tsx:406): `<SheetPresence>`
- [ ] UI [line 408](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Schedules.tsx:408): `<FormSheet key={open === "add" ? "add" : open.id} inline={open === "add"} submitLabel={open === "add" ? "Add" : undefined} requireConfirmation={open !== "add"} fieldUpdates={open === "add" && dateRequest ? { key: dateRequest.key, values: { start_date: dateRequest.date, end_date: dateRequest.date } } : undefined} title={open === "add" ? "Add exception" : "Remove exception"} permissions={[permission]} fields={ open === "add" ? [ { key: "type", row: "kind", label: "Type", type: "select", initial: workerId ? "OFF" : "CLOSED", options: [ { value: workerId ? "OFF" : "CLOSED", label: workerId ? "Day  … (read source)`

<a id="src-components-segmentedcontrol-tsx"></a>

### src/components/SegmentedControl.tsx

- [ ] State [line 21](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/SegmentedControl.tsx:21): `[layouts, setLayouts] = useState<Record<string, SegmentLayout>>({})`
- [ ] State [line 22](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/SegmentedControl.tsx:22): `[x] = useState(() => new Animated.Value(0))`

<a id="src-components-serviceaddoneditor-tsx"></a>

### src/components/ServiceAddonEditor.tsx

- [ ] State [line 24](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceAddonEditor.tsx:24): `[initial]=useState<AddonDraft>(()=>({name:addon?.name??"",description:addon?.description??"",duration:String(addon?.duration_minutes??0),price:((addon?.price_cents??0)/100).toFixed(2),tax:addon?.stripe_tax_code??null,reason:""}))`
- [ ] State [line 25](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceAddonEditor.tsx:25): `[draft,setDraft]=useState(initial)`
- [ ] State [line 25](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceAddonEditor.tsx:25): `[confirmed,setConfirmed]=useState(false)`
- [ ] State [line 25](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceAddonEditor.tsx:25): `[tab,setTab]=useState("details")`
- [ ] State [line 25](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceAddonEditor.tsx:25): `[closeRequest,setCloseRequest]=useState<(()=>void)&#124;null>(null)`
- [ ] State [line 26](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceAddonEditor.tsx:26): `[translationDraft,setTranslationDraft]=useState<TranslationDraftState>({dirty:false,busy:false})`
- [ ] UI [line 35](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceAddonEditor.tsx:35): `<Sheet title={t(addon?"Edit add-on":"Create add-on")} busy={busy} onClose={onClose} beforeClose={requestClose}>`
- [ ] UI [line 38](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceAddonEditor.tsx:38): `<Tabs value={activeTab} onChange={next=>{if(busy)return;if(translationDraft.dirty)setCloseRequest(()=>()=>{setTab(next);setCloseRequest(null);});else setTab(next);}} items={[{value:"details",label:t("Details")},{value:"translations",label:t("Translations")}]} />`
- [ ] State [line 67](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceAddonEditor.tsx:67): `[open,setOpen]=useState(false)`
- [ ] State [line 67](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceAddonEditor.tsx:67): `[search,setSearch]=useState("")`
- [ ] State [line 67](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceAddonEditor.tsx:67): `[limit,setLimit]=useState(20)`

<a id="src-components-serviceassignments-tsx"></a>

### src/components/ServiceAssignments.tsx

- [ ] State [line 32](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceAssignments.tsx:32): `[section, setSection] = useState("branch")`
- [ ] State [line 33](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceAssignments.tsx:33): `[expanded, setExpanded] = useState<string &#124; null>(branchId ?? null)`
- [ ] State [line 34](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceAssignments.tsx:34): `[workerExpanded, setWorkerExpanded] = useState<string &#124; null>(null)`
- [ ] State [line 35](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceAssignments.tsx:35): `[workerPickerOpen, setWorkerPickerOpen] = useState(false)`
- [ ] State [line 41](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceAssignments.tsx:41): `[branch, setBranch] = useState<ChoiceItem &#124; null>(null)`
- [ ] State [line 42](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceAssignments.tsx:42): `[confirmed, setConfirmed] = useState(false)`
- [ ] State [line 43](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceAssignments.tsx:43): `[scope, setScope] = useState(branchId ?? "")`
- [ ] State [line 44](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceAssignments.tsx:44): `[worker, setWorker] = useState<ChoiceItem &#124; null>(null)`
- [ ] State [line 45](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceAssignments.tsx:45): `[busy, setBusy] = useState(false)`
- [ ] State [line 46](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceAssignments.tsx:46): `[error, setError] = useState("")`
- [ ] State [line 47](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceAssignments.tsx:47): `[blocked, setBlocked] = useState(false)`
- [ ] UI [line 113](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceAssignments.tsx:113): `<Tabs value={section} onChange={(next) => requestLeave(() => setSection(next))} items={[ { value: "branch", label: t("Branch settings") }, { value: "workers", label: t("Workers") }, ]} />`

<a id="src-components-serviceaudithistory-tsx"></a>

### src/components/ServiceAuditHistory.tsx

- [ ] State [line 26](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceAuditHistory.tsx:26): `[page, setPage] = useState(1)`

<a id="src-components-servicebranches-tsx"></a>

### src/components/ServiceBranches.tsx

- [ ] State [line 31](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceBranches.tsx:31): `[target, setTarget] = useState<BranchLifecycleTarget &#124; null>(null)`
- [ ] UI [line 83](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceBranches.tsx:83): `<SheetPresence>`
- [ ] UI [line 98](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceBranches.tsx:98): `<FormSheet key={'${target.branch.id}:${target.action}'} title={titles[target.action]} submitLabel={titlesByAction[target.action]} requireConfirmation={false} cancelLabel={target.action === "deactivate" ? "Keep active" : "Cancel"} submitVariant={target.action === "remove" &#124;&#124; target.action === "deactivate" ? "danger" : "primary"} description={'${service.name} · ${target.branch.name}'} summary={target.action === "deactivate" ? <View style={{ flexDirection: "row", gap: 12, borderWidth: 1, borderColor: colors.warning, backgroundColor: colors["warning-subtle"], padding: 12, borderRadius: 8 … (read source)`

<a id="src-components-servicecreate-tsx"></a>

### src/components/ServiceCreate.tsx

- [ ] State [line 51](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceCreate.tsx:51): `[tab, setTab] = useState("details")`
- [ ] State [line 52](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceCreate.tsx:52): `[initial, setInitial] = useState(() => service ? serviceDraft(service) : { ...emptyService, bookingType: initialProgram ? ("CLASS" as const) : ("APPOINTMENT" as const), }, )`
- [ ] State [line 62](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceCreate.tsx:62): `[form, setForm] = useState(initial)`
- [ ] State [line 63](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceCreate.tsx:63): `[tax, setTax] = useState<ChoiceItem &#124; null>( service?.stripe_tax_code ? { id: service.stripe_tax_code, label: service.stripe_tax_code } : null, )`
- [ ] State [line 68](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceCreate.tsx:68): `[busy, setBusy] = useState(false)`
- [ ] State [line 69](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceCreate.tsx:69): `[error, setError] = useState("")`
- [ ] State [line 70](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceCreate.tsx:70): `[uncertain, setUncertain] = useState(false)`
- [ ] State [line 71](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceCreate.tsx:71): `[created, setCreated] = useState<string &#124; null>(null)`
- [ ] State [line 92](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceCreate.tsx:92): `[needsReload, setNeedsReload] = useState(false)`
- [ ] State [line 99](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceCreate.tsx:99): `[observedService, setObservedService] = useState(service)`
- [ ] UI [line 397](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceCreate.tsx:397): `<Tabs value={tab} onChange={setTab} items={[ { value: "details", label: t("Details") }, { value: "pricing", label: t("Pricing") }, ...(program ? [{ value: "billing", label: t("Class billing") }] : []), { value: "rules", label: t("Booking rules") }, ]} />`

<a id="src-components-serviceprice-tsx"></a>

### src/components/ServicePrice.tsx

- [ ] State [line 32](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServicePrice.tsx:32): `[open, setOpen] = useState(false)`
- [ ] State [line 33](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServicePrice.tsx:33): `[price, setPrice] = useState("")`
- [ ] State [line 34](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServicePrice.tsx:34): `[reason, setReason] = useState("")`
- [ ] State [line 35](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServicePrice.tsx:35): `[busy, setBusy] = useState(false)`
- [ ] State [line 36](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServicePrice.tsx:36): `[uncertain, setUncertain] = useState(false)`
- [ ] State [line 37](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServicePrice.tsx:37): `[error, setError] = useState("")`
- [ ] State [line 38](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServicePrice.tsx:38): `[saved, setSaved] = useState(false)`
- [ ] UI [line 130](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServicePrice.tsx:130): `<SheetPresence>`
- [ ] UI [line 131](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServicePrice.tsx:131): `<Sheet title={t("Change price")} busy={busy} onClose={() => setOpen(false)} beforeClose={ dirty ? (dismiss) => requestLeave(() => dismiss(), [draftId]) : undefined } >`

<a id="src-components-servicetools-tsx"></a>

### src/components/ServiceTools.tsx

- [ ] State [line 59](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceTools.tsx:59): `[tab, setTab] = useState("catalog")`
- [ ] State [line 60](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceTools.tsx:60): `[scope, setScope] = useState("")`
- [ ] State [line 61](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceTools.tsx:61): `[scopeKind, setScopeKind] = useState("branch")`
- [ ] State [line 64](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceTools.tsx:64): `[mode, setMode] = useState< &#124; { kind: "edit" &#124; "remove" &#124; "override" &#124; "reset" &#124; "translations"; addon: ServiceAddon; availability?: "inherit" &#124; "false" } &#124; { kind: "create" &#124; "copy" } &#124; null >(null)`
- [ ] UI [line 96](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceTools.tsx:96): `<Tabs value={tab} onChange={setTab} items={[ { value: "catalog", label: t("Add-ons"), icon: <Puzzle size={16} color={colors["text-muted"]} /> }, { value: "availability", label: t("Availability"), icon: <SlidersHorizontal size={16} color={colors["text-muted"]} /> }, ]} />`
- [ ] UI [line 125](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceTools.tsx:125): `<Tabs value={scopeKind} onChange={v => { setScopeKind(v); setScope(""); }} items={[{ value: "branch", label: t("Branch") }, { value: "worker", label: t("Worker") }]} />`
- [ ] UI [line 144](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceTools.tsx:144): `<SheetPresence>`
- [ ] UI [line 147](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceTools.tsx:147): `<TranslationSheet orgId={org.id} entityId={mode.addon.id} onClose={() => setMode(null)} />`
- [ ] UI [line 160](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceTools.tsx:160): `<FormSheet title="Retire add-on?" description={'${t("{{name}} will no longer be available for new bookings.", { name: mode.addon.name })} ${t("Existing bookings keep the add-on name, duration, and price captured when they were created. This action cannot be undone from this page.")}'} fields={[{ ...reason, label: "Reason for retirement", minLength: 3, multiline: true, placeholder: "Why is this add-on no longer offered?" }]} submitLabel="Retire add-on" submitVariant="danger" confirmationLabel="I understand this removes the add-on from new bookings while preserving existing booking records." per … (read source)`
- [ ] State [line 184](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceTools.tsx:184): `[source, setSource] = useState<EntityChoice &#124; null>(null)`
- [ ] State [line 185](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceTools.tsx:185): `[selected, setSelected] = useState<string[]>([])`
- [ ] State [line 186](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceTools.tsx:186): `[why, setWhy] = useState("")`
- [ ] State [line 187](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceTools.tsx:187): `[confirm, setConfirm] = useState(false)`
- [ ] State [line 188](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceTools.tsx:188): `[closeRequest, setCloseRequest] = useState<(() => void) &#124; null>(null)`
- [ ] UI [line 209](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceTools.tsx:209): `<Sheet title={t("Copy add-ons")} onClose={onClose} beforeClose={requestClose} busy={action.busy} >`
- [ ] State [line 333](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceTools.tsx:333): `[scope, setScope] = useState(initialScope)`
- [ ] UI [line 349](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceTools.tsx:349): `<SheetPresence>`
- [ ] UI [line 350](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceTools.tsx:350): `<Sheet title={t("Branch and worker overrides")} onClose={onClose}>`
- [ ] UI [line 368](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceTools.tsx:368): `<SheetPresence>`
- [ ] UI [line 369](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceTools.tsx:369): `<FormSheet key={scope} title={reset ? "Restore inherited defaults" : t("Edit {{name}}", { name: a.name })} description="Override only the values that should differ from the inherited defaults." resetAction={reset ? undefined : { label: "Restore inherited defaults", disabled: !terms.customized, values: { available: "inherit", duration: "", price: "" } }} cancelLabel="Cancel" submitLabel={reset ? "Restore inherited defaults" : "Save setting"} confirmationLabel="I confirm this setting applies to new bookings for the selected scope." summary={<View style={{ backgroundColor: colors["surface-muted"] … (read source)`
- [ ] State [line 473](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceTools.tsx:473): `[mode, setMode] = useState<"edit" &#124; "remove" &#124; null>(null)`
- [ ] UI [line 557](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceTools.tsx:557): `<SheetPresence>`
- [ ] UI [line 558](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceTools.tsx:558): `<FormSheet inline={inline && mode === "edit"} title={mode === "edit" ? "Edit assignment" : worker ? "Remove worker from service?" : "Remove assignment"} description={mode === "remove" && worker ? worker.branch_id ? "This branch assignment and its worker-specific service settings will be removed. Audit history is kept." : "This all-branches assignment and its worker-specific service settings will be removed. Audit history is kept." : "Existing bookings are not cancelled or refunded. Blank overrides inherit their parent values."} summary={mode === "remove" && worker ? <Label>{worker.worker.user. … (read source)`
- [ ] State [line 632](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceTools.tsx:632): `[open, setOpen] = useState(false)`
- [ ] UI [line 688](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceTools.tsx:688): `<SheetPresence>`
- [ ] State [line 704](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceTools.tsx:704): `[branch, setBranch] = useState(action.org.branch_scope?.[0] ?? "")`
- [ ] State [line 705](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceTools.tsx:705): `[worker, setWorker] = useState("")`
- [ ] State [line 706](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceTools.tsx:706): `[price, setPrice] = useState("")`
- [ ] State [line 707](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceTools.tsx:707): `[why, setWhy] = useState("")`
- [ ] State [line 708](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceTools.tsx:708): `[scheduled, setScheduled] = useState(false)`
- [ ] State [line 709](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceTools.tsx:709): `[date, setDate] = useState("")`
- [ ] State [line 710](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceTools.tsx:710): `[time, setTime] = useState("09:00")`
- [ ] State [line 711](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceTools.tsx:711): `[confirm, setConfirm] = useState(false)`
- [ ] UI [line 727](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceTools.tsx:727): `<Sheet title={t("Set price override")} busy={action.busy} onClose={onClose}>`

<a id="src-components-serviceworkspace-tsx"></a>

### src/components/ServiceWorkspace.tsx

- [ ] State [line 87](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceWorkspace.tsx:87): `[selected, setSelected] = useState("overview")`
- [ ] State [line 88](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceWorkspace.tsx:88): `[lifecycle, setLifecycle] = useState(false)`
- [ ] UI [line 264](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceWorkspace.tsx:264): `<Tabs value={tab} onChange={(next) => requestLeave(() => setSelected(next))} items={items} />`
- [ ] UI [line 310](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ServiceWorkspace.tsx:310): `<SheetPresence>`

<a id="src-components-settingsforms-tsx"></a>

### src/components/SettingsForms.tsx

- [ ] State [line 89](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/SettingsForms.tsx:89): `[imageBusy, setImageBusy] = useState(false)`
- [ ] State [line 92](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/SettingsForms.tsx:92): `[form, setForm] = useState({ company_name: org.company_name, slug: org.slug, business_field: org.business_field ?? "", language: org.language, })`
- [ ] State [line 261](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/SettingsForms.tsx:261): `[form, setForm] = useState<Record<string, string>>(original)`
- [ ] State [line 324](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/SettingsForms.tsx:324): `[tiers, setTiers] = useState( (org.cancellation_tiers ?? []).map((r, i) => ({ id: i, label: r.label, hours: String(r.hours_before), refund: String(r.refund_pct), })), )`
- [ ] State [line 332](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/SettingsForms.tsx:332): `[fee, setFee] = useState(org.no_show_fee ?? "")`
- [ ] State [line 448](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/SettingsForms.tsx:448): `[enabled, setEnabled] = useState(org.public_booking_enabled)`
- [ ] State [line 449](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/SettingsForms.tsx:449): `[online, setOnline] = useState(org.customer_online_payments_enabled)`
- [ ] State [line 450](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/SettingsForms.tsx:450): `[policy, setPolicy] = useState(org.customer_payment_policy)`
- [ ] State [line 451](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/SettingsForms.tsx:451): `[amount, setAmount] = useState( String((org.customer_payment_policy.deposit?.value ?? 2500) / 100), )`
- [ ] State [line 454](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/SettingsForms.tsx:454): `[hold, setHold] = useState(String(policy.hold_minutes))`

<a id="src-components-sheet-tsx"></a>

### src/components/Sheet.tsx

- [ ] State [line 39](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Sheet.tsx:39): `[visible, setVisible] = useState(true)`
- [ ] State [line 40](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Sheet.tsx:40): `[waiting, setWaiting] = useState(false)`
- [ ] UI [line 114](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Sheet.tsx:114): `<Modal supportedOrientations={["portrait", "portrait-upside-down", "landscape-left", "landscape-right"]} transparent visible={visible} onDismiss={finishDismiss} animationType="none" onShow={overlay.enter} onRequestClose={close} >`

<a id="src-components-sheetpresence-tsx"></a>

### src/components/SheetPresence.tsx

- [ ] State [line 30](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/SheetPresence.tsx:30): `[shown, setShown] = useState({ children: present ? children : null, present, epoch: 0, opening: 0, })`
- [ ] UI [line 61](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/SheetPresence.tsx:61): `<SheetPresenceContext.Provider key={shown.opening} value={context}>`

<a id="src-components-skeletonbar-tsx"></a>

### src/components/SkeletonBar.tsx

- [ ] State [line 18](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/SkeletonBar.tsx:18): `[measured, setMeasured] = useState(0)`

<a id="src-components-stripereconciliation-tsx"></a>

### src/components/StripeReconciliation.tsx

- [ ] State [line 26](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/StripeReconciliation.tsx:26): `[action, setAction] = useState<{ type: "scan" &#124; "acknowledge" &#124; "refund"; eventId?: string; } &#124; null>(null)`
- [ ] UI [line 140](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/StripeReconciliation.tsx:140): `<SheetPresence>`
- [ ] UI [line 141](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/StripeReconciliation.tsx:141): `<Sheet title={t("Reconcile refund")} onClose={() => setAction(null)}>`
- [ ] UI [line 155](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/StripeReconciliation.tsx:155): `<FormSheet title={ action.type === "scan" ? "Run reconciliation" : action.type === "acknowledge" ? "Mark unrelated" : "Reconcile refund" } description={ action.type === "refund" ? '${t("Record a refund already issued in Stripe. This does not send another refund.")} ${new Intl.NumberFormat(undefined, { style: "currency", currency: preview.data!.currency }).format(preview.data!.amount_cents / 100)}' : undefined } permissions={["MANAGE_BILLING"]} wide fields={ action.type === "scan" ? [] : [ ...(action.type === "refund" ? [ { key: "tip", label: "Refunded tip", type: "number" as const, initial: "0 … (read source)`

<a id="src-components-tabpanel-tsx"></a>

### src/components/TabPanel.tsx

- [ ] State [line 17](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/TabPanel.tsx:17): `[shown, setShown] = useState({ value, children })`
- [ ] State [line 19](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/TabPanel.tsx:19): `[progress] = useState(() => new Animated.Value(1))`

<a id="src-components-team-memberpermissions-tsx"></a>

### src/components/team/MemberPermissions.tsx

- [ ] State [line 105](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/team/MemberPermissions.tsx:105): `[values, setValues] = useState< Partial<Record<OrgPermission, PermissionEffect>> >( controlled && controlled.roleId !== data.member.role.id ? {} : Object.fromEntries( data.overrides.map((o) => [o.permission, o.effect]), ), )`
- [ ] State [line 114](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/team/MemberPermissions.tsx:114): `[search, setSearch] = useState("")`
- [ ] State [line 115](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/team/MemberPermissions.tsx:115): `[review, setReview] = useState(false)`
- [ ] State [line 116](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/team/MemberPermissions.tsx:116): `[reason, setReason] = useState("")`
- [ ] UI [line 265](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/team/MemberPermissions.tsx:265): `<SheetPresence>`
- [ ] UI [line 266](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/team/MemberPermissions.tsx:266): `<Sheet title={t("Individual permission exceptions")} busy={save.isPending} onClose={() => setReview(false)} >`

<a id="src-components-team-workerinvitationbanner-tsx"></a>

### src/components/team/WorkerInvitationBanner.tsx

- [ ] State [line 18](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/team/WorkerInvitationBanner.tsx:18): `[confirm,setConfirm]=useState(false)`
- [ ] State [line 18](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/team/WorkerInvitationBanner.tsx:18): `[sent,setSent]=useState(false)`
- [ ] UI [line 32](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/team/WorkerInvitationBanner.tsx:32): `<SheetPresence>`
- [ ] UI [line 32](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/team/WorkerInvitationBanner.tsx:32): `<Sheet title={t("Send invitation")} busy={action.busy} onClose={()=>setConfirm(false)}>`

<a id="src-components-team-workerpermissions-tsx"></a>

### src/components/team/WorkerPermissions.tsx

- [ ] State [line 37](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/team/WorkerPermissions.tsx:37): `[values,setValues]=useState(worker.permissions)`
- [ ] State [line 37](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/team/WorkerPermissions.tsx:37): `[baseline,setBaseline]=useState(worker.permissions)`
- [ ] State [line 37](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/team/WorkerPermissions.tsx:37): `[review,setReview]=useState(false)`
- [ ] State [line 37](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/team/WorkerPermissions.tsx:37): `[saved,setSaved]=useState(false)`
- [ ] UI [line 66](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/team/WorkerPermissions.tsx:66): `<SheetPresence>`
- [ ] UI [line 66](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/team/WorkerPermissions.tsx:66): `<Sheet title={t("Worker access")} busy={action.busy} onClose={()=>setReview(false)}>`

<a id="src-components-terminal-terminalpanel-native-tsx"></a>

### src/components/terminal/TerminalPanel.native.tsx

- [ ] State [line 8](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/terminal/TerminalPanel.native.tsx:8): `[open,setOpen]=useState(false)`

<a id="src-components-terminal-terminalready-tsx"></a>

### src/components/terminal/TerminalReady.tsx

- [ ] State [line 31](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/terminal/TerminalReady.tsx:31): `[quote,setQuote]=useState<Quote&#124;null>(null)`
- [ ] State [line 31](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/terminal/TerminalReady.tsx:31): `[busy,setBusy]=useState(false)`
- [ ] State [line 31](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/terminal/TerminalReady.tsx:31): `[message,setMessage]=useState("")`
- [ ] State [line 31](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/terminal/TerminalReady.tsx:31): `[paid,setPaid]=useState(false)`
- [ ] State [line 31](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/terminal/TerminalReady.tsx:31): `[testMode,setTestMode]=useState(false)`
- [ ] State [line 32](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/terminal/TerminalReady.tsx:32): `[attempt,setAttempt]=useState(false)`
- [ ] State [line 33](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/terminal/TerminalReady.tsx:33): `[collecting,setCollecting]=useState(false)`
- [ ] State [line 34](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/terminal/TerminalReady.tsx:34): `[tipDraft,setTipDraft]=useState("0.00")`
- [ ] State [line 35](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/terminal/TerminalReady.tsx:35): `[customTip,setCustomTip]=useState(false)`
- [ ] UI [line 102](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/terminal/TerminalReady.tsx:102): `<Sheet title={t("Tap to Pay")} busy={busy} onClose={props.onClose}>`

<a id="src-components-timefield-tsx"></a>

### src/components/TimeField.tsx

- [ ] State [line 25](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/TimeField.tsx:25): `[open, setOpen] = useState(false)`
- [ ] UI [line 67](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/TimeField.tsx:67): `<SheetPresence disabled={Platform.OS !== "ios"}>`
- [ ] UI [line 69](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/TimeField.tsx:69): `<Sheet title={label} onClose={() => setOpen(false)}>`

<a id="src-components-toasthost-tsx"></a>

### src/components/ToastHost.tsx

- [ ] State [line 28](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ToastHost.tsx:28): `[screenReader, setScreenReader] = useState(true)`
- [ ] State [line 29](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ToastHost.tsx:29): `[progress] = useState(() => new Animated.Value(1))`
- [ ] State [line 30](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ToastHost.tsx:30): `[displayed, setDisplayed] = useState(notice)`

<a id="src-components-togglefield-tsx"></a>

### src/components/ToggleField.tsx

- [ ] State [line 24](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ToggleField.tsx:24): `[position] = useState(() => new Animated.Value(value ? 24 : 2))`

<a id="src-components-trusteddevices-tsx"></a>

### src/components/TrustedDevices.tsx

- [ ] State [line 13](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/TrustedDevices.tsx:13): `[pending,setPending]=useState<string&#124;null>(null)`
- [ ] State [line 13](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/TrustedDevices.tsx:13): `[busy,setBusy]=useState(false)`
- [ ] State [line 13](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/TrustedDevices.tsx:13): `[error,setError]=useState("")`

<a id="src-components-ui-tsx"></a>

### src/components/ui.tsx

- [ ] State [line 172](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ui.tsx:172): `[footer, setFooter] = useState<ReactNode>(null)`
- [ ] State [line 180](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/ui.tsx:180): `[dragging, setDragging] = useState(false)`

<a id="src-components-unsavedchangesdialog-tsx"></a>

### src/components/UnsavedChangesDialog.tsx

- [ ] State [line 23](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/UnsavedChangesDialog.tsx:23): `[revision, setRevision] = useState(0)`
- [ ] UI [line 58](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/UnsavedChangesDialog.tsx:58): `<Sheet title={t( busy ? "Please wait" : dirty ? "Discard changes?" : "Ready to leave", )} onClose={() => {}} beforeClose={(dismiss) => dismiss(cancelLeave)} >`

<a id="src-components-useravatar-tsx"></a>

### src/components/UserAvatar.tsx

- [ ] State [line 17](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/UserAvatar.tsx:17): `[failedUrl, setFailedUrl] = useState<string &#124; null>(null)`

<a id="src-components-waitlist-tsx"></a>

### src/components/Waitlist.tsx

- [ ] State [line 62](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Waitlist.tsx:62): `[branch, setBranch] = useState<WorkflowChoice &#124; null>(null)`
- [ ] State [line 63](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Waitlist.tsx:63): `[worker, setWorker] = useState<WorkflowChoice &#124; null>(null)`
- [ ] State [line 64](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Waitlist.tsx:64): `[service, setService] = useState<WorkflowChoice &#124; null>(null)`
- [ ] State [line 65](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Waitlist.tsx:65): `[customer, setCustomer] = useState<WorkflowChoice &#124; null>(null)`
- [ ] State [line 66](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Waitlist.tsx:66): `[session, setSession] = useState<ChoiceItem &#124; null>(null)`
- [ ] State [line 67](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Waitlist.tsx:67): `[from, setFrom] = useState(today())`
- [ ] State [line 68](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Waitlist.tsx:68): `[through, setThrough] = useState(today())`
- [ ] State [line 69](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Waitlist.tsx:69): `[status, setStatus] = useState("WAITING")`
- [ ] State [line 70](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Waitlist.tsx:70): `[page, setPage] = useState(1)`
- [ ] State [line 71](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Waitlist.tsx:71): `[autoOffer, setAutoOffer] = useState(false)`
- [ ] State [line 430](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Waitlist.tsx:430): `[open, setOpen] = useState(false)`
- [ ] State [line 431](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/Waitlist.tsx:431): `[selected, setSelected] = useState<ChoiceItem &#124; null>(null)`

<a id="src-components-workeractions-tsx"></a>

### src/components/WorkerActions.tsx

- [ ] State [line 23](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/WorkerActions.tsx:23): `[action, setAction] = useState<"no-show" &#124; "arrival" &#124; null>(null)`
- [ ] State [line 24](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/WorkerActions.tsx:24): `[reason, setReason] = useState("")`
- [ ] State [line 25](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/WorkerActions.tsx:25): `[waive, setWaive] = useState(false)`
- [ ] State [line 51](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/WorkerActions.tsx:51): `[applyFee, setApplyFee] = useState(false)`
- [ ] State [line 52](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/WorkerActions.tsx:52): `[now, setNow] = useState(() => Date.now())`

<a id="src-components-workerappointments-tsx"></a>

### src/components/WorkerAppointments.tsx

- [ ] State [line 34](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/WorkerAppointments.tsx:34): `[today, setToday] = useState(() => workerDate(timezone))`
- [ ] State [line 41](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/WorkerAppointments.tsx:41): `[date, setDate] = useState(validLinkedDate ?? today)`
- [ ] State [line 42](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/WorkerAppointments.tsx:42): `[previousLinkedDate, setPreviousLinkedDate] = useState(validLinkedDate)`
- [ ] State [line 48](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/WorkerAppointments.tsx:48): `[search, setSearch] = useState("")`

<a id="src-components-workerweek-tsx"></a>

### src/components/WorkerWeek.tsx

- [ ] State [line 40](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/WorkerWeek.tsx:40): `[scrollY] = useState(() => new Animated.Value(0))`
- [ ] State [line 50](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/WorkerWeek.tsx:50): `[focusRequest, setFocusRequest] = useState(0)`
- [ ] State [line 56](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/WorkerWeek.tsx:56): `[selected, setSelected] = useState<string &#124; null>(null)`
- [ ] UI [line 333](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/WorkerWeek.tsx:333): `<SheetPresence>`
- [ ] UI [line 334](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/WorkerWeek.tsx:334): `<Sheet title={t("Appointment details")} onClose={() => setSelected(null)} >`

<a id="src-components-workflowcontrols-tsx"></a>

### src/components/WorkflowControls.tsx

- [ ] State [line 77](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/WorkflowControls.tsx:77): `[open, setOpen] = useState(false)`
- [ ] UI [line 111](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/WorkflowControls.tsx:111): `<SheetPresence>`
- [ ] UI [line 113](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/WorkflowControls.tsx:113): `<Sheet title={label} onClose={() => setOpen(false)}>`

<a id="src-components-workspaceheader-tsx"></a>

### src/components/WorkspaceHeader.tsx

- [ ] State [line 82](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/WorkspaceHeader.tsx:82): `[headerHeight, setHeaderHeight] = useState(60)`
- [ ] State [line 83](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/WorkspaceHeader.tsx:83): `[languageRight, setLanguageRight] = useState(12)`
- [ ] State [line 107](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/WorkspaceHeader.tsx:107): `[panel, setPanel] = useState< "menu" &#124; "language" &#124; "account" &#124; "notifications" &#124; null >(null)`
- [ ] State [line 115](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/WorkspaceHeader.tsx:115): `[search, setSearch] = useState("")`
- [ ] State [line 116](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/WorkspaceHeader.tsx:116): `[busy, setBusy] = useState(false)`
- [ ] State [line 117](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/WorkspaceHeader.tsx:117): `[error, setError] = useState("")`
- [ ] UI [line 254](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/WorkspaceHeader.tsx:254): `<Menu size={22} color={colors["text-muted"]} />`
- [ ] UI [line 417](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/WorkspaceHeader.tsx:417): `<Modal supportedOrientations={["portrait", "portrait-upside-down", "landscape-left", "landscape-right"]} visible={panel !== null} transparent animationType="none" onShow={overlay.enter} onRequestClose={close} >`
- [ ] UI [line 534](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/WorkspaceHeader.tsx:534): `<WorkspaceSelector onSettings={() => go("/organization-settings")} onCreate={() => go("/create-organization")} onChoose={(candidate) => dismiss(() => requestLeave(() => { if ("worker_id" in candidate) access.selectWorker(candidate); else access.select(candidate); router.replace("/home"); }), ) } onMode={(mode) => dismiss(() => requestLeave(() => { if (mode === "management") access.select( access.organizations.find( (o) => o.id === selected.id, ) ?? access.organization ?? access.organizations[0], ); else access.selectWorker( access.workerOrganizations.find( (o) => o.id === selected.id, ) ?? acc … (read source)`

<a id="src-components-workspacemodeswitch-tsx"></a>

### src/components/WorkspaceModeSwitch.tsx

- [ ] State [line 17](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/WorkspaceModeSwitch.tsx:17): `[width, setWidth] = useState(0)`
- [ ] State [line 18](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/WorkspaceModeSwitch.tsx:18): `[progress] = useState(() => new Animated.Value(value === "worker" ? 1 : 0))`

<a id="src-components-workspaceselector-tsx"></a>

### src/components/WorkspaceSelector.tsx

- [ ] State [line 57](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/components/WorkspaceSelector.tsx:57): `[open, setOpen] = useState(false)`

<a id="src-design-motion-tsx"></a>

### src/design/motion.tsx

- [ ] State [line 76](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/design/motion.tsx:76): `[progress] = useState(() => new Animated.Value(1))`
- [ ] State [line 115](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/design/motion.tsx:115): `[progress] = useState(() => new Animated.Value(0))`
- [ ] State [line 116](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/design/motion.tsx:116): `[backdropProgress] = useState(() => new Animated.Value(0))`
- [ ] State [line 118](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/design/motion.tsx:118): `[isClosing, setClosing] = useState(false)`
- [ ] State [line 237](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/design/motion.tsx:237): `[progress] = useState(() => new Animated.Value(0))`
- [ ] State [line 274](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/design/motion.tsx:274): `[progress] = useState(() => new Animated.Value(0))`
- [ ] State [line 312](/Users/vensandrot/Documents/repositories/DationUS_OrgApp/src/design/motion.tsx:312): `[progress] = useState(() => new Animated.Value(1))`
