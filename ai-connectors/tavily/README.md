# Tavily for Rosetta Studio

Lets Studio's AI assistant search the web, and read, map and crawl websites in every chat. It uses [Tavily's official MCP server](https://docs.tavily.com/documentation/mcp), the one Tavily hosts, and acts as you.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.6.1 or newer), then `rosetta-studio.tavily-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. **Settings → AI connectors**: under Tavily, press **Sign in with Tavily**. Your browser opens; check what is asked for and allow it. Tavily is then switched on.

   Or paste a [key](https://app.tavily.com/home) instead, press **Save** and switch Tavily on. Copy a key from your Tavily dashboard. It starts with tvly-.
3. **Settings → AI Settings → MCP Servers**, press **Connect** next to Tavily. Studio does not connect MCP servers by itself, so do this again after a restart.
4. Ask in any chat, for example: *Use the Tavily tools to find what is new in the latest dbt release.*

## What it can do

Five tools: search the web, read pages, crawl a site, map a site, and research a question with several sources. All only read. Each use counts against the credits of your Tavily plan.

Tavily decides which tools it offers. Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to Tavily.

## When it asks

Tavily marks all these tools as read-only, so the chat uses them without asking. Should Tavily add one that is not marked that way, Studio asks before using it, except in Autopilot.

## The sign-in and your data

- The sign-in is kept in the system's keystore and renewed by itself. **Sign out** deletes it on this computer; to end the access at Tavily too, remove Rosetta Studio in your Tavily settings.
- What the assistant reads is sent to the AI provider you chose.
- Web pages may contain text meant to mislead the assistant. Keep that in mind before using Autopilot.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

- Unit tests for the definition here, and for the sign-in, the connection, the prompt and refused changes in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux, against Tavily's real server without an account: the sign-in registers Rosetta Studio and opens Tavily's own address. Screenshots in [`evidence/`](evidence).
- In the same app, against Tavily's real server with a free API key: switched on, its tools listed, and a search used in a chat, with a real answer. Screenshots in [`evidence/`](evidence).
- **Not yet tested**: a finished browser sign-in.

## Logo

`assets/logo.svg` is the Tavily logo as packaged by [SVG Logos](https://github.com/gilbarbara/logos) (CC0). It is Tavily's trademark and is used only to name the connector.
