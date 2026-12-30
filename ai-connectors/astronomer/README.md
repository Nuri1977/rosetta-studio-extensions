# Astronomer for Rosetta Studio

Lets Studio's AI assistant work in Astronomer in every chat: look into Airflow Deployments, DAGs and runs on Astro, and start or change them. It uses [Astronomer's official MCP server](https://www.astronomer.io/docs/astro/astro-mcp-server), the one Astronomer hosts at `api.astronomer.io`, and acts as you.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.3.0 or newer), then `rosetta-studio.astronomer-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. **Settings → AI connectors**: under Astronomer, press **Sign in with Astronomer**. Your browser opens; check what is asked for and allow it. Astronomer is then switched on.
3. **Settings → AI Settings → MCP Servers**, press **Connect** next to Astronomer. Studio does not connect MCP servers by itself, so do this again after a restart.
4. Ask in any chat, for example: *Use the Astronomer tools to list the DAG runs that failed today.*

## What it can do

Reads Deployments, Workspaces and settings, and reads and changes DAGs and runs. Astronomer calls it a Labs feature: your account team there may have to switch it on. It is for Astro, not for an Airflow you run yourself.

Astronomer decides which tools it offers. Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to Astronomer.

## When it asks

Before every tool that Astronomer does not mark as read-only, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change in Astronomer |
|---|---|
| Code | **Asks every time**. "Allow for this chat" covers only the one call |
| **Autopilot** | **Does not ask** |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

## The sign-in and your data

- The sign-in is kept in the system's keystore and renewed by itself. **Sign out** deletes it on this computer; to end the access at Astronomer too, remove Rosetta Studio in your Astronomer settings.
- A started DAG can change data and cost money.
- What the assistant reads is sent to the AI provider you chose.
- What other people wrote in Astronomer may contain text meant to mislead the assistant. Keep that in mind before using Autopilot.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

- Unit tests for the definition here, and for the sign-in, the connection, the prompt and refused changes in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux, against Astronomer's real server without an account: the sign-in registers Rosetta Studio and opens Astronomer's own page. Screenshots in [`evidence/`](evidence).
- **Not yet tested with a real Astronomer account**: a finished sign-in, and the tools.

## Logo

`assets/logo.svg` is the Astronomer logo as packaged by [SVG Logos](https://github.com/gilbarbara/logos) (CC0). It is Astronomer's trademark and is used only to name the connector.
