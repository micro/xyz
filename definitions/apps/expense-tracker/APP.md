# Expense Tracker

Track personal spending for one person in GBP. Open on the current month with the total, category totals and recent expenses, newest first. Let me switch months.

## Intent
Track spending; review a bank statement; log an expense

## Inputs
Manual expenses and optional statement totals

## Outputs
Monthly spending, category totals and a separate statement summary

## Optional Banking summary

Provide a “Check statement” button. Only on click, call await mu.service("banking","Summary",{}). Micro asks for permission. Display start and end dates, count, spent (money out) and received (money in) in GBP for the latest imported statement. Keep this separate from manually entered totals to avoid double counting. Never store these values, send them to a model or request transactions. Clear the previous summary before refreshing. If unavailable or declined, keep manual entry working and explain how to import a CSV in Banking.

## Record an expense

Ask for a date (default today), amount, category and optional note. Offer Food, Travel, Home and Other. Reject zero, negative or malformed amounts and more than two decimal places. Calculate in whole pennies. Use local calendar dates. Allow editing and confirm before deleting an entry.

## Storage and layout

Start empty. Save entries in this app's localStorage after each change. Keep manual data in the app. No external requests or sample records. Only use the optional Micro service above. Treat notes as plain text. Make the form usable on a phone and label all fields.

## Acceptance checks

- Manual entry works without access. With permission, check the latest imported totals separately. Recheck after a new import and verify that the manual total is unchanged.

- Add £3.20 for Food and £4.55 for Travel today. The total is £7.75 and both categories are visible.
- Reload and verify both entries remain. Change Travel to £5.55. The total becomes £8.75.
- Move Food to the previous month. This month shows £5.55 and the previous month shows £3.20.
- Cancel a deletion and verify nothing changed. Confirm deletion of Travel and verify this month is empty.
