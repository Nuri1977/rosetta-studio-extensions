# dbt Platform for Rosetta Studio

Lets Studio's AI assistant work in dbt Platform in every chat: look into models, metrics, lineage and jobs of dbt platform, query the Semantic Layer and run jobs. It uses [dbt Platform's official MCP server](https://docs.getdbt.com/docs/dbt-ai/setup-remote-mcp), the one of your own dbt Platform, and acts as you.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.3.0 or newer), then `rosetta-studio.dbt-platform-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. **Settings → AI connectors**: under dbt Platform, fill in the address, then press **Sign in with dbt Platform**. In dbt platform it is under Account settings, Access URLs, MCP Endpoint URL. Your browser opens; check what is asked for and allow it. dbt Platform is then switched on.

   Or paste a [dbt access token](https://docs.getdbt.com/docs/dbt-ai/setup-remote-mcp) instead, press **Save** and switch dbt Platform on. It needs the production environment ID as well.
3. **Settings → AI Settings → MCP Servers**, press **Connect** next to dbt Platform. Studio does not connect MCP servers by itself, so do this again after a restart.
4. Ask in any chat, for example: *Use the dbt Platform tools to list my metrics.*

## What it can do

The browser sign-in needs a Starter, Enterprise or Enterprise+ account with an address of its own. It asks to read the account and catalog, to query and develop projects, and to run jobs.

dbt Platform decides which tools it offers. Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to dbt Platform.

## When it asks

Before every tool that dbt Platform does not mark as read-only, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change in dbt Platform |
|---|---|
| Code | **Asks every time**. "Allow for this chat" covers only the one call |
| **Autopilot** | **Does not ask** |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

## The sign-in and your data

- The sign-in is kept in the system's keystore and renewed by itself. **Sign out** deletes it on this computer; to end the access at dbt Platform too, remove Rosetta Studio in your dbt Platform settings.
- After a change of the address, the saved sign-in is forgotten: sign in again.
- Running a job or SQL can change data and cost money.
- To query as yourself with a token, dbt needs a personal access token; a service token is for shared use.
- What the assistant reads is sent to the AI provider you chose.
- What other people wrote in dbt Platform may contain text meant to mislead the assistant. Keep that in mind before using Autopilot.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

- Unit tests for the definition here, and for the sign-in, the connection, the prompt and refused changes in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux: the settings. In that app, dbt's real server refused a wrong token. The sign-in needs an address of an account, and was not tried. Screenshots in [`evidence/`](evidence).
- **Not yet tested with a real dbt Platform**: the sign-in, and the tools.

## Logo

`assets/logo.svg` is the dbt Platform logo as packaged by [SVG Logos](https://github.com/gilbarbara/logos) (CC0). It is dbt Labs' trademark and is used only to name the connector.
