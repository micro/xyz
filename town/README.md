# Town

A neighbourhood noticeboard for people who want to find a local conversation, read nearby news or look up a place. Results are text mentions. No GPS, inferred residence or verification of a poster's location.

## Studio decision

Greenlight a private pilot. A town with no posts must still offer a useful next step. Reuse Social, News, Places and viewer storage. Approve a public composer with an explicit review step. No background lookups, unsolicited posts or contact imports. Place searches and posts may consume credits.

## Maker handoff

The [local app](apps/local/APP.md) implements the [editor policy](agents/editor/AGENT.md) and [discovery workflow](workflows/discover/WORKFLOW.md). Save apps/local/index.html privately through apps_create. Run apps_test and ../test_communities.py. Before distribution check real place results, sparse coverage, and an authorised test post on a staging instance. Native Social owns replies and moderation.
