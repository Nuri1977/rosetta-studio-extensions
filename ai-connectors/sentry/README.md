# Sentry for Rosetta Studio

Lets Studio's AI assistant work in Sentry in every chat: look into errors and performance in Sentry, and update issues, projects and alerts. It uses [Sentry's official MCP server](https://github.com/getsentry/sentry-mcp), the one Sentry hosts at `mcp.sentry.dev`, and acts as you.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.3.0 or newer), then `rosetta-studio.sentry-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. **Settings → AI connectors**: under Sentry, press **Sign in with Sentry**. Your browser opens; check what is asked for and allow it. Sentry is then switched on.
3. **Settings → AI Settings → MCP Servers**, press **Connect** next to Sentry. Studio does not connect MCP servers by itself, so do this again after a restart.
4. Ask in any chat, for example: *Use the Sentry tools to show the newest unresolved errors of my project.*

## What it can do

On its sign-in page Sentry asks which groups of tools to allow. Rosetta Studio asks to read issues and events, and to write projects, teams, events, alerts, dashboards and saved queries; leave out there what you do not need.

Sentry decides which tools it offers. Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to Sentry.

## When it asks

Before every tool that Sentry does not mark as read-only, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change in Sentry |
|---|---|
| Code | Asks. "Allow for this chat" covers the same tool on the same issue; without an issue, only the one call |
| **Autopilot** | **Does not ask** |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

## The sign-in and your data

- The sign-in is kept in the system's keystore and renewed by itself. **Sign out** deletes it on this computer; to end the access at Sentry too, remove Rosetta Studio in your Sentry settings.
- Errors can hold data of your own users, such as addresses or what they typed.
- What the assistant reads is sent to the AI provider you chose.
- What other people wrote in Sentry may contain text meant to mislead the assistant. Keep that in mind before using Autopilot.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

- Unit tests for the definition here, and for the sign-in, the connection, the prompt and refused changes in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux, against Sentry's real server without an account: the sign-in registers Rosetta Studio and opens Sentry's own page. Screenshots in [`evidence/`](evidence).
- **Not yet tested with a real Sentry account**: a finished sign-in, and the tools.

## Logo

`assets/logo.svg` is the Sentry logo as packaged by [SVG Logos](https://github.com/gilbarbara/logos) (CC0). It is Sentry's trademark and is used only to name the connector.
