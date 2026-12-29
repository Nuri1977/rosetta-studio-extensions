# Context7 for Rosetta Studio

Lets Studio's AI assistant look up current documentation and code examples of programming libraries in every chat, instead of answering from memory. It uses [Context7's official MCP server](https://github.com/upstash/context7), the one Upstash hosts at `mcp.context7.com`, and needs no account.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core)), then `rosetta-studio.context7-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. **Settings → AI connectors**: switch Context7 on. To get more than the free use, paste your [Context7 API key](https://context7.com/dashboard) and press **Save**.
3. **Settings → AI Settings → MCP Servers**, press **Connect** next to Context7. Studio does not connect MCP servers by itself, so do this again after a restart.
4. Ask in any chat, for example: *Use the Context7 tools to show how an incremental model is configured in dbt.*

## What it can do

Two tools: find a library, and read its documentation. Both only read. Without a key the free use is limited.

Context7 decides which tools it offers. Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to Context7.

## When it asks

Context7 marks all these tools as read-only, so the chat uses them without asking. Should Context7 add one that is not marked that way, Studio asks before using it, except in Autopilot.

## The key and your data

- A key is kept in the system's keystore. **Remove key** deletes it on this computer.
- What the assistant looks up is sent to Context7: the library and the question. Keep secrets out of such questions.
- What the assistant reads is sent to the AI provider you chose.
- The documentation comes from many projects and may contain text meant to mislead the assistant. Keep that in mind before using Autopilot.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

- Unit tests for the definition here, and for the connection and the prompt in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux, against Context7's real server without an account and with core 0.6.0: switched on, its tools listed, and both used in a chat, with a real answer. Screenshots in [`evidence/`](evidence).
- **Not yet tested**: a key.

## Logo

`assets/logo.svg` is the Context7 logo from [Context7's own repository](https://github.com/upstash/context7) (MIT). It is Upstash's trademark and is used only to name the connector.
