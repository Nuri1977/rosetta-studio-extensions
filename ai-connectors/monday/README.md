# Monday.com for Rosetta Studio

Lets Studio's AI assistant work in Monday.com in every chat: read boards and items in monday.com, and create or update them. It uses [Monday.com's official MCP server](https://github.com/mondaycom/mcp), the one Monday.com hosts at `mcp.monday.com`, and acts as you.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.3.0 or newer), then `rosetta-studio.monday-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. **Settings → AI connectors**: under Monday.com, press **Sign in with Monday.com**. Your browser opens; check what is asked for and allow it. Monday.com is then switched on.
3. **Settings → AI Settings → MCP Servers**, press **Connect** next to Monday.com. Studio does not connect MCP servers by itself, so do this again after a restart.
4. Ask in any chat, for example: *Use the Monday.com tools to list my boards.*

## What it can do

monday.com decides by your plan and role which tools there are. The assistant reaches what you can reach.

Monday.com decides which tools it offers. Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to Monday.com.

## When it asks

Before every tool that Monday.com does not mark as read-only, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change in Monday.com |
|---|---|
| Code | **Asks every time**. "Allow for this chat" covers only the one call |
| **Autopilot** | **Does not ask** |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

## The sign-in and your data

- The sign-in is kept in the system's keystore and renewed by itself. **Sign out** deletes it on this computer; to end the access at Monday.com too, remove Rosetta Studio in your Monday.com settings.
- What the assistant reads is sent to the AI provider you chose.
- What other people wrote in Monday.com may contain text meant to mislead the assistant. Keep that in mind before using Autopilot.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

- Unit tests for the definition here, and for the sign-in, the connection, the prompt and refused changes in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux, against Monday.com's real server without an account: the sign-in registers Rosetta Studio and Monday.com accepts the request and sends the browser on to its login, which could not be opened on that machine. Screenshots in [`evidence/`](evidence).
- **Not yet tested with a real Monday.com account**: a finished sign-in, and the tools.

## Logo

`assets/logo.svg` is the Monday.com logo as packaged by [SVG Logos](https://github.com/gilbarbara/logos) (CC0). It is Monday.com's trademark and is used only to name the connector.
