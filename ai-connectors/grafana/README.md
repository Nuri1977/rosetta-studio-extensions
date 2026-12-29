# Grafana for Rosetta Studio

Lets Studio's AI assistant work in Grafana in every chat: look into dashboards, metrics, logs and alerts in Grafana, and create or change them. It uses [Grafana's official MCP server](https://grafana.com/docs/grafana-cloud/ai-tools/mcp-servers/cloud-mcp/), the one Grafana hosts at `mcp.grafana.com` for Grafana Cloud, and acts as you. It also works with a Grafana you run yourself.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.6.0 or newer), then `rosetta-studio.grafana-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. **Settings → AI connectors**: under Grafana, press **Sign in with Grafana**. Your browser opens; check what is asked for and allow it. Grafana is then switched on.

   For a Grafana you run yourself, start [Grafana's MCP server](https://github.com/grafana/mcp-grafana) on your computer with a service account token of your Grafana, for example:

   ```
   docker run -p 127.0.0.1:8000:8000 -e GRAFANA_URL=<your Grafana> -e GRAFANA_SERVICE_ACCOUNT_TOKEN=<token> grafana/mcp-grafana -t streamable-http --address 0.0.0.0:8000
   ```

   Then put `http://localhost:8000/mcp` as the address, press **Save** and switch it on. There is no sign-in; the assistant can do what that token can.
3. **Settings → AI Settings → MCP Servers**, press **Connect** next to Grafana. Studio does not connect MCP servers by itself, so do this again after a restart.
4. Ask in any chat, for example: *Use the Grafana tools to list the alerts that are firing.*

## What it can do

You choose the Grafana Cloud stack on the sign-in page. It asks to read, to query and to write. For Grafana Cloud, Grafana Assistant has to be switched on in the stack.

Grafana decides which tools it offers. Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to Grafana.

## When it asks

Before every tool that Grafana does not mark as read-only, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change in Grafana |
|---|---|
| Code | **Asks every time**. "Allow for this chat" covers only the one call |
| **Autopilot** | **Does not ask** |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

## The sign-in and your data

- The sign-in is kept in the system's keystore and renewed by itself. **Sign out** deletes it on this computer; to end the access at Grafana too, remove Rosetta Studio in your Grafana settings.
- What the assistant reads is sent to the AI provider you chose.
- What other people wrote in Grafana may contain text meant to mislead the assistant. Keep that in mind before using Autopilot.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

- Unit tests for the definition here, and for the sign-in, the connection, the prompt and refused changes in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux, against Grafana's real server without an account: the sign-in registers Rosetta Studio and opens Grafana's own page. Screenshots in [`evidence/`](evidence).
- In the same app, with the final build, against **a Grafana in Docker with Grafana's own MCP server**: switched on without a sign-in, 88 tools listed, a dashboard found and its panels named, a new folder refused with Deny (nothing was made) and one made with Allow. Checked in Grafana.
- **Not yet tested with a real Grafana account**: a finished sign-in, and the tools.

## Logo

`assets/logo.svg` is the Grafana logo as packaged by [SVG Logos](https://github.com/gilbarbara/logos) (CC0). It is Grafana's trademark and is used only to name the connector.
