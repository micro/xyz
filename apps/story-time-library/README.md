# Story Time

A separate story shelf: read 15 original stories, or watch and listen to Zog, Superworm, CBeebies and more.

Open `index.html` through a static web server. Rebuild from this directory with
`python3 build.py`; run interaction checks with `node test.cjs`.

`app.json` contains catalogue and publishing metadata. `build.py` owns this app’s
source; edit it and any local content, then rebuild the checked-in `index.html`.
The shared build helper is in `../../shared/`.

Reading positions and completion marks are saved. Imported videos remain on your personal shelf across reloads; remove them individually. Start again resets a story.
