# PostHog for Rosetta Studio

Lets Studio's AI assistant work in PostHog in every chat: ask about product analytics in PostHog, and manage feature flags, dashboards and more. It uses [PostHog's official MCP server](https://posthog.com/docs/model-context-protocol), the one PostHog hosts at `mcp.posthog.com`, and acts as you.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.3.0 or newer), then `rosetta-studio.posthog-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. **Settings → AI connectors**: under PostHog, press **Sign in with PostHog**. Your browser opens; check what is asked for and allow it. PostHog is then switched on.
3. **Settings → AI Settings → MCP Servers**, press **Connect** next to PostHog. Studio does not connect MCP servers by itself, so do this again after a restart.
4. Ask in any chat, for example: *Use the PostHog tools to show how many people used my product last week.*

## What it can do

The sign-in asks for reading and writing across PostHog, among others customers, data model, data warehouse and feature flags. Leave out on the sign-in page what you do not need.

PostHog decides which tools it offers. Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to PostHog.

## When it asks

Before every tool that PostHog does not mark as read-only, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change in PostHog |
|---|---|
| Code | **Asks every time**. "Allow for this chat" covers only the one call |
| **Autopilot** | **Does not ask** |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

## The sign-in and your data

- The sign-in is kept in the system's keystore and renewed by itself. **Sign out** deletes it on this computer; to end the access at PostHog too, remove Rosetta Studio in your PostHog settings.
- A changed feature flag can take effect for your users at once.
- What the assistant reads is sent to the AI provider you chose.
- What other people wrote in PostHog may contain text meant to mislead the assistant. Keep that in mind before using Autopilot.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

- Unit tests for the definition here, and for the sign-in, the connection, the prompt and refused changes in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux, against PostHog's real server without an account: the sign-in registers Rosetta Studio and opens PostHog's own page. Screenshots in [`evidence/`](evidence).
- **Not yet tested with a real PostHog account**: a finished sign-in, and the tools.

## Logo

`assets/logo.svg` is the PostHog logo as packaged by [SVG Logos](https://github.com/gilbarbara/logos) (CC0). It is PostHog's trademark and is used only to name the connector.
