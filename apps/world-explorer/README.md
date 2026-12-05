# World Explorer

A picture-led adventure through five habitats. Follow paths, solve gentle puzzles and fill your field notebook.

Open `index.html` through a static web server. Rebuild from this directory with
`python3 build.py`; run interaction checks with `node test.cjs`.

`app.json` contains catalogue and publishing metadata. `build.py` owns this app’s
source; edit it and any local content, then rebuild the checked-in `index.html`.
The shared build helper is in `../../shared/`.

Your current scene, notebook and discovery stamps survive reload. Start a new expedition explicitly clears them.
