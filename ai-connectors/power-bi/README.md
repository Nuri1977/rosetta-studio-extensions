# Power BI for Rosetta Studio

Lets Studio's AI assistant work in Power BI in every chat: ask questions about your Power BI semantic models. It uses [Power BI's official MCP server](https://learn.microsoft.com/en-us/power-bi/developer/mcp/remote-mcp-server-external-clients), the one Power BI hosts at `api.fabric.microsoft.com`, and acts as you.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.3.0 or newer), then `rosetta-studio.power-bi-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. Make an app in Power BI, once: a Power BI admin allows *Users can use the Power BI Model Context Protocol server endpoint (preview)* in the tenant settings. In Microsoft Entra, register an app with the redirect URI `http://localhost:47813/callback` under **Mobile and desktop applications**, and give it the delegated Power BI permissions. Microsoft's [guide](https://learn.microsoft.com/en-us/power-bi/developer/mcp/remote-mcp-server-external-clients) has the details. Then, in **Settings → AI connectors**, paste its client ID under Power BI and press **Sign in with Power BI**. Your browser opens; check what is asked for and allow it. Power BI is then switched on.
3. **Settings → AI Settings → MCP Servers**, press **Connect** next to Power BI. Studio does not connect MCP servers by itself, so do this again after a restart.
4. Ask in any chat, for example: *Use the Power BI tools to show sales by region from my sales model.*

## What it can do

The assistant looks at the structure of a semantic model and queries it, with what you may see. Microsoft calls this server a preview.

Power BI decides which tools it offers. Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to Power BI.

## When it asks

Before every tool that Power BI does not mark as read-only, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change in Power BI |
|---|---|
| Code | **Asks every time**. "Allow for this chat" covers only the one call |
| **Autopilot** | **Does not ask** |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

## The sign-in and your data

- The sign-in is kept in the system's keystore and renewed by itself. **Sign out** deletes it on this computer; to end the access at Power BI too, remove Rosetta Studio in your Power BI settings.
- What the assistant reads is sent to the AI provider you chose.
- What other people wrote in Power BI may contain text meant to mislead the assistant. Keep that in mind before using Autopilot.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

- Unit tests for the definition here, and for the sign-in, the connection, the prompt and refused changes in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux, against Power BI's real server without an account: the sign-in opens the browser, with a made-up client ID. Outside the app, the core's own check showed that a wrong token is refused. Screenshots in [`evidence/`](evidence).
- **Not yet tested with a real Power BI account**: a finished sign-in, and the tools.

## Logo

`assets/logo.svg` is the Power BI logo as packaged by [SVG Logos](https://github.com/gilbarbara/logos) (CC0). It is Microsoft's trademark and is used only to name the connector.
