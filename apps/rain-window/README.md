# Rain Window

Find a likely dry stretch for a walk, school run or time outside.

Build: `python3 scripts/build.py rain-window`. Test: `node apps/rain-window/test.cjs`.

Live lookup calls `mu.service("weather", "Lookup", {place, focus: "rain"})` only after submission. The viewer authorizes the call and pays where configured. Shared links do not lend the owner’s identity or credits. Signed-out users receive the server’s access error with a sign-in link; standalone hosting explains the missing Mu connection. No polling, browser geolocation or persistent location storage.

Requires the structured `forecast` added to Weather.Lookup. Existing text-only servers show a clear unavailable state. Hourly precipitation availability is explicit, and NWS amounts remain unknown. Windows start at a future whole hour, require consecutive known dry hours, and optionally fit entirely inside daylight. All times use the viewer’s device timezone. Not minute-by-minute nowcasting; no wind suitability or drying guarantee.
