# Atlassian for Rosetta Studio

Lets Studio's AI assistant work in Atlassian in every chat: search, read, create and update Jira work items and Confluence pages. It uses [Atlassian's official MCP server](https://www.atlassian.com/platform/remote-mcp-server), the one Atlassian hosts at `mcp.atlassian.com`, and acts as you.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.3.0 or newer), then `rosetta-studio.atlassian-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. **Settings → AI connectors**: under Atlassian, press **Sign in with Atlassian**. Your browser opens; check what is asked for and allow it. Atlassian is then switched on.
3. **Settings → AI Settings → MCP Servers**, press **Connect** next to Atlassian. Studio does not connect MCP servers by itself, so do this again after a restart.
4. Ask in any chat, for example: *Use the Atlassian tools to list my open Jira work items.*

## What it can do

The sign-in asks to read, write, search, delete and manage in Jira, and for access to Confluence. What the assistant reaches is what you can reach. An admin of your site may have to allow it first.

Atlassian decides which tools it offers. Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to Atlassian.

## When it asks

Before every tool that Atlassian does not mark as read-only, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change in Atlassian |
|---|---|
| Code | **Asks every time**. "Allow for this chat" covers only the one call |
| **Autopilot** | **Does not ask** |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

## The sign-in and your data

- The sign-in is kept in the system's keystore and renewed by itself. **Sign out** deletes it on this computer; to end the access at Atlassian too, remove Rosetta Studio in your Atlassian settings.
- What the assistant reads is sent to the AI provider you chose.
- What other people wrote in Atlassian may contain text meant to mislead the assistant. Keep that in mind before using Autopilot.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

- Unit tests for the definition here, and for the sign-in, the connection, the prompt and refused changes in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux, against Atlassian's real server without an account: the sign-in registers Rosetta Studio and Atlassian accepts the request and sends the browser on to its login, which could not be opened on that machine. Screenshots in [`evidence/`](evidence).
- **Not yet tested with a real Atlassian account**: a finished sign-in, and the tools.

## Logo

`assets/logo.svg` is the Atlassian logo as packaged by [Simple Icons](https://simpleicons.org) (CC0). It is Atlassian's trademark and is used only to name the connector.
