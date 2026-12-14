# Meal Planner

Plan seven meals and enter ingredients explicitly. The checklist deduplicates exact names (ignoring case), supports checking/removal and copying remaining items. No recipe inference or cross-app data access. State uses personal app storage on signed-in Mu and browser storage on static hosts.

Help me plan sends only the typed request and current meal names to Micro through `mu.agent`, after the existing Mu permission prompt. Validated suggestions are displayed as text; Use plan saves meals and appends deduplicated ingredients. Nothing is applied automatically. Other private app state is not sent. The manual planner remains usable without Mu.
