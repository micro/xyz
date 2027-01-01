# Scout

Find a team worth approaching. Open Roles and enter one or more titles and locations. Check a listing with its employer before applying. Save opportunities privately. Signals searches recent news on request and does not establish that an employer is hiring.

## What runs

- Mu's Web.Jobs starts a shared public index on first use. The service checks employer boards every six hours after success and retries after ten minutes if it has no usable index. It does not use a model.
- Scout reads that index on open, search and pagination. The board count and check time describe the index. They do not measure the last visit or the age of an individual vacancy.
- Viewer storage keeps filters, dismissals, saves and the first page of the last successful search. On failure, show a labelled snapshot only for identical filters and only within 24 hours of the board check.
- The researcher and scan instructions are for optional editorial review. No model schedule, automatic outreach or automatic publication is enabled.

## Verify

Run `python scout/test_scout.py` with Playwright and Chromium. Before release verify Web.Jobs and News.List access in the target workspace. Check saved roles across an upgrade and confirm the board timestamp against the service response.
