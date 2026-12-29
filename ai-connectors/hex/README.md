# Hex for Rosetta Studio

Lets Studio's AI assistant work in Hex in every chat: search Hex projects and ask questions about your data there. It uses [Hex's official MCP server](https://learn.hex.tech/docs/administration/mcp-server), the one Hex hosts at `app.hex.tech`, and acts as you.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.3.0 or newer), then `rosetta-studio.hex-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. **Settings → AI connectors**: under Hex, check the address (If your organization has its own Hex address, put it in place of app.hex.tech), then press **Sign in with Hex**. Your browser opens; check what is asked for and allow it. Hex is then switched on.
3. **Settings → AI Settings → MCP Servers**, press **Connect** next to Hex. Studio does not connect MCP servers by itself, so do this again after a restart.
4. Ask in any chat, for example: *Use the Hex tools to find projects about revenue.*

## What it can do

Hex needs the role Explorer or higher, and Editor to change projects.

Hex decides which tools it offers. Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to Hex.

## When it asks

Before every tool that Hex does not mark as read-only, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change in Hex |
|---|---|
| Code | **Asks every time**. "Allow for this chat" covers only the one call |
| **Autopilot** | **Does not ask** |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

## The sign-in and your data

- The sign-in is kept in the system's keystore and renewed by itself. **Sign out** deletes it on this computer; to end the access at Hex too, remove Rosetta Studio in your Hex settings.
- After a change of the address, the saved sign-in is forgotten: sign in again.
- What the assistant reads is sent to the AI provider you chose.
- What other people wrote in Hex may contain text meant to mislead the assistant. Keep that in mind before using Autopilot.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

- Unit tests for the definition here, and for the sign-in, the connection, the prompt and refused changes in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux, against Hex's real server without an account: the sign-in registers Rosetta Studio and Hex accepts the request and sends the browser on to its login, which could not be opened on that machine. Screenshots in [`evidence/`](evidence).
- **Not yet tested with a real Hex account**: a finished sign-in, and the tools.
