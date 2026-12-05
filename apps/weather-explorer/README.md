# Weather Explorer

Meet the clouds, make a prediction and discover the weather around you.

Build: `python3 scripts/build.py weather-explorer`. Test: `node apps/weather-explorer/test.cjs`.

Live lookup calls `mu.service("weather", "Lookup", {place, focus: "rain"})` only after submission. The viewer authorizes the call and pays where configured. Shared links do not lend the owner’s identity or credits. Signed-out users receive the server’s access error with a sign-in link; standalone hosting explains the missing Mu connection. No polling, browser geolocation or persistent location storage.

Eight discoveries, eight questions, a saved personal observation notebook and an optional live forecast. Original educational summaries based on linked Met Office resources. No AI questions, accounts or network calls are needed for the activities.
