# Webflow for Rosetta Studio

Lets Studio's AI assistant work in Webflow in every chat: read and change Webflow sites, pages, styles and CMS content. It uses [Webflow's official MCP server](https://github.com/webflow/mcp-server), the one Webflow hosts at `mcp.webflow.com`, and acts as you.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.3.0 or newer), then `rosetta-studio.webflow-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. **Settings → AI connectors**: under Webflow, press **Sign in with Webflow**. Your browser opens; check what is asked for and allow it. Webflow is then switched on.
3. **Settings → AI Settings → MCP Servers**, press **Connect** next to Webflow. Studio does not connect MCP servers by itself, so do this again after a restart.
4. Ask in any chat, for example: *Use the Webflow tools to list my sites.*

## What it can do

On its sign-in page Webflow says what it allows, among others creating and changing visual elements. You choose there which sites it may use.

Webflow decides which tools it offers. Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to Webflow.

## When it asks

Before every tool that Webflow does not mark as read-only, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change in Webflow |
|---|---|
| Code | **Asks every time**. "Allow for this chat" covers only the one call |
| **Autopilot** | **Does not ask** |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

## The sign-in and your data

- The sign-in is kept in the system's keystore and renewed by itself. **Sign out** deletes it on this computer; to end the access at Webflow too, remove Rosetta Studio in your Webflow settings.
- Publishing changes a live website at once.
- What the assistant reads is sent to the AI provider you chose.
- What other people wrote in Webflow may contain text meant to mislead the assistant. Keep that in mind before using Autopilot.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

- Unit tests for the definition here, and for the sign-in, the connection, the prompt and refused changes in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux, against Webflow's real server without an account: the sign-in registers Rosetta Studio and opens Webflow's own page. Screenshots in [`evidence/`](evidence).
- **Not yet tested with a real Webflow account**: a finished sign-in, and the tools.

## Logo

`assets/logo.svg` is the Webflow logo as packaged by [Simple Icons](https://simpleicons.org) (CC0). It is Webflow's trademark and is used only to name the connector.
