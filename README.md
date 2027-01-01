# Micro Studio

[Our mission and operating brief](STUDIO.md) · Apps, agents and workflows by Micro XYZ Ltd.

Build, run and distribute apps, agents and workflows using your favourite AI. Micro provides the runtime, storage and services. XYZ contains the definitions, skills and working examples.

[Atlas](atlas) brings together map exploration, journey planning, nearby stops and weather.

Explore [Scout](scout), a job research project with a working app, researcher instructions, a review workflow and browser tests. See [how Studio reviews projects](STUDIO_PROCESS.md).

**Build with your own AI** · [ChatGPT](integrations/chatgpt) · [Claude](integrations/claude) · [Cursor](integrations/cursor)

Connect `https://micro.mu/mcp?tools=apps` and ask “Write a timer with start, pause and reset. Check apps_sdk and give me a free preview using apps_preview.” Try the result without a Micro account. Anyone with the unlisted link can keep a copy for 24 hours. Leave out sensitive data.

[Build an app skill](skills/build-app/SKILL.md) · [Package and test the integrations](integrations)

- [Browse apps](https://micro.mu/apps) to use them on Micro.
- [Create in Studio](https://micro.mu/studio) or [bring your own assistant](https://micro.mu/developers#own-assistant) to build and share an app.
- [Install Mu](https://github.com/micro/mu/blob/main/docs/INSTALL.md) to run your own server. Choose an app below to adapt or publish there.

[Browse 100 agents and 11 workflows](SPECIALISTS.md). Workflows describe reusable processes executed by agents. Use Micro's native Agents and Studio → Workflows for everyday work. The optional catalogue runner is archived; existing installations and integrations continue to work.


[Reel](reel) pairs a weekly selection of three videos with personal recommendations from Micro Video.

[Brief](brief) connects three reports in one short edition. See [how Studio builds Reel and Brief](STUDIO_PROCESS.md) for the common process and remaining work.

[Wave](wave) programmes spoken-word listening from Micro Video.

[Pulse](pulse) brings public Micro Social conversations into a personal feed.

[Circles](circles) brings private groups together. [Town](town) explores local conversations and places.

## Generate an app in Micro Studio

See the [open alternatives product plan](PRODUCTS.md) for the first builds, their definitions and acceptance checks.

[Expense Tracker](definitions/apps/expense-tracker/APP.md) is a Markdown-only experiment. In a compatible Mu installation, choose **Studio → Apps → New app → Expense Tracker**. Review or customise the instructions, check the displayed build cost and choose **Generate app**. Try the checks in the definition before relying on the result.

Studio builds a private app on request. Opening it again uses the saved implementation. A new build creates a separate app with separate data. Definitions live outside the prebuilt catalogue and do not run on the static site.

## Run locally

No account, API key or build step is needed for the standalone apps:

```sh
git clone https://github.com/micro/xyz.git
cd xyz
python3 -m http.server 8000 --bind 127.0.0.1
```

Open **http://localhost:8000**. To self-host, serve this directory with any static
web server. All Arabic audio is included and served from your own copy; no installed
Arabic voice or external speech request is needed. Host over HTTPS when sharing it.

| App | What it does | Needs Mu? |
| --- | --- | --- |
| Shift Rota | Turn a repeating work pattern into a printable schedule for the family | No |
| Weekly Spelling | Practise a custom word list and repeat only the missed words | No |
| Showcase | Submit a free public app and upvote weekly favourites | Yes |
| Inbox Zero | Review unread Micro mail one message at a time | Yes |
| Kanban | Personal boards with draggable cards, priorities, due dates and checklists | No |
| Whiteboard | Sketch, arrange sticky notes and export a PNG | No |
| Focus Queue | Time focus sessions and breaks alongside a task queue | No |
| Shopping List | Multiple personal lists, quick multi-item entry, school/trip templates, check and clear | No |
| Notebook | Write and organise personal notes | No; uses Mu storage when available |
| Read Later | Keep source-linked reading, private notes and optional summaries | Only to fetch a source or request a summary |
| Video Playlists | Save video lists, search, watch and listen | Search/playback require Mu |
| Learning Companion | Age-adjusted arithmetic, visual number bonds, words and story prompts | Only for optional online questions |
| Ping Pong | Play against the computer | No |
| Meal Planner | Seven-day plan and an ingredient checklist | No |
| Arabic Basics | 600 words and phrases, pronunciation and meaning practice | No |
| Colour Club | Draw, paint a butterfly by numbers, launch fireworks and pop balloons. Four animal slots keep separate pictures and scores. | No |
| Fact Cards | 4,000 source-linked questions, categories and review | No |
| Phonics Play | Letter sounds and 24 blending words | No |
| Pattern Play | Shapes and number patterns | No |
| Science Lab | Interactive balance, shadows and circuits | No |
| Saturn’s Rings | Orbit a gas giant and change the sunlight on its rings | No |
| Binary Stars | Compare two stars’ masses, paths and orbital periods | No |
| Pendulum Lab | Experiment with gravity on Earth, Mars and the Moon | No |
| Space Explorer | Explore and compare the eight planets | No |
| Quiet Time | Breathing, noticing, reflection and 15/25/45-minute focus sessions | No |
| World Explorer | Six illustrated scenes, branching paths and five habitat discoveries | No |
| Story Time | Read 15 original stories; watch or listen to 12 selected videos | Video playback uses Mu |
| Rain Window | Hourly dry-window planning through the weather service | Yes |
| Weather Explorer | Clouds, prediction games and a weather notebook | Only for optional live forecasts |
| Wiki Explorer | Search Wikipedia and read introductions | Yes, for the public Wikipedia SDK |

Wiki Explorer is for general readers, not a filtered children's resource. On a
static host it clearly explains that live search needs the Mu Wikipedia SDK. Learning Companion has an optional adult-confirmed online question feature using Mu credits; its built-in activities run independently. Optional English read-aloud uses the browser's speech engine.
Fact review marks, saved Wiki articles, expedition progress, weather observations,
Story Time reading positions and imported videos now survive reload. Static hosts
use this browser’s storage; signed-in Mu uses the viewer’s personal app storage.
A public app link does not share personal data. Anonymous Mu persistence is not
guaranteed. Clear/remove/start-again controls live in the relevant app.
Arabic practice and short quiz rounds remain session-only.

Meal Planner can ask Micro for meal and ingredient suggestions. Review the plan before saving. It does not read Shopping List data. Notebook offers summaries and action items for the current note. Learning Companion uses the separate child-focused learning model for hints and practice with a grown-up. These optional features require Mu and may use credits.
Installing these catalogue packages creates new private apps; it does not migrate
data from differently named apps or automatically update existing installations.

## Change an app

Each app owns `apps/<slug>/`: `app.json` metadata, `build.py`, built `index.html`,
`test.cjs`, and its own content and assets. Only reusable page-building helpers
live in `shared/`; repository-wide orchestration lives in `scripts/`.

List each active app once in `categories.json`. This controls the standalone category filter. Mu uses the tags in `app.json`.

Build one app with `python3 scripts/build.py world-explorer`, or all apps below.

```sh
python3 scripts/build.py
python3 scripts/test_publish.py
npm install --no-save --package-lock=false playwright@1.62.1
npx playwright install chromium
python3 scripts/test.py  # content/audio checks also require ffprobe (FFmpeg)
```

Edit the generator or data and rebuild, so your change survives regeneration.
The checked-in audio needs no generation to run or build. See
[Arabic content notes](apps/arabic-basics/content/README.md) for provenance and optional audio rebuilding.
Arabic speech is synthetic and has not had independent teacher review. The larger
fact deck is generated from structured Wikidata records and contains advanced
material; younger learners can use the Starter facts subject.

## Publish to Mu

The runtime, sandbox and shared SDK stay in `micro/mu`; this repository owns the apps.
The publisher uses the existing Apps.Create/Edit APIs and any server URL you provide.
It defaults to a dry run, and new apps are private unless `--public` is supplied.

```sh
export MU_TOKEN=your_apps_service_token
python3 scripts/publish.py arabic-basics --server https://your-mu.example \
  --assets-base https://your-static.example/apps/arabic-basics/content/arabic-audio/
# Add --write to create it; use --action edit --write to update an app you own.
```

World Explorer includes its generated scene images for standalone hosting. Supply
`--assets-base` pointing to a public copy of `apps/world-explorer/content/` when
publishing it. Story Time uses the chosen `--server` for its video-player fallback;
its original stories work independently. Third-party videos may contain ads or
recommendations and remain subject to provider availability. Existing Story Time
and Video Playlists apps are separate and are not overwritten.

Arabic's audio URL must point to a public static copy of the included assets when
published inside Mu's sandbox. The script refuses to publish relative asset URLs.
It never overwrites another account's apps or changes an existing app's visibility.
Mu enforces ownership and token permissions; use a token scoped to the Apps service.

## Contribute and fork

See [CONTRIBUTING.md](CONTRIBUTING.md). Contributions to code, teaching activities,
translations, accessibility and content corrections are welcome. Keep apps usable
without an account where possible and declare external service dependencies.

Code is [MIT licensed](LICENSE), including commercial use, modification and
redistribution. Preserve [third-party notices](THIRD_PARTY.md) for included content
and audio. Forks can change branding, content and servers; no Micro account is required.

### Install a package in the browser

On Mu versions with **Apps → Install app**, the operator can upload a private
JSON app package. Prepare one without an API token:

```sh
python3 scripts/publish.py shopping-list --server https://your-mu.example \
  --output shopping-list.json
```

Upload the resulting file on your server. Installation creates a new private
copy; it does not overwrite apps or import anyone's data. Asset-dependent apps
still require `--assets-base`; this is not yet an archive installer.

## Live app catalogue

Mu can read the index at
`https://raw.githubusercontent.com/micro/xyz/main/catalog.json` to discover apps
without a runtime update. `python3 scripts/build.py` generates the index and a
JSON installation package for every app directory containing `app.json`.
Commit the index and packages together when publishing an app. A `retired: true` entry retains the package for existing installations but is omitted from new app discovery.

Each entry includes `package` (relative to the index), `sha256` (the exact package
bytes), a content-derived `version`, and any `requirements`. Package filenames
include a content hash. Keep previous packages available for installations with
cached indexes.

For managed public apps, merge the tested sources, packages and index into
`micro/xyz` on `main`. No second Git push or production token is required.
[Mu's updater](https://github.com/micro/mu/blob/main/service/apps/updates.go)
checks hourly when enabled. [XYZ sync](https://github.com/micro/mu/blob/main/service/apps/xyz_catalog.go)
defaults on at micro.mu and off elsewhere. It verifies the default catalogue's
packages and can create public listings, so never submit private apps or data.
Local modifications and unrelated apps are protected. Verify the actual public
listing after sync. A green workflow alone only confirms the repository checks.

Manual catalogue installs are private. Forks can serve the same package format
and point `APPS_CATALOG_URL` at their own index.

Arabic audio and World Explorer images remain externally hosted. Package builds
default to XYZ's jsDelivr asset URLs; set `XYZ_ASSETS_BASE` to an HTTPS copy of the
repository to host those assets yourself. App code is installed on the Mu server;
these media dependencies are listed in the catalogue. Story Time's fallback
video links use the installing Mu server, not micro.mu.

## Browser checks

With Playwright and its Chromium browser installed, run `node scripts/test_browser.cjs`. It starts a temporary local server;
set `XYZ_TEST_URL` to test an already running server. `CHROMIUM_PATH` optionally
selects an installed executable. The test checks every app at phone and desktop
widths and exercises saving, reloads and the new activities. Wikipedia responses
are stubbed for repeatability; it does not verify external providers or live Mu
authorisation. Set `XYZ_SCREENSHOTS` to a temporary output directory for captures.

## Creator apps

Install any of these independently through Mu's catalogue. A self-hosted server
doesn't need a community or a specific app slug to run Studio.

| App | What you can do |
| --- | --- |
| Showcase | Submit a project and vote in the weekly round. |
| Leaderboard | Follow this week's rankings using the Apps service, even without the Showcase app installed. |
| Feedback | Link to a local app, ask a test question and close or reopen the request. |
| Requests | Discuss public ideas and offer to help. Orders, payments and private customer briefs stay outside this board. |
| Community | Start a topic and reply to other people. Refresh for new posts. |
| Creator directory | Introduce yourself with a project and search for people with relevant skills. |

Feedback, Requests, Community and Creator directory use separate `mu.db`
namespaces. Posts and replies are public and include the posting account ID.
Titles, profiles and links are self-reported. A link grants no access to a private
app. Deleting a post does not erase other people's public replies. The boards
show the latest 200 posts and up to 100 replies per discussion. Search filters
the loaded records. Use the same installation to access the same conversations.

The five apps built with `shared/creator.py` include their own configuration and
ship as standalone HTML files. They need the Mu SDK at runtime. Rebuild with
`python3 scripts/build.py feedback requests community creators leaderboard`.

On Mu hosts with app links, these apps look up optional public destinations
without starting them. Showcase, Leaderboard and Creators can open Feedback
for a particular local app. Community links to Requests, Requests to Creators,
and Feedback and Creators to Community. Showcase and Leaderboard link to each
other. Private installations stay hidden. Publish each destination under its
catalogue slug to make these shortcuts available. Older hosts omit them.

After editing `shared/app-links.js`, rebuild all six apps including Showcase.
Run `node scripts/test_app_links.cjs http://localhost:8080` against a disposable
Mu server with all six public apps and Playwright installed locally.

## Utilities

[Explore the available utilities and their market references](UTILITIES.md).
The ten families share source in `shared/pocket`. Each generated document
runs independently. Edit the family module and rebuild the collection with
`python3 shared/pocket/build.py`, then run `python3 scripts/build.py` to
refresh the full catalogue and packages. The [placement file](placements.json)
contains optional Home, Kids and Studio curation for managed installations.

PDF tools include a compressed offline build of pdf-lib and its dependencies.
See [third-party notices](shared/pocket/NOTICES.txt). The checked-in engine
requires no dependency installation. To regenerate it, install pdf-lib 1.17.1
and esbuild locally and run `node shared/pocket/bundle.cjs`. The bundle keeps
Helvetica metrics and text encodings. The browser expands the bundled script
with DecompressionStream. No code or document is fetched from a CDN.

Run `node scripts/test_utilities.cjs` with Playwright, pdf-lib and FFmpeg.
Set CHROMIUM_PATH to use an installed executable.
