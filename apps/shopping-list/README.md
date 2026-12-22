# Shopping List

Maintained source of Asim's existing Mu app. Edit `source.html`, then run
`python3 scripts/build.py shopping-list` from the repository root.

This is currently a personal list, not collaborative storage. Standalone use
saves in this browser's localStorage. On Mu, its sandbox bridges that storage to
the signed-in viewer's personal app store. A public app link does not share the
list. Anonymous Mu storage is not guaranteed to persist.

Multiple named lists support school-bag, overnight-trip and shopping templates. The first load retains the previous single-list items. Add and check items at the top of the page; secondary list creation, rename and delete controls stay below the current list so the primary action remains visible in a 320 × 360 phone frame. Changing lists preserves their checked state.
