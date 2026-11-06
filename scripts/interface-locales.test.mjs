import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
test('operational interface labels are translated in Spanish and Russian', () => {
 const keys = ["Keep editing", "You have unsaved changes. Leave without saving?", "Must be before To", "Filter historical appointments, inspect their audit trail, or export the current result.", "{{count}} active", "Booking display", "More booking actions", "Open booking details", "All bookings", "Cancellation fee", "No-show fee", "Fee waived", "Fee ", "Open customer", "Filters", "Clear", "Retired", "Change", "Selected add-ons", "No extras selected.", "Add worker", "Remove customer", "customer", "No address set", "Search by name, city, state or ZIP…", "Search name, phone, or email…", "Delete service", "Add-on", "Keep booking unchanged", "Management", "Workspace", "JPG, PNG, WebP, GIF. Max 5 MB.", "Remove", "We couldn't load this page", "Day closures", "Session", "No transactions found.", "No classes found.", "Review payments, refunds, and settlement status.", "Try a different search.", "Search by name, phone, or email…", "Pick a date", "no-show", "RETURNED", "RETAINED"];
 for (const locale of ['es', 'ru']) {
  const catalog = JSON.parse(readFileSync(`src/locales/${locale}.json`, 'utf8'));
  for (const key of keys) {
   assert.ok(catalog[key], `${locale}: missing ${key}`);
   assert.notEqual(catalog[key], key, `${locale}: English fallback ${key}`);
  }
 }
});

test('booking details translate timing, history and financial summary labels', () => {
 const keys = ["Starts", "Pay on completion", "Payment requested", "Payment refunded", "Reassigned", "Rebooked", "Status changed", "Payment request cancelled", "Payment request paid", "New", "No status", "Created {{date}}", "By {{actor}}", "Timeline", "Event details", "{{minutes}} min", "Estimated tax", "Estimated service total", "Estimated remaining owed", "Charged"];
 for (const locale of ['es', 'ru']) {
  const catalog = JSON.parse(readFileSync(`src/locales/${locale}.json`, 'utf8'));
  for (const key of keys) {
   assert.ok(catalog[key], `${locale}: missing ${key}`);
   if (key === "{{minutes}} min") {
    assert.equal(catalog[key], locale === "es" ? "{{minutes}} min" : "{{minutes}} мин");
   } else {
    assert.notEqual(catalog[key], key, `${locale}: untranslated ${key}`);
   }
  }
 }
});
