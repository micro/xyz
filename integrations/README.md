# Micro Studio integrations

[ChatGPT](chatgpt) · [Claude](claude) · [Cursor](cursor)

For immediate use, add the remote MCP server `https://micro.mu/mcp?tools=apps`. Replace the origin for a self-hosted instance. The query narrows discovery only. Restrict account credentials to Apps and keep them out of code and version control. The separate /mcp/assistant endpoint is for conversations and Inbox.

## Packages

Run `python3 integrations/package.py` at the repository root. Each ZIP in dist/ contains a client manifest, remote server config, [build-app](../skills/build-app/SKILL.md) and all three examples. To build elsewhere, supply an output directory. Extract into a fresh folder when a client expects a directory. Use either the plugin or a manual connection to avoid duplicate tools.

## Verify before distribution

1. Check tools/list for apps_sdk and apps_preview on the chosen server. Refresh stale tool metadata.
2. Ask for a 25-minute timer using the assistant's own HTML and a free Micro preview. Check start, pause, reset and the expiry. A guest should reach the preview without connecting a Micro account.
3. Sign in through Keep this app. Confirm the private save. Test the list example after reload as two different users. Test the showcase example with and without service access.
4. Check that asking a general coding question does not upload code. Confirm an unauthorised request cannot publish or spend credits.

Direct MCP setup discovers tools. Install the package or give the assistant the skill separately for the authoring guidance. Marketplace publication and review are separate from building these development packages.
