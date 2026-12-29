# Microsoft 365 for Rosetta Studio

Lets Studio's AI assistant work in Microsoft 365 in every chat: find and work with Outlook mail and calendar, Teams messages and OneDrive files, through Microsoft's Work IQ. It uses [Microsoft 365's official MCP server](https://learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/work-iq/mcp/overview), the one Microsoft 365 hosts at `workiq.svc.cloud.microsoft`, and acts as you.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.3.0 or newer), then `rosetta-studio.microsoft-365-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. Make an app in Microsoft 365, once: in Microsoft Entra, register an app with the redirect URI `http://localhost:47813/callback` under **Mobile and desktop applications**. Under **API permissions**, add the delegated permission `WorkIQAgent.Ask` of Work IQ (application ID `fdcc1f02-fc51-4226-8753-f668596af7f7`), and let an admin grant consent. Then, in **Settings → AI connectors**, paste its client ID under Microsoft 365 and press **Sign in with Microsoft 365**. Your browser opens; check what is asked for and allow it. Microsoft 365 is then switched on.
3. **Settings → AI Settings → MCP Servers**, press **Connect** next to Microsoft 365. Studio does not connect MCP servers by itself, so do this again after a restart.
4. Ask in any chat, for example: *Use the Microsoft 365 tools to sum up the mails I got today.*

## What it can do

One server for Outlook, Teams, OneDrive and SharePoint, with what you can reach yourself. It is for work or school accounts only.

Microsoft 365 decides which tools it offers. Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to Microsoft 365.

## When it asks

Before every tool that Microsoft 365 does not mark as read-only, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change in Microsoft 365 |
|---|---|
| Code | **Asks every time**. "Allow for this chat" covers only the one call |
| **Autopilot** | **Does not ask** |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

## The sign-in and your data

- The sign-in is kept in the system's keystore and renewed by itself. **Sign out** deletes it on this computer; to end the access at Microsoft 365 too, remove Rosetta Studio in your Microsoft 365 settings.
- **Microsoft bills Work IQ by use**, or it comes with a Microsoft 365 Copilot license. Ask your admin first.
- What the assistant reads is sent to the AI provider you chose.
- What other people wrote in Microsoft 365 may contain text meant to mislead the assistant. Keep that in mind before using Autopilot.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

- Unit tests for the definition here, and for the sign-in, the connection, the prompt and refused changes in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux, against Microsoft 365's real server without an account: the sign-in opens the browser, with a made-up client ID. Outside the app, the core's own check showed that a wrong token is refused. Screenshots in [`evidence/`](evidence).
- **Not yet tested with a real Microsoft 365 account**: a finished sign-in, and the tools.

## Logo

`assets/logo.svg` is the Microsoft logo as packaged by [SVG Logos](https://github.com/gilbarbara/logos) (CC0). It is Microsoft's trademark and is used only to name the connector.
