# Expense Tracker

Track personal spending for one person in GBP. Open on the current month with the total, category totals and recent expenses, newest first. Let me switch months.

## Record an expense

Ask for a date (default today), amount, category and optional note. Offer Food, Travel, Home and Other. Reject zero, negative or malformed amounts and more than two decimal places. Calculate in whole pennies. Use local calendar dates. Allow editing and confirm before deleting an entry.

## Storage and layout

Start empty. Save entries in this app's localStorage after each change. Keep all data in the app. No external requests, account connections or sample records. Treat notes as plain text. Make the form usable on a phone and label all fields.

## Acceptance checks

- Add £3.20 for Food and £4.55 for Travel today. The total is £7.75 and both categories are visible.
- Reload and verify both entries remain. Change Travel to £5.55. The total becomes £8.75.
- Move Food to the previous month. This month shows £5.55 and the previous month shows £3.20.
- Cancel a deletion and verify nothing changed. Confirm deletion of Travel and verify this month is empty.
