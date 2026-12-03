# Contributing

Open an issue for a proposal or send a pull request with a focused change.

- Keep each app in `apps/<slug>/`, including its generator, content, assets and tests.
- Add `app.json`, `build.py`, `index.html` and `test.cjs`; the root scripts discover apps automatically.
- Update the source/generator and rebuilt HTML together.
- Include source links for factual content and credit any third-party assets.
- Do not add copied course content or recordings without redistribution rights.
- Label dialect, speaker/listener gender and pronunciation conventions in language material.
- Keep touch controls usable, labels visible, keyboard focus clear and text readable.
- Keep learning apps free from ads, tracking, unexpected network calls and account requirements.
- Declare any Mu service dependencies and show an understandable unavailable state outside Mu.
- Run the checks in the README. For UI or audio changes, also try the app in a browser;
  mocked tests do not prove playback, layout or teaching quality.

When contributing to this repository, you agree to license your contribution under
its MIT licence, except clearly identified third-party materials with compatible
terms. Do not introduce a separate CLA or copy the runtime's commercial licence here.
Keep existing attribution intact. Describe what changed and how you checked it in
the pull request. Maintainers review content suitability as well as code.
