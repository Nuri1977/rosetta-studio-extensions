# Neon for Rosetta Studio

Lets Studio's AI assistant work in Neon in every chat: manage Neon Postgres projects and branches, look at schemas and run SQL. It uses [Neon's official MCP server](https://github.com/neondatabase/mcp-server-neon), the one Neon hosts at `mcp.neon.tech`, and acts as you.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.3.0 or newer), then `rosetta-studio.neon-assistant-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. **Settings → AI connectors**: under Neon, press **Sign in with Neon**. Your browser opens; check what is asked for and allow it. Neon is then switched on.

   Or paste a [Neon API key](https://console.neon.tech/app/settings?modal=create_api_key) instead, press **Save** and switch Neon on. An organization's key limits the assistant to the projects of that organization.
3. **Settings → AI Settings → MCP Servers**, press **Connect** next to Neon. Studio does not connect MCP servers by itself, so do this again after a restart.
4. Ask in any chat, for example: *Use the Neon tools to list my projects.*

## What it can do

Among others: list, create and delete projects and branches, compare schemas, make and restore snapshots, and run SQL that reads or writes. On the sign-in page you can turn writing off, or allow only one project.

Neon decides which tools it offers. Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to Neon.

## When it asks

Before every tool that Neon does not mark as read-only, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change in Neon |
|---|---|
| Code | **Asks every time**. "Allow for this chat" covers only the one call, because the next SQL can do something else |
| **Autopilot** | **Does not ask** |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

## The sign-in and your data

- The sign-in is kept in the system's keystore and renewed by itself. **Sign out** deletes it on this computer; to end the access at Neon too, remove Rosetta Studio in your Neon settings.
- Some tools can return passwords, such as the one for the connection string, and what a tool returns goes to your AI provider. Choose **No secrets** on the sign-in page to prevent that.
- What the assistant reads is sent to the AI provider you chose.
- What other people wrote in Neon may contain text meant to mislead the assistant. Keep that in mind before using Autopilot.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

- Unit tests for the definition here, and for the sign-in, the connection, the prompt and refused changes in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux, against Neon's real server without an account: the sign-in registers Rosetta Studio and opens Neon's own page, and a wrong key is refused. Screenshots in [`evidence/`](evidence).
- **Not yet tested with a real Neon account**: a finished sign-in, and the tools.

## Logo

`assets/logo.svg` is the Neon logo as packaged by [SVG Logos](https://github.com/gilbarbara/logos) (CC0). It is Neon's trademark and is used only to name the connector.
