# Omni for Rosetta Studio

Lets Studio's AI assistant ask questions about your data, and find and build dashboards and documents in every chat. It uses [Omni's official MCP server](https://docs.omni.co/ai/mcp), the one Omni hosts, and acts as you.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.6.1 or newer), then `rosetta-studio.omni-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. An administrator of your Omni must allow Personal Access Tokens, because Omni makes one for the sign-in.
3. **Settings → AI connectors**: under Omni, press **Sign in with Omni**. Your browser opens; check what is asked for and allow it. Omni is then switched on.
4. **Settings → AI Settings → MCP Servers**, press **Connect** next to Omni. Studio does not connect MCP servers by itself, so do this again after a restart.
5. Ask in any chat, for example: *Use the Omni tools to show last month's orders by status.*

## What it can do

Omni describes tools that ask its own agent, run queries, browse content, change dashboards, routines and models, and more. They follow your permissions in Omni.

Omni decides which tools it offers. Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to Omni.

## When it asks

Before every tool that Omni does not mark as read-only, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change in Omni |
|---|---|
| Code | Asks every time. "Allow for this chat" covers only the one call |
| **Autopilot** | **Does not ask** |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

## The sign-in and your data

- The sign-in is kept in the system's keystore and renewed by itself. **Sign out** deletes it on this computer; to end the access at Omni too, remove Rosetta Studio in your Omni settings.
- What the assistant reads is sent to the AI provider you chose.
- What the assistant reads in Omni may contain text meant to mislead the assistant. Keep that in mind before using Autopilot.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

- Unit tests for the definition here, and for the sign-in, the connection, the prompt and refused changes in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux, against Omni's real server without an account: the sign-in registers Rosetta Studio and opens Omni's own address. Screenshots in [`evidence/`](evidence).
- **Not yet tested with a real Omni account**: a finished sign-in, and the tools.

## Logo

`assets/logo.png` is the Omni logo from [Omni's own documentation](https://docs.omni.co). It is Omni's trademark and is used only to name the connector.
