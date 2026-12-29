# HubSpot for Rosetta Studio

Lets Studio's AI assistant work in HubSpot in every chat: search and read contacts, companies, deals and other records in HubSpot, and create or change them. It uses [HubSpot's official MCP server](https://developers.hubspot.com/mcp), the one HubSpot hosts at `mcp.hubspot.com`, and acts as you.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.3.0 or newer), then `rosetta-studio.hubspot-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. Make an app in HubSpot, once: under **Development → MCP Auth Apps**, press **Create MCP auth app**, give it a name and the redirect URL `http://localhost:47813/callback`, exactly like that. Then, in **Settings → AI connectors**, paste its client ID and client secret under HubSpot and press **Sign in with HubSpot**. Your browser opens; check what is asked for and allow it. HubSpot is then switched on.
3. **Settings → AI Settings → MCP Servers**, press **Connect** next to HubSpot. Studio does not connect MCP servers by itself, so do this again after a restart.
4. Ask in any chat, for example: *Use the HubSpot tools to list my newest deals.*

## What it can do

HubSpot decides which tools there are, by your account and what your user may do.

HubSpot decides which tools it offers. Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to HubSpot.

## When it asks

Before every tool that HubSpot does not mark as read-only, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change in HubSpot |
|---|---|
| Code | **Asks every time**. "Allow for this chat" covers only the one call |
| **Autopilot** | **Does not ask** |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

## The sign-in and your data

- The sign-in is kept in the system's keystore and renewed by itself. **Sign out** deletes it on this computer; to end the access at HubSpot too, remove Rosetta Studio in your HubSpot settings.
- Records hold personal data of your customers.
- What the assistant reads is sent to the AI provider you chose.
- What other people wrote in HubSpot may contain text meant to mislead the assistant. Keep that in mind before using Autopilot.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

- Unit tests for the definition here, and for the sign-in, the connection, the prompt and refused changes in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux, against HubSpot's real server without an account: the sign-in opens the browser, with a made-up client ID. Outside the app, the core's own check showed that a wrong token is refused. Screenshots in [`evidence/`](evidence).
- **Not yet tested with a real HubSpot account**: a finished sign-in, and the tools.

## Logo

`assets/logo.svg` is the HubSpot logo as packaged by [Simple Icons](https://simpleicons.org) (CC0). It is HubSpot's trademark and is used only to name the connector.
