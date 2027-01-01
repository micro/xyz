# Atlas

Find a place and decide how to get there. Search by address, enter coordinates or tap the map. Choose Route here, enter a starting point and compare journeys by changing travel mode. Check nearby stops and weather before leaving.

## Run

Use Studio → Catalogue → Atlas → Create private copy on a Mu release with this starter. On earlier versions, open Apps → New app from HTML, name it Atlas and paste [the map](apps/map/index.html). Keep it private while testing. The app needs Mu's tile endpoint, Places, Routes, Transit, Weather and viewer storage. Local access and provider coverage vary. Service permissions belong to each viewer.

The map requests visible tiles. Search sends the entered address to Places. Route planning sends the selected endpoints to Routes. Stops and weather use the selected point only on request. Saved places stay in viewer storage. No device tracking, sharing, recurring work or model calls. The guide and journey files describe optional assistance and the on-demand process.

## Reproduce and review

The [brief](apps/map/APP.md) is the input for a model-generated variation. Keep the reference copy for comparison. Run `python atlas/test_atlas.py` with Playwright and Chromium. Set CHROMIUM to a browser path if needed. Tests use simulated services and tiles. Set ATLAS_RESPONSE to a file containing a real London Bridge to Waterloo walking Directions response to exercise its shape.

For a generated variation, repeat the same journeys with the target workspace's live services. Record the Mu revision, provider, exact model, attempts, cost and pass/fail for each journey. A working map, correct route endpoints, clear estimates and persistence across reload are release criteria. Check that a denied permission leaves the rest of the app usable. Keep location sharing out of scope.
