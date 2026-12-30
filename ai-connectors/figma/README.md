# Figma for Rosetta Studio

Lets Studio's AI assistant read your Figma designs in every chat: the frame you selected, with its layout, styles and images. It uses [Figma's official MCP server](https://developers.figma.com/docs/figma-mcp-server/local-server-installation), the one inside the Figma desktop app on your computer.

**You need** the Figma desktop app and a Dev or Full seat on a paid Figma plan. Figma's hosted server would work with every plan, but it only accepts apps that Figma approved, and Rosetta Studio is not one of them yet.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.4.0 or newer), then `rosetta-studio.figma-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. In the Figma desktop app, open a design file, switch to **Dev Mode** and choose **Enable desktop MCP server** in the panel on the right. Figma moves this button now and then; its [guide](https://developers.figma.com/docs/figma-mcp-server/local-server-installation) has the current place.
3. **Settings → AI connectors**: switch Figma on. There is no key.
4. **Settings → AI Settings → MCP Servers**, press **Connect** next to Figma. Studio does not connect MCP servers by itself, so do this again after a restart, and keep Figma open.
5. Select something in Figma and ask in any chat, for example: *Use the Figma tools to describe the frame I selected.*

## What it can do

The assistant sees what is selected in the Figma file that is open, and what you give it a link to. Figma decides which tools it offers. Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to Figma.

## When it asks

Before every tool that Figma does not mark as read-only, the chat shows Studio's own prompt with the tool and everything it is given. "Allow for this chat" covers only the one call. **In Autopilot it does not ask.** When there is no answer, or the prompt cannot be shown, the tool does not run.

## Your data

- The connector talks only to the Figma app on this computer (`127.0.0.1`, port 3845). Figma does the sign-in.
- What the assistant reads is sent to the AI provider you chose.
- What other people wrote in a file may contain text meant to mislead the assistant.

## Tested

- Unit tests for the definition here, and for the connection, the prompt and refused changes in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux: switched on. Screenshot in [`evidence/`](evidence).
- **Not yet tested with Figma**: connecting, and the tools.

## Logo

`assets/logo.svg` is the Figma logo as packaged by [SVG Logos](https://github.com/gilbarbara/logos) (CC0). It is Figma's trademark and is used only to name the connector.
