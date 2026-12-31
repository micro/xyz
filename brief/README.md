# Brief

One question, three reported stories and five more headlines at most. The opening paragraph should leave the reader with an insight they would miss by scanning the headlines. The first edition explores the gap between investment and outcomes.

## Make a copy

1. Follow the [editor brief](agents/editor/AGENT.md) and [publication workflow](workflows/publish/WORKFLOW.md) to replace edition.json with public reporting.
2. Run `python3 build.py > /tmp/brief.html`. The build validates the edition and escapes it for the reader. No network access or model is required.
3. Install Python Playwright and Chromium and run `python3 test_reader.py`. Set CHROMIUM to use an existing executable. These browser tests simulate the SDK.
4. Supply the resulting HTML to Micro apps_create with private enabled. Run apps_test, read the saved HTML back and open the returned URL while signed in. Verify a story link and both service calls before distribution.

The [reader](apps/reader/APP.md) calls News.List and Markets.List. [Personalisation](workflows/personalise/WORKFLOW.md) applies the [recommender](agents/recommender/AGENT.md) rules locally. Neither the repository nor the editor receives reading preferences. The example edition stays fixed in Git. Configure a connected assistant separately for recurring editions. The build still embeds an edition in HTML, so automatic edits are for private copies only.
