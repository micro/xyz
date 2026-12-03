# Fact Cards content

4,000 source-linked cards, with exactly 1,000 per category: Animals, Earth, Space,
and World history. The generator retains the original 16 starter facts inside
these counts. The larger collection uses fixed question templates over Wikidata's
CC0 structured records. It is a structured knowledge deck, not 4,000 independently
written or editorially reviewed trivia explanations. It includes advanced material
and should be explored with an adult; Starter facts remain available as a subject.

Animal subjects cover conservation categories, endemic ranges, scientific names and
parent taxa. Earth covers rivers, mountain ranges, lakes, islands, volcanoes and
waterfalls. Space covers constellations, asteroid discoverers, exoplanet hosts and
nebulae. World history includes historic/archaeological sites, university foundation
years and historical event years. Dates retain BCE/CE; inadequate date precision,
unresolved entity IDs, duplicate/ambiguous question labels and selected unsuitable
terms are excluded. A simple term filter is not a comprehensive child-safety review.

Each record retains its Wikidata entity URL. Community-edited statements can be wrong,
disputed, outdated, or have multiple valid values. Notes explain those limitations.
The snapshot date is 2026-12-03. No facts are generated or fetched while playing.
The app embeds a compressed snapshot and decompresses it locally; it requires a
browser supporting DecompressionStream (modern Chrome, Firefox and Safari).

`fetch_facts.py --offline` rebuilds from a local query cache. Without `--offline`, it
can fetch missing bounded Wikidata queries, serially; it does not retry HTTP failures.
Raw query responses are temporary, while the compiled library and source manifest
are versioned. The source manifest records query, row count, retrieval date and
response digest. Rebuilding against later Wikidata data may change the selected cards.

