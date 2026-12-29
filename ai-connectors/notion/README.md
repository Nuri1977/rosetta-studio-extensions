# Notion for Rosetta Studio

Lets Studio's AI assistant work in Notion in every chat: search and read pages, databases and comments, and create or change them. It uses [Notion's official MCP server](https://developers.notion.com/guides/mcp/overview), the one Notion hosts at `mcp.notion.com`, and acts as you.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.2.0 or newer), then `rosetta-studio.notion-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. **Settings → AI connectors**: under Notion, press **Sign in with Notion**. Your browser opens; choose the workspace and allow Rosetta Studio. There is no key to copy and no app to make. Notion is then switched on.

   Or paste an **MCP token** instead, press **Save** and switch Notion on. Notion offers these only on its Business and Enterprise plans, where a workspace owner makes one in the Developer portal with **New MCP token**. The token of a Notion integration does not work with this server.
3. **Settings → AI Settings → MCP Servers**, press **Connect** next to Notion. Studio does not connect MCP servers by itself, so do this again after a restart.
4. Ask in any chat, for example: *Use the Notion tools to find our onboarding page and sum it up.*

## What it can do

Notion decides which tools it offers, by your plan and what your admin allows. [Its list](https://developers.notion.com/guides/mcp/tools-faqs) has tools to:

- **Read**: search and open pages and databases, query databases, read comments, files, meeting notes, calendars, people and teamspaces.
- **Change**: create, edit, move, duplicate and delete pages; create and change databases and views; comment and suggest edits; upload files; change calendar events; start Custom Agents.

Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to Notion.

## When it asks

Before every tool that Notion does not mark as read-only, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change in Notion |
|---|---|
| Code | Asks. "Allow for this chat" covers the same tool on the same page; without a single page, only the one call |
| **Autopilot** | **Does not ask** |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

## The sign-in and your data

- The browser sign-in and a pasted token take each other's place: the last one you use counts.
- The sign-in is kept in the system's keystore and renewed by itself. Notion ends it after 180 days at most; then sign in again.
- **Sign out** deletes it on this computer. To end the access in Notion too, disconnect Rosetta Studio in Notion's settings.
- The assistant reaches what you can reach in the workspace you chose. What it reads is sent to the AI provider you chose.
- Pages and comments can be written by other people, and may contain text meant to mislead the assistant. Keep that in mind before using Autopilot.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Logo

`assets/logo.svg` is the Notion logo as packaged by [SVG Logos](https://github.com/gilbarbara/logos) (CC0). It is Notion's trademark and is used only to name the connector.
