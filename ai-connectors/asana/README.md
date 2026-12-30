# Asana for Rosetta Studio

Lets Studio's AI assistant work in Asana in every chat: search, read, create and update tasks and projects in Asana. It uses [Asana's official MCP server](https://developers.asana.com/docs/using-asanas-mcp-server), the one Asana hosts at `mcp.asana.com`, and acts as you.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.3.0 or newer), then `rosetta-studio.asana-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. Make an app in Asana, once: in the [developer console](https://app.asana.com/0/my-apps), create an app for the MCP server and add the redirect URL `http://localhost:47813/callback`, exactly like that. Asana's [guide](https://developers.asana.com/docs/using-asanas-mcp-server) has the details. Then, in **Settings → AI connectors**, paste its client ID and client secret under Asana and press **Sign in with Asana**. Your browser opens; check what is asked for and allow it. Asana is then switched on.
3. **Settings → AI Settings → MCP Servers**, press **Connect** next to Asana. Studio does not connect MCP servers by itself, so do this again after a restart.
4. Ask in any chat, for example: *Use the Asana tools to list my tasks for this week.*

## What it can do

Asana decides which tools there are. The assistant reaches what you can reach.

Asana decides which tools it offers. Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to Asana.

## When it asks

Before every tool that Asana does not mark as read-only, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change in Asana |
|---|---|
| Code | **Asks every time**. "Allow for this chat" covers only the one call |
| **Autopilot** | **Does not ask** |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

## The sign-in and your data

- The sign-in is kept in the system's keystore and renewed by itself. **Sign out** deletes it on this computer; to end the access at Asana too, remove Rosetta Studio in your Asana settings.
- What the assistant reads is sent to the AI provider you chose.
- What other people wrote in Asana may contain text meant to mislead the assistant. Keep that in mind before using Autopilot.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

- Unit tests for the definition here, and for the sign-in, the connection, the prompt and refused changes in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux, against Asana's real server without an account: the sign-in opens the browser, with a made-up client ID. Outside the app, the core's own check showed that a wrong token is refused. Screenshots in [`evidence/`](evidence).
- **Not yet tested with a real Asana account**: a finished sign-in, and the tools.

## Logo

`assets/logo.svg` is the Asana logo as packaged by [SVG Logos](https://github.com/gilbarbara/logos) (CC0). It is Asana's trademark and is used only to name the connector.
