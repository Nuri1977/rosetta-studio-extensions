# Netlify for Rosetta Studio

Lets Studio's AI assistant work in Netlify in every chat: look at and manage sites, deploys and settings in Netlify. It uses [Netlify's official MCP server](https://github.com/netlify/netlify-mcp), the one Netlify hosts at `netlify-mcp.netlify.app`, and acts as you.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.3.0 or newer), then `rosetta-studio.netlify-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. **Settings → AI connectors**: under Netlify, press **Sign in with Netlify**. Your browser opens; check what is asked for and allow it. Netlify is then switched on.
3. **Settings → AI Settings → MCP Servers**, press **Connect** next to Netlify. Studio does not connect MCP servers by itself, so do this again after a restart.
4. Ask in any chat, for example: *Use the Netlify tools to list my sites.*

## What it can do

The sign-in asks to read and write in your Netlify account.

Netlify decides which tools it offers. Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to Netlify.

## When it asks

Before every tool that Netlify does not mark as read-only, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change in Netlify |
|---|---|
| Code | **Asks every time**. "Allow for this chat" covers only the one call |
| **Autopilot** | **Does not ask** |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

## The sign-in and your data

- The sign-in is kept in the system's keystore and renewed by itself. **Sign out** deletes it on this computer; to end the access at Netlify too, remove Rosetta Studio in your Netlify settings.
- A deploy or a setting can change a live website at once.
- What the assistant reads is sent to the AI provider you chose.
- What other people wrote in Netlify may contain text meant to mislead the assistant. Keep that in mind before using Autopilot.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

- Unit tests for the definition here, and for the sign-in, the connection, the prompt and refused changes in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux, against Netlify's real server without an account: the sign-in registers Rosetta Studio and Netlify accepts the request and sends the browser on to its login, which could not be opened on that machine. Screenshots in [`evidence/`](evidence).
- **Not yet tested with a real Netlify account**: a finished sign-in, and the tools.

## Logo

`assets/logo.svg` is the Netlify logo as packaged by [SVG Logos](https://github.com/gilbarbara/logos) (CC0). It is Netlify's trademark and is used only to name the connector.
