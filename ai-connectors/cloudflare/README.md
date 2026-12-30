# Cloudflare for Rosetta Studio

Lets Studio's AI assistant work in Cloudflare in every chat: look up and change anything in your Cloudflare account, such as Workers, DNS, storage and databases. It uses [Cloudflare's official MCP server](https://github.com/cloudflare/mcp), the one Cloudflare hosts at `mcp.cloudflare.com`, and acts as you.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.3.0 or newer), then `rosetta-studio.cloudflare-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. **Settings → AI connectors**: under Cloudflare, press **Sign in with Cloudflare**. Your browser opens; check what is asked for and allow it. Cloudflare is then switched on.

   Or paste a [Cloudflare API token](https://dash.cloudflare.com/profile/api-tokens) instead, press **Save** and switch Cloudflare on. Give it only the permissions the assistant may use. Tokens limited to IP addresses do not work.
3. **Settings → AI Settings → MCP Servers**, press **Connect** next to Cloudflare. Studio does not connect MCP servers by itself, so do this again after a restart.
4. Ask in any chat, for example: *Use the Cloudflare tools to list my Workers.*

## What it can do

The server covers the whole Cloudflare API with only a few tools: the assistant searches the API and then runs small programs that call it. On the sign-in page you choose the permissions, and the assistant gets no further than those. Cloudflare starts with **Minimal**, which changes nothing; choose more there if it should.

Cloudflare decides which tools it offers. Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to Cloudflare.

## When it asks

Before every tool that Cloudflare does not mark as read-only, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change in Cloudflare |
|---|---|
| Code | **Asks every time** and shows the whole program. "Allow for this chat" covers only the one call, because the next program can do something else |
| **Autopilot** | **Does not ask** |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

## The sign-in and your data

- The sign-in is kept in the system's keystore and renewed by itself. **Sign out** deletes it on this computer; to end the access at Cloudflare too, remove Rosetta Studio in your Cloudflare settings.
- A program can change live websites. Read the prompt, and prefer read-only permissions.
- What the assistant reads is sent to the AI provider you chose.
- What other people wrote in Cloudflare may contain text meant to mislead the assistant. Keep that in mind before using Autopilot.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

- Unit tests for the definition here, and for the sign-in, the connection, the prompt and refused changes in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux, against Cloudflare's real server without an account: the sign-in registers Rosetta Studio and opens Cloudflare's own page, and a wrong key is refused. Screenshots in [`evidence/`](evidence).
- **Not yet tested with a real Cloudflare account**: a finished sign-in, and the tools.

## Logo

`assets/logo.svg` is the Cloudflare logo as packaged by [SVG Logos](https://github.com/gilbarbara/logos) (CC0). It is Cloudflare's trademark and is used only to name the connector.
