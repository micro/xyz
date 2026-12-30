# Survey Dashboard

## Build prompt

Build a private app named Survey Dashboard. Turn a Google Forms or other CSV export into a private summary. Paste CSV with header, supporting quoted commas and escaped quotes. Pick a question column, show response and blank counts and horizontal bars for each distinct answer with counts and percentages of nonblank replies. Exclude timestamp and email columns from default selection. Offer selectable plain text aggregate report without raw rows. Include Load example and Clear. Run entirely in the browser. No network, account access, storage, external dependencies or service grants. Render user content safely as text. Compact mobile-first white and grey UI with labelled accessible controls, clear errors and no horizontal page overflow.

## Acceptance checks

Paste a question with Yes, No, Yes and a blank answer. Expect three responses, one blank, and Yes at about 67%. Switch questions and verify the report contains no individual email addresses. Verify the app works on a narrow screen and makes no network requests.
