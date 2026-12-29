# Slack for Rosetta Studio

Lets Studio's AI assistant work in Slack in every chat: search and read messages, files, canvases and people, send messages and make other changes. It uses [Slack's official MCP server](https://docs.slack.dev/ai/slack-mcp-server/), the one Slack hosts at `mcp.slack.com`, and acts as you.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core)), then `rosetta-studio.slack-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. **Settings → AI connectors**: under Slack, press **Create one**. Slack opens with an app filled in from [`slack-app-manifest.json`](slack-app-manifest.json). Pick your workspace and create it. For an assistant that never changes anything, first take out the scopes that end in `:write`.
3. In the Slack app, press **Install to Workspace** and copy the **User OAuth Token** (`xoxp-...`) from **OAuth & Permissions**. Some workspaces need an admin to approve the app.
4. Back in Studio, paste the token, press **Save** and switch Slack on. The token is checked with Slack first.
5. **Settings → AI Settings → MCP Servers**, press **Connect** next to Slack. Studio does not connect MCP servers by itself, so do this again after a restart.
6. Ask in any chat, for example: *Use the Slack tools to sum up this week in #general.*

If Slack refuses a new token, check that **Slack Model Context Protocol (MCP) Server** is on under **Agents** in the Slack app.

### Which token, and its scopes

| Token | Starts with | Works |
|---|---|---|
| **User OAuth Token**, under **OAuth & Permissions** | `xoxp-` | **Yes** |
| Bot User OAuth Token | `xoxb-` | No |
| App-level token, under **Basic Information** | `xapp-` | No |

The app that **Create one** fills in already has these. For an app you already have, add them under **OAuth & Permissions → User Token Scopes** (not Bot Token Scopes), then install the app again:

- **To read**: `search:read.public`, `search:read.private`, `search:read.mpim`, `search:read.im`, `search:read.files`, `search:read.users`, `channels:read`, `groups:read`, `im:read`, `mpim:read`, `channels:history`, `groups:history`, `im:history`, `mpim:history`, `users:read`, `users:read.email`, `files:read`, `emoji:read`, `reactions:read`, `pins:read`, `canvases:read`, `lists:read`, `todos:read`
- **To change something**: `chat:write`, `channels:write`, `groups:write`, `im:write`, `mpim:write`, `files:write`, `reactions:write`, `pins:write`, `canvases:write`, `lists:write`, `todos:write`

Tools whose scope the token lacks do not work.

## What it can do

36 tools with all the scopes of the manifest. Slack decides which ones it offers, and may change them.

- **17 only read** and run without asking: search messages, files, channels, people and emoji; read channels, threads, files, canvases, lists, to-dos, pins, reactions and profiles.
- **19 change something**: send, schedule and draft messages; create channels and conversations; add reactions; pin and unpin; create and update canvases, lists and to-dos; upload files.

Uploading a file needs a step outside the MCP server (sending the file to an address Slack gives), which the assistant may not be able to do. Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to Slack.

## When it asks

Before every tool that Slack does not mark as read-only, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change in Slack |
|---|---|
| Code | Asks. "Allow for this chat" covers the same tool in the same channel |
| **Autopilot** | **Does not ask** |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

## Where the token and the data go

- The token is kept in the system's keystore. The settings page can replace or remove it but not show it. It is given to the core's own process when you press Connect, and sent only to Slack.
- What the assistant reads is sent to the AI provider you chose. That includes private channels and direct messages the token can read.
- Messages are written by other people, and may contain text meant to mislead the assistant. Keep that in mind before using Autopilot with a token that can write.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

In the Rosetta Studio 2.0.0 desktop app on Linux; screenshots in [`evidence/`](evidence).

- With Slack's own server and a real user token: connecting (36 tools), reading a channel without a prompt, and sending a message with Deny (nothing sent), Allow and Autopilot (sent, checked in Slack). A wrong token is refused, with the reason on the settings page.
- On that machine a proxy put the real token into the requests, so the keystore held a placeholder.
- Not tested: the other tools that change something, and creating the app from the link.

## Logo

`assets/logo.svg` is the Slack logo as packaged by [SVG Logos](https://github.com/gilbarbara/logos) (CC0). It is Slack's trademark and is used only to name the connector.
