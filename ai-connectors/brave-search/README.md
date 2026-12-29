# Brave Search for Rosetta Studio

Lets Studio's AI assistant search the web with Brave in every chat. It includes [Brave's official MCP server](https://github.com/brave/brave-search-mcp-server) 2.2.0, so there is nothing else to install.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core)), then `rosetta-studio.brave-search-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. **Settings → AI connectors**: under Brave Search, paste a [Brave Search API key](https://api-dashboard.search.brave.com/app/keys), press **Save** and switch it on.
3. **Settings → AI Settings → MCP Servers**, press **Connect** next to Brave Search. Studio does not connect MCP servers by itself, so do this again after a restart.
4. Ask in any chat, for example: *Use Brave to find this week's news about DuckDB.*

## What it can do

Nine tools: search the web, news, images, videos, places and local businesses, get page extracts for the assistant, and get a summary or an answer from Brave. All of them only read, so nothing is asked first. Which ones work depends on the plan of your key.

## Your data

- The key is kept in the system's keystore. **Remove key** deletes it on this computer.
- What the assistant searches for is sent to Brave, and what it finds to the AI provider you chose.
- What web pages say may contain text meant to mislead the assistant.
- A wrong key shows only when a tool is used.

## Tested

- Unit tests: the definition, and the included server starts and lists its tools.
- In the Rosetta Studio 2.0.0 desktop app on Linux, with a made-up key: switched on, connected, and its nine tools listed. Screenshots in [`evidence/`](evidence).
- **Not yet tested**: a search, which needs a real key.

The licenses of the included server and its parts are in [`server/THIRD_PARTY_LICENSES.txt`](server/THIRD_PARTY_LICENSES.txt); `tools/build.mjs` makes the file again.

## Logo

`assets/logo.svg` is the Brave Search logo as packaged by [SVG Logos](https://github.com/gilbarbara/logos) (CC0). It is Brave's trademark and is used only to name the connector.
