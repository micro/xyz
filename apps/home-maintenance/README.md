# Home Maintenance

## Commission

- User: a renter or homeowner with periodic jobs that are easy to forget.
- Job: record a task once, see what is due, complete it, and calculate the next date.
- Why an app: schedules and completion history are durable structured state, not a conversation response.
- Demand: dated public reports are recorded in XYZ issue #27. Competing apps exist; this deliberately stays private, small, printable and model-free.

## Mu capabilities

The solo app needs no domain service. It uses the shared XYZ storage bridge: `mu.store` when the acknowledged runtime exposes it, with browser storage as the standalone fallback. It does not assume the proposed shared-session methods in XYZ #54 or Mu #2504–#2508. Collaboration, notifications and professional maintenance advice are out of scope.

## Outcome check

Baseline: entering and saving 10 tasks one at a time takes at least 20 actions. Target: select a starter set and add 10 tasks in 2 actions. Browser acceptance tests verify this interaction count, catalogue discovery, recurrence, reload persistence and responsive layouts. This is a setup-friction target, not a claim about time or maintenance outcomes.

## Build and test

Run `python3 apps/home-maintenance/build.py`, then `node apps/home-maintenance/test.cjs` with `CHROMIUM_PATH` pointing at Chromium. The repository build creates the versioned package and checksum.
