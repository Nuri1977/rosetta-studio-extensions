# Monte Carlo for Rosetta Studio

Lets Studio's AI assistant look into data quality alerts, monitors, tables and lineage in every chat. It uses [Monte Carlo's official MCP server](https://docs.getmontecarlo.com/docs/mcp-server), the one Monte Carlo hosts, and acts as you.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.6.1 or newer), then `rosetta-studio.monte-carlo-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. **Settings → AI connectors**: under Monte Carlo, press **Sign in with Monte Carlo**. Your browser opens; check what is asked for and allow it. Monte Carlo is then switched on.
3. **Settings → AI Settings → MCP Servers**, press **Connect** next to Monte Carlo. Studio does not connect MCP servers by itself, so do this again after a restart.
4. Ask in any chat, for example: *Use the Monte Carlo tools to list this week's alerts.*

## What it can do

What the assistant may do follows your role in Monte Carlo; the role Viewer can only read.

Monte Carlo decides which tools it offers. Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to Monte Carlo.

## When it asks

Before every tool that Monte Carlo does not mark as read-only, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change in Monte Carlo |
|---|---|
| Code | Asks every time. "Allow for this chat" covers only the one call |
| **Autopilot** | **Does not ask** |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

## The sign-in and your data

- The sign-in is kept in the system's keystore and renewed by itself. **Sign out** deletes it on this computer; to end the access at Monte Carlo too, remove Rosetta Studio in your Monte Carlo settings.
- What the assistant reads is sent to the AI provider you chose.
- What the assistant reads in Monte Carlo may contain text meant to mislead the assistant. Keep that in mind before using Autopilot.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

- Unit tests for the definition here, and for the sign-in, the connection, the prompt and refused changes in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux, against Monte Carlo's real server without an account: the sign-in registers Rosetta Studio and opens Monte Carlo's own address. Screenshots in [`evidence/`](evidence).
- **Not yet tested with a real Monte Carlo account**: a finished sign-in, and the tools.

## Logo

`assets/logo.png` is the Monte Carlo logo from [Monte Carlo's own documentation](https://docs.getmontecarlo.com). It is Monte Carlo's trademark and is used only to name the connector.
