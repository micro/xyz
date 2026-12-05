# Fact Cards

4,000 source-linked questions about animals, Earth, space and world history. Search, shuffle and practise by subject.

Open `index.html` through a static web server. Rebuild from this directory with
`python3 build.py`; run interaction checks with `node test.cjs`.

`app.json` contains catalogue and publishing metadata. `build.py` owns this app’s
source; edit it and any local content, then rebuild the checked-in `index.html`.
The shared build helper is in `../../shared/`.

See `content/README.md` for content provenance and rebuilding.

Review marks use question/source identities, so they survive reload and catalogue reordering. Got it removes a review mark.
