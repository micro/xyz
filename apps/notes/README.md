# Notes

Write and organise personal notes.

Maintained from the existing Mu example. Edit `source.html`, then run
`python3 scripts/build.py notes`.

On a static host notes use browser storage. On Mu they use the viewer’s app store. Failed loads block editing; writes are serialized and failures are visible.

Help with this note uses Mu’s text-only AI call after approval. Only the current body is sent as note content. Suggestions stay separate until Add to note. Editing text, switching notes or deleting the note discards the pending result.
