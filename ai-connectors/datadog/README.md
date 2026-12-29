# Datadog for Rosetta Studio

Lets Studio's AI assistant work in Datadog in every chat: look into logs, metrics, traces, monitors and incidents in Datadog. It uses [Datadog's official MCP server](https://docs.datadoghq.com/mcp_server/), the one Datadog hosts at `mcp.datadoghq.com`, and acts as you.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.3.0 or newer), then `rosetta-studio.datadog-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. **Settings → AI connectors**: under Datadog, check the address (This is for US1. Other sites have their own, such as https://mcp.datadoghq.eu/v1/mcp for EU1), then press **Sign in with Datadog**. Your browser opens; check what is asked for and allow it. Datadog is then switched on.
3. **Settings → AI Settings → MCP Servers**, press **Connect** next to Datadog. Studio does not connect MCP servers by itself, so do this again after a restart.
4. Ask in any chat, for example: *Use the Datadog tools to show the monitors that are alerting.*

## What it can do

Datadog decides by your role which tools there are. More of them can be switched on in the address, for example with `?toolsets=all`.

Datadog decides which tools it offers. Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to Datadog.

## When it asks

Before every tool that Datadog does not mark as read-only, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change in Datadog |
|---|---|
| Code | **Asks every time**. "Allow for this chat" covers only the one call |
| **Autopilot** | **Does not ask** |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

## The sign-in and your data

- The sign-in is kept in the system's keystore and renewed by itself. **Sign out** deletes it on this computer; to end the access at Datadog too, remove Rosetta Studio in your Datadog settings.
- After a change of the address, the saved sign-in is forgotten: sign in again.
- Logs can hold personal data or secrets.
- What the assistant reads is sent to the AI provider you chose.
- What other people wrote in Datadog may contain text meant to mislead the assistant. Keep that in mind before using Autopilot.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

- Unit tests for the definition here, and for the sign-in, the connection, the prompt and refused changes in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux, against Datadog's real server without an account: the sign-in registers Rosetta Studio and opens Datadog's own page. Screenshots in [`evidence/`](evidence).
- **Not yet tested with a real Datadog account**: a finished sign-in, and the tools.

## Logo

`assets/logo.svg` is the Datadog logo as packaged by [SVG Logos](https://github.com/gilbarbara/logos) (CC0). It is Datadog's trademark and is used only to name the connector.
