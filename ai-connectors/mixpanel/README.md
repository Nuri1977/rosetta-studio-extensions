# Mixpanel for Rosetta Studio

Lets Studio's AI assistant work in Mixpanel in every chat: ask about product analytics in Mixpanel, and create or change reports, dashboards and more. It uses [Mixpanel's official MCP server](https://docs.mixpanel.com/docs/mcp), the one Mixpanel hosts at `mcp.mixpanel.com`, and acts as you.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.3.0 or newer), then `rosetta-studio.mixpanel-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. **Settings → AI connectors**: under Mixpanel, check the address, then press **Sign in with Mixpanel**. This is for the US. For the EU it is https://mcp-eu.mixpanel.com/mcp, for India https://mcp-in.mixpanel.com/mcp. Your browser opens; check what is asked for and allow it. Mixpanel is then switched on.
3. **Settings → AI Settings → MCP Servers**, press **Connect** next to Mixpanel. Studio does not connect MCP servers by itself, so do this again after a restart.
4. Ask in any chat, for example: *Use the Mixpanel tools to show how signups went last week.*

## What it can do

The sign-in asks for projects, events, funnels, retention, cohorts, alerts and more. The assistant reaches what you can reach.

Mixpanel decides which tools it offers. Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to Mixpanel.

## When it asks

Before every tool that Mixpanel does not mark as read-only, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change in Mixpanel |
|---|---|
| Code | **Asks every time**. "Allow for this chat" covers only the one call |
| **Autopilot** | **Does not ask** |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

## The sign-in and your data

- The sign-in is kept in the system's keystore and renewed by itself. **Sign out** deletes it on this computer; to end the access at Mixpanel too, remove Rosetta Studio in your Mixpanel settings.
- After a change of the address, the saved sign-in is forgotten: sign in again.
- What the assistant reads is sent to the AI provider you chose.
- What other people wrote in Mixpanel may contain text meant to mislead the assistant. Keep that in mind before using Autopilot.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

- Unit tests for the definition here, and for the sign-in, the connection, the prompt and refused changes in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux, against Mixpanel's real server without an account: the sign-in registers Rosetta Studio and opens Mixpanel's own page. Screenshots in [`evidence/`](evidence).
- **Not yet tested with a real Mixpanel account**: a finished sign-in, and the tools.

## Logo

`assets/logo.svg` is the Mixpanel logo as packaged by [Simple Icons](https://simpleicons.org) (CC0). It is Mixpanel's trademark and is used only to name the connector.
