# n8n for Rosetta Studio

Lets Studio's AI assistant work in n8n in every chat: find, build, run and check workflows, and work with data tables. It uses [the official MCP server built into n8n](https://docs.n8n.io/connect/connect-to-n8n-mcp-server), on n8n Cloud or on an n8n you run yourself, and acts as you.

To load data from n8n into a database, use the separate [n8n source for Inlet](../../inlet/source-n8n).

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.6.1 or newer), then `rosetta-studio.n8n-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. In n8n, as its owner or an admin: **Settings → Instance-level MCP**, switch it on, and copy your access token. The assistant can open and run only the workflows you switch on there; of the others it sees a preview, such as the name.
3. **Settings → AI connectors** in Studio: under n8n, put in the address of your n8n with `/mcp-server/http` at the end, and the token. Press **Save** and switch it on.
4. **Settings → AI Settings → MCP Servers**, press **Connect** next to n8n. Studio does not connect MCP servers by itself, so do this again after a restart.
5. Ask in any chat, for example: *Use the n8n tools to list my workflows.*

## What it can do

n8n decides which tools it offers; version 3.7.6 has 71. Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to n8n.

## When it asks

Before every tool that n8n does not mark as read-only, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change in n8n |
|---|---|
| Code | **Asks every time**. "Allow for this chat" covers only the one call |
| **Autopilot** | **Does not ask** |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

A workflow that the assistant runs does whatever it was built to do, such as sending mail. Studio's prompt shows what the tool is given, not the workflow's steps.

## The token and your data

- The token is kept in the system's keystore. **Remove key** deletes it on this computer; to end the access at n8n too, make a new token there.
- An `http://` address is accepted only for this computer; any other needs `https://`.
- What the assistant reads is sent to the AI provider you chose.
- What workflows and their runs contain may include text meant to mislead the assistant. Keep that in mind before using Autopilot.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

- Unit tests for the definition here, and for the connection, the prompt and refused changes in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux, against **n8n 3.7.6 in Docker** and with core 0.6.1: switched on with a token, its tools listed, workflows found, a new data table refused with Deny (nothing was made) and one made with Allow. Checked in n8n. Screenshots in [`evidence/`](evidence).
- **Not yet tested**: n8n Cloud, and building or running a workflow.

## Logo

`assets/logo.svg` is the n8n logo as packaged by [SVG Logos](https://github.com/gilbarbara/logos) (CC0). It is n8n's trademark and is used only to name the connector.
