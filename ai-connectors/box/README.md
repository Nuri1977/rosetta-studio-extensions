# Box for Rosetta Studio

Lets Studio's AI assistant work in Box in every chat: search and read files in Box, ask about them, and create or change files and folders. It uses [Box's official MCP server](https://developer.box.com/guides/box-mcp/remote), the one Box hosts at `mcp.box.com`, and acts as you.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.3.0 or newer), then `rosetta-studio.box-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. Make an app in Box, once: a Box admin opens the Box MCP server under **Integrations** in the Admin Console, adds **integration credentials** with the redirect URI `http://localhost:47813/callback`, exactly like that, and chooses the scopes. Box's [guide](https://developer.box.com/guides/box-mcp/remote) has the details. Then, in **Settings → AI connectors**, paste its client ID and client secret under Box and press **Sign in with Box**. Your browser opens; check what is asked for and allow it. Box is then switched on.
3. **Settings → AI Settings → MCP Servers**, press **Connect** next to Box. Studio does not connect MCP servers by itself, so do this again after a restart.
4. Ask in any chat, for example: *Use the Box tools to find the contract we signed last month.*

## What it can do

The scopes chosen for the integration in Box set the most it may do, and it reaches only what you can reach.

Box decides which tools it offers. Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to Box.

## When it asks

Before every tool that Box does not mark as read-only, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change in Box |
|---|---|
| Code | **Asks every time**. "Allow for this chat" covers only the one call |
| **Autopilot** | **Does not ask** |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

## The sign-in and your data

- The sign-in is kept in the system's keystore and renewed by itself. **Sign out** deletes it on this computer; to end the access at Box too, remove Rosetta Studio in your Box settings.
- What the assistant reads is sent to the AI provider you chose.
- What other people wrote in Box may contain text meant to mislead the assistant. Keep that in mind before using Autopilot.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

- Unit tests for the definition here, and for the sign-in, the connection, the prompt and refused changes in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux, against Box's real server without an account: the sign-in opens the browser, with a made-up client ID. Outside the app, the core's own check showed that a wrong token is refused. Screenshots in [`evidence/`](evidence).
- **Not yet tested with a real Box account**: a finished sign-in, and the tools.

## Logo

`assets/logo.svg` is the Box logo as packaged by [SVG Logos](https://github.com/gilbarbara/logos) (CC0). It is Box's trademark and is used only to name the connector.
