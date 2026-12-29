# Prefect for Rosetta Studio

Lets Studio's AI assistant look into Prefect in every chat: how flows, runs, deployments and work pools are doing, and why a run failed. It uses [Prefect's official MCP server](https://github.com/PrefectHQ/prefect-mcp-server): the one Prefect hosts for Prefect Cloud, or the same one run beside a Prefect server of your own. It only reads. Prefect calls this server experimental, so it may change.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.6.0 or newer), then `rosetta-studio.prefect-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. **Settings → AI connectors**: under Prefect, press **Sign in with Prefect**. Your browser opens; choose the workspaces the assistant may read. Prefect is then switched on.

   For a Prefect server of your own, run Prefect's MCP server on your computer. With [uv](https://docs.astral.sh/uv/) on macOS or Linux:

   ```
   PREFECT_API_URL=http://localhost:4200/api FASTMCP_TRANSPORT=http FASTMCP_PORT=8000 uvx --from prefect-mcp prefect-mcp-server
   ```

   Then put `http://localhost:8000/mcp` as the address, press **Save** and switch it on. There is no sign-in; programs on your computer can use that server too while it runs.
3. **Settings → AI Settings → MCP Servers**, press **Connect** next to Prefect. Studio does not connect MCP servers by itself, so do this again after a restart.
4. Ask in any chat, for example: *Use the Prefect tools to find out why my last run failed.*

## What it can do

It reads flows, runs and their logs, tasks, deployments, work pools, events, automations and, in Prefect Cloud, rate limits. It cannot start, change or cancel anything.

Prefect decides which tools it offers. Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to Prefect.

## When it asks

Prefect marks all these tools as read-only, so the chat uses them without asking. Should Prefect add one that is not marked that way, Studio asks before using it, except in Autopilot.

## The sign-in and your data

- The sign-in is kept in the system's keystore and renewed by itself. **Sign out** deletes it on this computer; to end the access at Prefect too, remove Rosetta Studio in your Prefect settings.
- What the assistant reads, logs included, is sent to the AI provider you chose.
- Logs may contain text meant to mislead the assistant. Keep that in mind before using Autopilot.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

- Unit tests for the definition here, and for the sign-in, the connection and the prompt in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux, against **a Prefect server in Docker with Prefect's own MCP server**, and with core 0.6.0: switched on without a sign-in, its tools listed, and the reason of a failed run found in a chat. Screenshots in [`evidence/`](evidence).
- In the same app, against Prefect Cloud without an account: the sign-in registers Rosetta Studio and opens Prefect's own address.
- **Not yet tested with a real Prefect Cloud account**: a finished sign-in, and the tools.

## Logo

`assets/logo.svg` is the Prefect logo as packaged by [Simple Icons](https://simpleicons.org) (CC0). It is Prefect's trademark and is used only to name the connector.
