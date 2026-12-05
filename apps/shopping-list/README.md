# Shopping List

Maintained source of Asim's existing Mu app. Edit `source.html`, then run
`python3 scripts/build.py shopping-list` from the repository root.

This is currently a personal list, not collaborative storage. Standalone use
saves in this browser's localStorage. On Mu, its sandbox bridges that storage to
the signed-in viewer's personal app store. A public app link does not share the
list. Anonymous Mu storage is not guaranteed to persist.

Multiple named lists support school-bag, overnight-trip and shopping templates. The first load retains the previous single-list items. Rename/delete lists explicitly; changing lists preserves their checked state.
