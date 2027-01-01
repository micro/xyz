# Reel

Build a private, mobile-first Micro app. Put Picks and Saved next to the name, with video search underneath. Lead with up to five recent Video.List results, publication dates and a Refresh button. Refresh on return after five minutes. Rank by publication time with a one-hour preference for saved categories. Follow with the three dated editorial picks clearly labelled Archive.

Read a JSON edition from the edition script in index.html. Keep the curated picks available if Video.List fails. Use Video.Search only on submit. Validate video IDs, render text literally and use /video/thumb?id= for artwork. Call mu.media.play on a viewer gesture. Keep saves and hidden IDs in the viewer's library key. Disable writes if the initial read fails.

Check at 320px and desktop widths. Save, reload, remove, hide and restore. Check an empty topic, a failed search, and Back to app from the player. Changing edition must preserve the library.
