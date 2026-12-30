# Salesforce for Rosetta Studio

Lets Studio's AI assistant work in Salesforce in every chat: search, read, create and update records in Salesforce. It uses [Salesforce's official MCP server](https://developer.salesforce.com/docs/platform/hosted-mcp-servers/guide), the one Salesforce hosts at `api.salesforce.com`, and acts as you.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.3.0 or newer), then `rosetta-studio.salesforce-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. Make an app in Salesforce, once: an admin activates the server under **Setup → API Catalog → MCP Servers**, then creates an [External Client App](https://developer.salesforce.com/docs/platform/hosted-mcp-servers/guide/create-external-client-app.html) with the callback URL `http://localhost:47813/callback`, exactly like that, the scopes `mcp_api` and `refresh_token`, and PKCE, without asking for the secret. Its consumer key is the client ID. A sandbox signs in at another address, which this version does not support. Then, in **Settings → AI connectors**, paste its client ID under Salesforce and check the address, then press **Sign in with Salesforce**. Put sobject-reads in place of sobject-all to only read. A sandbox has /sandbox before /platform/sobject-all. Your browser opens; check what is asked for and allow it. Salesforce is then switched on.
3. **Settings → AI Settings → MCP Servers**, press **Connect** next to Salesforce. Studio does not connect MCP servers by itself, so do this again after a restart.
4. Ask in any chat, for example: *Use the Salesforce tools to show my open opportunities.*

## What it can do

The address decides what the assistant may do: with `sobject-all` everything you can do yourself, with `sobject-reads` in its place only reading.

Salesforce decides which tools it offers. Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to Salesforce.

## When it asks

Before every tool that Salesforce does not mark as read-only, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change in Salesforce |
|---|---|
| Code | **Asks every time**. "Allow for this chat" covers only the one call |
| **Autopilot** | **Does not ask** |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

## The sign-in and your data

- The sign-in is kept in the system's keystore and renewed by itself. **Sign out** deletes it on this computer; to end the access at Salesforce too, remove Rosetta Studio in your Salesforce settings.
- After a change of the address, the saved sign-in is forgotten: sign in again.
- Records hold personal data of your customers.
- What the assistant reads is sent to the AI provider you chose.
- What other people wrote in Salesforce may contain text meant to mislead the assistant. Keep that in mind before using Autopilot.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

- Unit tests for the definition here, and for the sign-in, the connection, the prompt and refused changes in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux, against Salesforce's real server without an account: the sign-in opens the browser, with a made-up client ID. Outside the app, the core's own check showed that a wrong token is refused. Screenshots in [`evidence/`](evidence).
- **Not yet tested with a real Salesforce account**: a finished sign-in, and the tools.

## Logo

`assets/logo.svg` is the Salesforce logo as packaged by [SVG Logos](https://github.com/gilbarbara/logos) (CC0). It is Salesforce's trademark and is used only to name the connector.
