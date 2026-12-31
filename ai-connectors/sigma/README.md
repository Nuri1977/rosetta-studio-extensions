# Sigma for Rosetta Studio

Lets Studio's AI assistant find and query workbooks and data models in every chat. It uses [Sigma's official MCP server](https://help.sigmacomputing.com/docs/connect-to-the-sigma-mcp-server), the one Sigma hosts, and acts as you.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.6.1 or newer), then `rosetta-studio.sigma-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. Your Sigma account type needs the permission to use the Sigma MCP server with OAuth.
3. **Settings → AI connectors**: under Sigma, fill in the address and press **Save**. In Sigma: your initials, Profile, Integrations. Copy the Sigma MCP URL; it differs by region, for example https://aws-api.sigmacomputing.com/mcp/v2.

   Then press **Sign in with Sigma**. Your browser opens; check what is asked for and allow it. Sigma is then switched on.
4. **Settings → AI Settings → MCP Servers**, press **Connect** next to Sigma. Studio does not connect MCP servers by itself, so do this again after a restart.
5. Ask in any chat, for example: *Use the Sigma tools to find the sales workbook and sum it up.*

## What it can do

The tools follow your permissions in Sigma. Queries run in your data warehouse and can cost money there.

Sigma decides which tools it offers. Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to Sigma.

## When it asks

Before every tool that Sigma does not mark as read-only, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change in Sigma |
|---|---|
| Code | Asks every time. "Allow for this chat" covers only the one call |
| **Autopilot** | **Does not ask** |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

## The sign-in and your data

- The sign-in is kept in the system's keystore and renewed by itself. **Sign out** deletes it on this computer; to end the access at Sigma too, remove Rosetta Studio in your Sigma settings.
- What the assistant reads is sent to the AI provider you chose.
- What the assistant reads in Sigma may contain text meant to mislead the assistant. Keep that in mind before using Autopilot.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

- Unit tests for the definition here, and for the sign-in, the connection, the prompt and refused changes in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux, against Sigma's real server without an account: the sign-in registers Rosetta Studio and opens Sigma's own address. Screenshots in [`evidence/`](evidence).
- **Not yet tested with a real Sigma account**: a finished sign-in, and the tools.

## Logo

`assets/logo.png` is the Sigma logo from [Sigma's own documentation](https://help.sigmacomputing.com). It is Sigma's trademark and is used only to name the connector.
