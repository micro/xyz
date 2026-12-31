# Wave

Press play once to follow a question through three conversations. Or make a listening queue from Technology, Founders, World, Business and Faith. The opening programme follows energy from data centres to the wider economy.

The [producer](agents/producer/AGENT.md) selects a [weekly programme](workflows/programme/WORKFLOW.md). The [programmer](agents/programmer/AGENT.md) defines the [station and queue rules](workflows/listen/WORKFLOW.md) implemented locally by the [radio app](apps/radio/APP.md).

Run `python3 build.py > /tmp/wave.html` and `python3 test_radio.py` with Playwright and Chromium installed. Save the HTML privately with Micro apps_create. Run apps_test, verify the readback and open the signed-in link. Check audible playback and transitions on the target device.

Configure a connected assistant separately to prepare editions. The private pilot uses an embedded programme. The five stations refresh from Video.List on selection. Media remains with the original provider via Micro's audio mode. There is no podcast hosting, audio extraction, generated narration or guarantee of screen-off playback.
