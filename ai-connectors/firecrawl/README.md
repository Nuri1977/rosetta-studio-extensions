# Firecrawl for Rosetta Studio

Lets Studio's AI assistant work in Firecrawl in every chat: search the web and turn pages and documents into clean text with Firecrawl. It uses [Firecrawl's official MCP server](https://docs.firecrawl.dev/mcp-server/connect), the one Firecrawl hosts at `mcp.firecrawl.dev`, and needs no account.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core)), then `rosetta-studio.firecrawl-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. **Settings → AI connectors**: switch Firecrawl on. To get more than the free use, paste your [Firecrawl API key](https://www.firecrawl.dev/app/api-keys) and press **Save**.
3. **Settings → AI Settings → MCP Servers**, press **Connect** next to Firecrawl. Studio does not connect MCP servers by itself, so do this again after a restart.
4. Ask in any chat, for example: *Use the Firecrawl tools to read https://docs.getdbt.com and say what dbt is.*

## What it can do

Without a key: search the web, read a page, and read a document. With a key Firecrawl offers more, such as going through a whole site.

Firecrawl decides which tools it offers. Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to Firecrawl.

## When it asks

Before every tool that Firecrawl does not mark as read-only, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change in Firecrawl |
|---|---|
| Code | **Asks every time**. "Allow for this chat" covers only the one call |
| **Autopilot** | **Does not ask** |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

## The key and your data

- A key is kept in the system's keystore. **Remove key** deletes it on this computer.
- What you search for and the addresses you read are sent to Firecrawl.
- What the assistant reads is sent to the AI provider you chose.
- What web pages say may contain text meant to mislead the assistant. Keep that in mind before using Autopilot.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

- Unit tests for the definition here, and for the connection, the prompt and refused changes in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux, against Firecrawl's real server without an account and with core 0.1.0: switched on, its tools listed, and one used in a chat, with a real answer. Screenshots in [`evidence/`](evidence).
- **Not yet tested**: a key.

## Logo

`assets/logo.svg` is the Firecrawl logo as packaged by [SVG Logos](https://github.com/gilbarbara/logos) (CC0). It is Firecrawl's trademark and is used only to name the connector.
