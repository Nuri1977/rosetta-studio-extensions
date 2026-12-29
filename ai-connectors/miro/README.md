# Miro for Rosetta Studio

Lets Studio's AI assistant work in Miro in every chat: read Miro boards, and create diagrams and other content on them. It uses [Miro's official MCP server](https://developers.miro.com/docs/miro-mcp), the one Miro hosts at `mcp.miro.com`, and acts as you.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.3.0 or newer), then `rosetta-studio.miro-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. **Settings → AI connectors**: under Miro, press **Sign in with Miro**. Your browser opens; check what is asked for and allow it. Miro is then switched on.
3. **Settings → AI Settings → MCP Servers**, press **Connect** next to Miro. Studio does not connect MCP servers by itself, so do this again after a restart.
4. Ask in any chat, for example: *Use the Miro tools to sum up this board: <link to a board>.*

## What it can do

The sign-in asks to read and write boards, for the team you choose there. In an Enterprise organization an admin has to allow it first. Miro calls its server a beta.

Miro decides which tools it offers. Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to Miro.

## When it asks

Before every tool that Miro does not mark as read-only, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change in Miro |
|---|---|
| Code | **Asks every time**. "Allow for this chat" covers only the one call |
| **Autopilot** | **Does not ask** |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

## The sign-in and your data

- The sign-in is kept in the system's keystore and renewed by itself. **Sign out** deletes it on this computer; to end the access at Miro too, remove Rosetta Studio in your Miro settings.
- What the assistant reads is sent to the AI provider you chose.
- What other people wrote in Miro may contain text meant to mislead the assistant. Keep that in mind before using Autopilot.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

- Unit tests for the definition here, and for the sign-in, the connection, the prompt and refused changes in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux, against Miro's real server without an account: the sign-in registers Rosetta Studio and opens Miro's own page. Screenshots in [`evidence/`](evidence).
- **Not yet tested with a real Miro account**: a finished sign-in, and the tools.

## Logo

`assets/logo.svg` is the Miro logo as packaged by [SVG Logos](https://github.com/gilbarbara/logos) (CC0). It is Miro's trademark and is used only to name the connector.
