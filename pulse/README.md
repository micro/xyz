# Pulse

A private reader and composer for Micro Social's public conversations. Follow people, mute accounts, save thread references and explore by keyword. A private installation does not make a published post private.

The [app](apps/social/APP.md) is driven by the live feed. [Discovery](workflows/discover/WORKFLOW.md) applies the [curator](agents/curator/AGENT.md) policy on open and refresh. [Moderation](workflows/moderate/WORKFLOW.md) combines viewer preferences with [platform controls](agents/moderator/AGENT.md). Both policies run through existing code. No scheduled AI agent posts, replies or moderates on a viewer's behalf.

Save apps/social/index.html privately via apps_create. Run apps_test and open the signed-in link. Run `python3 test_social.py` with Playwright and Chromium. Set CHROMIUM to select an executable. The test uses synthetic people and a simulated SDK.

## Limits

The SDK supplies the latest page of threads. Following and search use that page only. Older bookmarks retain a link. Mutes and follows apply within Pulse. Quotes include the original thread URL. Replies and reporting use Micro Social. AI catch-up is optional, may use credits and summarises visible opening posts only.
