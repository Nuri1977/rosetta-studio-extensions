# CircleCI for Rosetta Studio

Lets Studio's AI assistant look into pipelines, failed builds and tests, and run pipelines again in every chat. It uses [CircleCI's official MCP server](https://circleci.com/docs/guides/toolkit/circleci-mcp-overview/), the one CircleCI hosts, and acts as you.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.6.1 or newer), then `rosetta-studio.circleci-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. **Settings → AI connectors**: under CircleCI, press **Sign in with CircleCI**. Your browser opens; check what is asked for and allow it. CircleCI is then switched on.

   Or paste a [key](https://app.circleci.com/settings/user/tokens) instead, press **Save** and switch CircleCI on. Create one in CircleCI, under User Settings, Personal API Tokens.
3. **Settings → AI Settings → MCP Servers**, press **Connect** next to CircleCI. Studio does not connect MCP servers by itself, so do this again after a restart.
4. Ask in any chat, for example: *Use the CircleCI tools to find out why my last build failed.*

## What it can do

CircleCI describes tools for pipelines, build logs, test results and more.

CircleCI decides which tools it offers. Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to CircleCI.

## When it asks

Before every tool that CircleCI does not mark as read-only, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change in CircleCI |
|---|---|
| Code | Asks every time. "Allow for this chat" covers only the one call |
| **Autopilot** | **Does not ask** |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

## The sign-in and your data

- The sign-in is kept in the system's keystore and renewed by itself. **Sign out** deletes it on this computer; to end the access at CircleCI too, remove Rosetta Studio in your CircleCI settings.
- What the assistant reads is sent to the AI provider you chose.
- What the assistant reads in CircleCI may contain text meant to mislead the assistant. Keep that in mind before using Autopilot.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

- Unit tests for the definition here, and for the sign-in, the connection, the prompt and refused changes in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux, against CircleCI's real server without an account: the sign-in registers Rosetta Studio and opens CircleCI's own address. Screenshots in [`evidence/`](evidence).
- **Not yet tested with a real CircleCI account**: a finished sign-in, and the tools.

## Logo

`assets/logo.svg` is the CircleCI logo as packaged by [SVG Logos](https://github.com/gilbarbara/logos) (CC0). It is CircleCI's trademark and is used only to name the connector.
