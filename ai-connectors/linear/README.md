# Linear for Rosetta Studio

Lets Studio's AI assistant work in Linear in every chat: find, create and update issues, projects and comments in Linear. It uses [Linear's official MCP server](https://linear.app/docs/mcp), the one Linear hosts at `mcp.linear.app`, and acts as you.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.3.0 or newer), then `rosetta-studio.linear-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. **Settings → AI connectors**: under Linear, press **Sign in with Linear**. Your browser opens; check what is asked for and allow it. Linear is then switched on.

   Or paste a [Linear API key](https://linear.app/settings/account/security) instead, press **Save** and switch Linear on. Create a personal API key in Linear, under Settings, Security & access.
3. **Settings → AI Settings → MCP Servers**, press **Connect** next to Linear. Studio does not connect MCP servers by itself, so do this again after a restart.
4. Ask in any chat, for example: *Use the Linear tools to list my open issues.*

## What it can do

Linear describes its tools as finding, creating and updating things such as issues, projects and comments. On its sign-in page you can choose read-only access, or only some of your teams.

Linear decides which tools it offers. Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to Linear.

## When it asks

Before every tool that Linear does not mark as read-only, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change in Linear |
|---|---|
| Code | Asks. "Allow for this chat" covers the same tool on the same item; a new item asks every time |
| **Autopilot** | **Does not ask** |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

## The sign-in and your data

- The sign-in is kept in the system's keystore and renewed by itself. **Sign out** deletes it on this computer; to end the access at Linear too, remove Rosetta Studio in your Linear settings.
- What the assistant reads is sent to the AI provider you chose.
- What other people wrote in Linear may contain text meant to mislead the assistant. Keep that in mind before using Autopilot.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

- Unit tests for the definition here, and for the sign-in, the connection, the prompt and refused changes in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux, against Linear's real server without an account: the sign-in registers Rosetta Studio and opens Linear's own page, and a wrong key is refused. Screenshots in [`evidence/`](evidence).
- **Not yet tested with a real Linear account**: a finished sign-in, and the tools.

## Logo

`assets/logo.svg` is the Linear logo as packaged by [SVG Logos](https://github.com/gilbarbara/logos) (CC0). It is Linear's trademark and is used only to name the connector.
