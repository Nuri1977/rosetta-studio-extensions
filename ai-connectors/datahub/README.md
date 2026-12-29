# DataHub for Rosetta Studio

Lets Studio's AI assistant work in DataHub in every chat: search the DataHub catalog, and look at tables, lineage, owners and queries. It uses [DataHub's official MCP server](https://docs.datahub.com/docs/features/feature-guides/mcp), the one of your own DataHub, and acts as you.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.3.0 or newer), then `rosetta-studio.datahub-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. **Settings → AI connectors**: under DataHub, fill in the address, then press **Sign in with DataHub**. For DataHub Cloud it is https://YOUR-NAME.acryl.io/mcp, or https://YOUR-NAME.acryl.io/integrations/ai/mcp on older versions. For your own DataHub, 1.10 or newer, it is its address with `/mcp` at the end, starting with https; paste an access token there instead of signing in with the browser. Your browser opens; check what is asked for and allow it. DataHub is then switched on.

   Or paste a [DataHub access token](https://docs.datahub.com/docs/features/feature-guides/mcp) instead, press **Save** and switch DataHub on. The browser sign-in needs DataHub Cloud 1.0.2 or newer; a token also works on older ones. Make it in DataHub under Settings, Access Tokens.
3. **Settings → AI Settings → MCP Servers**, press **Connect** next to DataHub. Studio does not connect MCP servers by itself, so do this again after a restart.
4. Ask in any chat, for example: *Use the DataHub tools to find the table with orders and show what depends on it.*

## What it can do

DataHub decides by its version and settings which tools there are. The assistant reaches what you can reach.

DataHub decides which tools it offers. Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to DataHub.

## When it asks

Before every tool that DataHub does not mark as read-only, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change in DataHub |
|---|---|
| Code | **Asks every time**. "Allow for this chat" covers only the one call |
| **Autopilot** | **Does not ask** |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

## The sign-in and your data

- The sign-in is kept in the system's keystore and renewed by itself. **Sign out** deletes it on this computer; to end the access at DataHub too, remove Rosetta Studio in your DataHub settings.
- After a change of the address, the saved sign-in is forgotten: sign in again.
- What the assistant reads is sent to the AI provider you chose.
- What other people wrote in DataHub may contain text meant to mislead the assistant. Keep that in mind before using Autopilot.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

- Unit tests for the definition here, and for the sign-in, the connection, the prompt and refused changes in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux, against a real DataHub 1.10.0 from its official Docker images: a wrong token is refused, then with an access token the list of tools, finding a dataset, Deny (nothing was made) and Allow (it made a tag, also checked in DataHub itself). Screenshots in [`evidence/`](evidence).
- **Not yet tested**: the browser sign-in, which only DataHub Cloud has.

## Logo

`assets/logo.svg` is the DataHub logo from [DataHub's own repository](https://github.com/datahub-project/datahub) (Apache-2.0). It is DataHub's trademark and is used only to name the connector.
