# From an XYZ directory to a running product

Reel, Brief and Wave are the first three examples. Studio should treat a top-level directory as the unit of work. Its name is the default slug. Read README.md for purpose, apps/*/APP.md for interfaces, agents/*/AGENT.md for decisions and workflows/*/WORKFLOW.md for triggers and effects.

| Step | Reel | Brief | Studio responsibility |
| --- | --- | --- | --- |
| Commission | Three videos worth watching together | Three reports that answer a question | Show the audience, promise and acceptance checks |
| Connect | Video.List, Search and media playback | News.List and Markets.List | Validate methods, scopes and cost before granting access |
| Select | Weekly curator | Daily editor | Run with public data and validate the result |
| Personalise | Saved categories and hidden IDs | Explicit topic and reading list | Keep deterministic rules local and state viewer-scoped |
| Build | Player with an embedded edition | Template assembled with edition.json | Accept supplied code or generate a missing app with an approved budget |
| Check | Play, save, hide, restore | Read, filter, save, remove | Test the SDK, phone layout, reload and denied permissions |
| Release | Public review requested | Private pilot | Preview privately, then require an explicit publication decision |

## First implementation

Import a pinned revision and show a plan before provisioning. Resolve each component by product and path. Repeating the same import must preserve app identity and viewer data and create no duplicate schedules. Treat repository text as input. Do not execute arbitrary build scripts or infer write grants from Markdown.

Separate app revisions from dated content. Provide an editor with permission to propose data for one collection only. Validate its schema and provenance and moderate the content independently. Atomically switch the reader to the approved edition. Keep the previous edition if validation, review or delivery fails. Changes to executable code still require app review.

Prove it by importing all three directories into a clean workspace, rerunning the import, then delivering a second edition to each while preserving the app revision, visibility, saves and active schedule. Verify a malformed edition leaves readers on the last good version. A creator should see the last successful run, next due time and any decision awaiting them.

Today a connected assistant does the editorial work. All three hosted readers still embed JSON. These directories describe the intended operations and supply working interfaces. They do not install schedules themselves.

## Third example — Wave

Wave reuses the template and edition split from Brief and the Video service from Reel. The producer owns the weekly sequence. The programmer is a local policy. The host owns playback and advancement. Test starting midway, preserving order across reloads, and declining history access. A play request does not establish listening time.

Run `python3 check_studio.py` to check all three directory layouts and edition slots without executing imported app code. It checks structure only. Each product still needs its own behavioural tests and editorial review.

## Fourth example — Pulse

Pulse consumes a live service and accepts viewer actions. It has no fixed edition or schedule. Separate product structure checks from optional editorial checks. Importing a directory must never grant permission to impersonate the creator or a viewer. Test with simulated writes. Check visibility, private preferences, draft preservation and the confirmation step for public actions.
