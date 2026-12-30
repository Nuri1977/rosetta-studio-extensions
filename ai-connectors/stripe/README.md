# Stripe for Rosetta Studio

Lets Studio's AI assistant work in Stripe in every chat: look up customers, payments and invoices in Stripe, and create or change them. It uses [Stripe's official MCP server](https://docs.stripe.com/mcp), the one Stripe hosts at `mcp.stripe.com`, and acts as you.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.3.0 or newer), then `rosetta-studio.stripe-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. **Settings → AI connectors**: under Stripe, press **Sign in with Stripe**. Your browser opens; check what is asked for and allow it. Stripe is then switched on.
3. **Settings → AI Settings → MCP Servers**, press **Connect** next to Stripe. Studio does not connect MCP servers by itself, so do this again after a restart.
4. Ask in any chat, for example: *Use the Stripe tools to show my last 5 payments.*

## What it can do

Stripe offers tools for its API and its documentation, for the account you choose while signing in. Start with a sandbox, where no real money moves.

Stripe decides which tools it offers. Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to Stripe.

## When it asks

Before every tool that Stripe does not mark as read-only, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change in Stripe |
|---|---|
| Code | **Asks every time**. "Allow for this chat" covers only the one call |
| **Autopilot** | **Does not ask** |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

## The sign-in and your data

- The sign-in is kept in the system's keystore and renewed by itself. **Sign out** deletes it on this computer; to end the access at Stripe too, remove Rosetta Studio in your Stripe settings.
- **Some tools can move real money**, such as a refund. Read each prompt, and do not use Autopilot with a live account.
- What the assistant reads is sent to the AI provider you chose.
- What other people wrote in Stripe may contain text meant to mislead the assistant. Keep that in mind before using Autopilot.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

- Unit tests for the definition here, and for the sign-in, the connection, the prompt and refused changes in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux, against Stripe's real server without an account: the sign-in registers Rosetta Studio and Stripe accepts the request and sends the browser on to its login, which could not be opened on that machine. Screenshots in [`evidence/`](evidence).
- **Not yet tested with a real Stripe account**: a finished sign-in, and the tools.

## Logo

`assets/logo.svg` is the Stripe logo as packaged by [Simple Icons](https://simpleicons.org) (CC0). It is Stripe's trademark and is used only to name the connector.
