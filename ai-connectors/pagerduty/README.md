# PagerDuty for Rosetta Studio

Lets Studio's AI assistant look into incidents, services, schedules and who is on call, and act on incidents in every chat. It uses [PagerDuty's official MCP server](https://support.pagerduty.com/main/docs/pagerduty-mcp-server), the one PagerDuty hosts, and acts as you.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.6.1 or newer), then `rosetta-studio.pagerduty-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. **Settings → AI connectors**: under PagerDuty, check the address. An account in the EU region uses https://mcp.eu.pagerduty.com/mcp.

   Then paste the token, press **Save** and switch PagerDuty on. In PagerDuty: your profile, User Settings, Create API User Token.
3. **Settings → AI Settings → MCP Servers**, press **Connect** next to PagerDuty. Studio does not connect MCP servers by itself, so do this again after a restart.
4. Ask in any chat, for example: *Use the PagerDuty tools to show who is on call now.*

## What it can do

PagerDuty describes tools for incidents, services, schedules, on-call shifts and more. The token can do whatever you can do in PagerDuty.

PagerDuty decides which tools it offers. Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to PagerDuty.

## When it asks

Before every tool that PagerDuty does not mark as read-only, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change in PagerDuty |
|---|---|
| Code | Asks every time. "Allow for this chat" covers only the one call |
| **Autopilot** | **Does not ask** |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

## The token and your data

- The token is kept in the system's keystore. **Remove key** deletes it on this computer; to end the access at PagerDuty too, delete the token there.
- What the assistant reads is sent to the AI provider you chose.
- What the assistant reads in PagerDuty may contain text meant to mislead the assistant. Keep that in mind before using Autopilot.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

- Unit tests for the definition here, and for the sign-in, the connection, the prompt and refused changes in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux, against PagerDuty's real server without an account: a wrong token is refused with the reason. Screenshots in [`evidence/`](evidence).
- **Not yet tested with a real PagerDuty account**: the tools.

## Logo

`assets/logo.svg` is the PagerDuty logo as packaged by [SVG Logos](https://github.com/gilbarbara/logos) (CC0). It is PagerDuty's trademark and is used only to name the connector.
