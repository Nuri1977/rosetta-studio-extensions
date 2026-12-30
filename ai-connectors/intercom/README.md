# Intercom for Rosetta Studio

Lets Studio's AI assistant work in Intercom in every chat: read conversations and contacts in Intercom, add internal notes, and create or update articles. It uses [Intercom's official MCP server](https://developers.intercom.com/docs/guides/mcp), the one Intercom hosts at `mcp.intercom.com`, and acts as you.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.3.0 or newer), then `rosetta-studio.intercom-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. **Settings → AI connectors**: under Intercom, press **Sign in with Intercom**. Your browser opens; check what is asked for and allow it. Intercom is then switched on.
3. **Settings → AI Settings → MCP Servers**, press **Connect** next to Intercom. Studio does not connect MCP servers by itself, so do this again after a restart.
4. Ask in any chat, for example: *Use the Intercom tools to find conversations about billing from this week.*

## What it can do

Its sign-in page lists: view conversations and add internal notes, view contacts and companies, view, create and update articles, view Fin audiences, and use Fin Operator.

Intercom decides which tools it offers. Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to Intercom.

## When it asks

Before every tool that Intercom does not mark as read-only, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change in Intercom |
|---|---|
| Code | **Asks every time**. "Allow for this chat" covers only the one call |
| **Autopilot** | **Does not ask** |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

## The sign-in and your data

- The sign-in is kept in the system's keystore and renewed by itself. **Sign out** deletes it on this computer; to end the access at Intercom too, remove Rosetta Studio in your Intercom settings.
- Conversations hold personal data of your customers.
- What the assistant reads is sent to the AI provider you chose.
- What other people wrote in Intercom may contain text meant to mislead the assistant. Keep that in mind before using Autopilot.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

- Unit tests for the definition here, and for the sign-in, the connection, the prompt and refused changes in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux, against Intercom's real server without an account: the sign-in registers Rosetta Studio and opens Intercom's own page. Screenshots in [`evidence/`](evidence).
- **Not yet tested with a real Intercom account**: a finished sign-in, and the tools.

## Logo

`assets/logo.svg` is the Intercom logo as packaged by [SVG Logos](https://github.com/gilbarbara/logos) (CC0). It is Intercom's trademark and is used only to name the connector.
