# New Relic for Rosetta Studio

Lets Studio's AI assistant query your data and look into alerts, entities, dashboards and logs in every chat. It uses [New Relic's official MCP server](https://docs.newrelic.com/docs/agentic-ai/mcp/overview), the one New Relic hosts, and acts as you.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.6.1 or newer), then `rosetta-studio.new-relic-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. New Relic offers this on paid plans only, and an administrator must allow the MCP server for your account.
3. **Settings → AI connectors**: under New Relic, check the address. The EU region uses https://mcp.eu.newrelic.com/mcp/ and Japan https://mcp.jp.newrelic.com/mcp/.

   Then press **Sign in with New Relic**. Your browser opens; check what is asked for and allow it. New Relic is then switched on.
4. **Settings → AI Settings → MCP Servers**, press **Connect** next to New Relic. Studio does not connect MCP servers by itself, so do this again after a restart.
5. Ask in any chat, for example: *Use the New Relic tools to list my open alerts.*

## What it can do

The sign-in asks to read your observability data, and to change dashboards and alerts. New Relic ends the sign-in after 24 hours; sign in again then.

New Relic decides which tools it offers. Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to New Relic.

## When it asks

Before every tool that New Relic does not mark as read-only, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change in New Relic |
|---|---|
| Code | Asks every time. "Allow for this chat" covers only the one call |
| **Autopilot** | **Does not ask** |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

## The sign-in and your data

- The sign-in is kept in the system's keystore and renewed by itself. **Sign out** deletes it on this computer; to end the access at New Relic too, remove Rosetta Studio in your New Relic settings.
- What the assistant reads is sent to the AI provider you chose.
- What the assistant reads in New Relic may contain text meant to mislead the assistant. Keep that in mind before using Autopilot.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

- Unit tests for the definition here, and for the sign-in, the connection, the prompt and refused changes in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux, against New Relic's real server without an account: the sign-in registers Rosetta Studio and opens New Relic's own address. Screenshots in [`evidence/`](evidence).
- **Not yet tested with a real New Relic account**: a finished sign-in, and the tools.

## Logo

`assets/logo.svg` is the New Relic logo as packaged by [SVG Logos](https://github.com/gilbarbara/logos) (CC0). It is New Relic's trademark and is used only to name the connector.
