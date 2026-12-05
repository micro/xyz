# Wiki Explorer

Search Wikipedia, read a short introduction and follow a topic that catches your curiosity. For general readers and adults.

Open `index.html` through a static web server. Rebuild from this directory with
`python3 build.py`; run interaction checks with `node test.cjs`.

`app.json` contains catalogue and publishing metadata. `build.py` owns this app’s
source; edit it and any local content, then rebuild the checked-in `index.html`.
The shared build helper is in `../../shared/`.

Saved articles survive reload and can be removed individually. Live search requires the Mu public Wikipedia SDK, but no account or credits.
