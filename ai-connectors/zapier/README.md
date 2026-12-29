# Zapier for Rosetta Studio

Lets Studio's AI assistant work in Zapier in every chat: use the actions you choose in Zapier, across the apps connected there. It uses [Zapier's official MCP server](https://docs.zapier.com/mcp/clients), the one Zapier hosts at `mcp.zapier.com`, and acts as you.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.3.0 or newer), then `rosetta-studio.zapier-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. **Settings → AI connectors**: under Zapier, press **Sign in with Zapier**. Your browser opens; check what is asked for and allow it. Zapier is then switched on.

   Or paste a [Zapier connection token](https://mcp.zapier.com) instead, press **Save** and switch Zapier on. Zapier shows it when you add a server for another client.
3. **Settings → AI Settings → MCP Servers**, press **Connect** next to Zapier. Studio does not connect MCP servers by itself, so do this again after a restart.
4. Ask in any chat, for example: *Use the Zapier tools to list the actions I have.*

## What it can do

You choose the apps and actions at [mcp.zapier.com](https://mcp.zapier.com); the assistant gets no others. An action can cost tasks of your Zapier plan.

Zapier decides which tools it offers. Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to Zapier.

## When it asks

Before every tool that Zapier does not mark as read-only, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change in Zapier |
|---|---|
| Code | **Asks every time**. "Allow for this chat" covers only the one call |
| **Autopilot** | **Does not ask** |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

## The sign-in and your data

- The sign-in is kept in the system's keystore and renewed by itself. **Sign out** deletes it on this computer; to end the access at Zapier too, remove Rosetta Studio in your Zapier settings.
- Zapier describes its browser sign-in for the apps on its list, and Rosetta Studio is not on it. If the sign-in is refused, use the connection token.
- What the assistant reads is sent to the AI provider you chose.
- What other people wrote in Zapier may contain text meant to mislead the assistant. Keep that in mind before using Autopilot.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

- Unit tests for the definition here, and for the sign-in, the connection, the prompt and refused changes in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux, against Zapier's real server without an account: the sign-in registers Rosetta Studio and Zapier accepts the request and sends the browser on to its login, which could not be opened on that machine, and a wrong key is refused. Screenshots in [`evidence/`](evidence).
- **Not yet tested with a real Zapier account**: a finished sign-in, and the tools.

## Logo

`assets/logo.svg` is the Zapier logo as packaged by [SVG Logos](https://github.com/gilbarbara/logos) (CC0). It is Zapier's trademark and is used only to name the connector.
