# Supabase for Rosetta Studio

Lets Studio's AI assistant work in Supabase in every chat: manage Supabase projects, look at databases and run SQL. It uses [Supabase's official MCP server](https://supabase.com/docs/guides/getting-started/mcp), the one Supabase hosts at `mcp.supabase.com`, and acts as you. It also works with a Supabase on your own computer.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.6.0 or newer), then `rosetta-studio.supabase-assistant-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. **Settings → AI connectors**: under Supabase, press **Sign in with Supabase**. Your browser opens; check what is asked for and allow it. Supabase is then switched on.

   For a [Supabase on your computer](https://supabase.com/docs/guides/local-development), put `http://localhost:54321/mcp` as the address instead, press **Save** and switch it on. There is no sign-in. If you run Supabase's Docker files yourself, [open its MCP address](https://supabase.com/docs/guides/self-hosting/enable-mcp) first.
3. **Settings → AI Settings → MCP Servers**, press **Connect** next to Supabase. Studio does not connect MCP servers by itself, so do this again after a restart.
4. Ask in any chat, for example: *Use the Supabase tools to list my projects.*

## What it can do

The sign-in asks to read organizations and secrets, and to read and write projects, databases, functions and storage. Use a development project rather than one with real customers. A Supabase on your computer has fewer tools: its tables, SQL, migrations, advice, types and the documentation.

Supabase decides which tools it offers. Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to Supabase.

## When it asks

Before every tool that Supabase does not mark as read-only, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change in Supabase |
|---|---|
| Code | **Asks every time**. "Allow for this chat" covers only the one call |
| **Autopilot** | **Does not ask** |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

## The sign-in and your data

- The sign-in is kept in the system's keystore and renewed by itself. **Sign out** deletes it on this computer; to end the access at Supabase too, remove Rosetta Studio in your Supabase settings.
- The sign-in can read secrets of a project, and what a tool returns goes to your AI provider.
- What the assistant reads is sent to the AI provider you chose.
- What other people wrote in Supabase may contain text meant to mislead the assistant. Keep that in mind before using Autopilot.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

- Unit tests for the definition here, and for the sign-in, the connection, the prompt and refused changes in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux, against Supabase's real server without an account: the sign-in registers Rosetta Studio and Supabase accepts the request and sends the browser on to its login, which could not be opened on that machine. Screenshots in [`evidence/`](evidence).
- In the same app, with the final build, against **Supabase's own server in Docker** (Supabase's Studio, database and database API images, without the gateway in front): switched on without a sign-in, 14 tools listed, a question answered with the right numbers from a table, a new table refused with Deny (nothing was made) and one made with Allow. Checked in the database.
- **Not yet tested with a real Supabase account**: a finished sign-in, and the tools.

## Logo

`assets/logo.svg` is the Supabase logo as packaged by [SVG Logos](https://github.com/gilbarbara/logos) (CC0). It is Supabase's trademark and is used only to name the connector.
