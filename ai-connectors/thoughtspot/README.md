# ThoughtSpot for Rosetta Studio

Lets Studio's AI assistant ask questions about your data, and make charts and Liveboards from the answers in every chat. It uses [ThoughtSpot's official MCP server](https://developers.thoughtspot.com/docs/mcp-integration), the one ThoughtSpot hosts, and acts as you.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.7.0 or newer), then `rosetta-studio.thoughtspot-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. An administrator of your ThoughtSpot must first allow `agent.thoughtspot.app` in its security settings (CORS); see [ThoughtSpot's steps](https://developers.thoughtspot.com/docs/mcp-integration).
3. **Settings → AI connectors**: under ThoughtSpot, press **Sign in with ThoughtSpot**. Your browser opens; check what is asked for and allow it. ThoughtSpot is then switched on.
4. **Settings → AI Settings → MCP Servers**, press **Connect** next to ThoughtSpot. Studio does not connect MCP servers by itself, so do this again after a restart.
5. Ask in any chat, for example: *Use the ThoughtSpot tools to show sales by region this year.*

## What it can do

ThoughtSpot describes tools that find data sources, answer questions and make Liveboards. Your access rules in ThoughtSpot, such as row-level security, apply.

ThoughtSpot decides which tools it offers. Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to ThoughtSpot.

## When it asks

Before every tool that ThoughtSpot does not mark as read-only, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change in ThoughtSpot |
|---|---|
| Code | Asks every time. "Allow for this chat" covers only the one call |
| **Autopilot** | **Does not ask** |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

## The sign-in and your data

- The sign-in is kept in the system's keystore and renewed by itself. **Sign out** deletes it on this computer; to end the access at ThoughtSpot too, remove Rosetta Studio in your ThoughtSpot settings.
- What the assistant reads is sent to the AI provider you chose.
- What the assistant reads in ThoughtSpot may contain text meant to mislead the assistant. Keep that in mind before using Autopilot.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

- Unit tests for the definition here, and for the sign-in, the connection, the prompt and refused changes in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux, against ThoughtSpot's real server without an account: the sign-in registers Rosetta Studio and opens ThoughtSpot's own address. Screenshots in [`evidence/`](evidence).
- **Not yet tested with a real ThoughtSpot account**: a finished sign-in, and the tools.

## Logo

`assets/logo.png` is the ThoughtSpot logo from [ThoughtSpot's own MCP server repository](https://github.com/thoughtspot/mcp-server). It is ThoughtSpot's trademark and is used only to name the connector.
