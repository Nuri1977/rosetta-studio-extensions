# Postman for Rosetta Studio

Lets Studio's AI assistant work with workspaces, collections, environments, mocks and monitors in every chat. It uses [Postman's official MCP server](https://github.com/postmanlabs/postman-mcp-server), the one Postman hosts, and acts as you.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.6.1 or newer), then `rosetta-studio.postman-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. **Settings → AI connectors**: under Postman, check the address. /minimal has the essential tools, /mcp all of them. An account in the EU uses https://mcp.eu.postman.com/minimal, with an API key.

   Then press **Sign in with Postman**. Your browser opens; check what is asked for and allow it. Postman is then switched on.

   Or paste a [key](https://go.postman.co/settings/me/api-keys) instead, press **Save** and switch Postman on. Create one in Postman, under Settings, API keys. An account in the EU needs it.
3. **Settings → AI Settings → MCP Servers**, press **Connect** next to Postman. Studio does not connect MCP servers by itself, so do this again after a restart.
4. Ask in any chat, for example: *Use the Postman tools to list my workspaces.*

## What it can do

The address decides how many tools there are: `/minimal` has the essential ones and is the default, `/mcp` has all of them. Many tools at once make the assistant slower and less sure which to take.

Postman decides which tools it offers. Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to Postman.

## When it asks

Before every tool that Postman does not mark as read-only, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change in Postman |
|---|---|
| Code | Asks every time. "Allow for this chat" covers only the one call |
| **Autopilot** | **Does not ask** |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

## The sign-in and your data

- The sign-in is kept in the system's keystore and renewed by itself. **Sign out** deletes it on this computer; to end the access at Postman too, remove Rosetta Studio in your Postman settings.
- What the assistant reads is sent to the AI provider you chose.
- What the assistant reads in Postman may contain text meant to mislead the assistant. Keep that in mind before using Autopilot.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

- Unit tests for the definition here, and for the sign-in, the connection, the prompt and refused changes in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux, against Postman's real server without an account: the sign-in registers Rosetta Studio and opens Postman's own address. Screenshots in [`evidence/`](evidence).
- **Not yet tested with a real Postman account**: a finished sign-in, and the tools.

## Logo

`assets/logo.svg` is the Postman logo as packaged by [SVG Logos](https://github.com/gilbarbara/logos) (CC0). It is Postman's trademark and is used only to name the connector.
