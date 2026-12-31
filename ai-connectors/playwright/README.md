# Playwright for Rosetta Studio

Lets Studio's AI assistant use a web browser in every chat: open pages, read them, click, type, fill in forms and take screenshots. It runs [Playwright's official MCP server](https://github.com/microsoft/playwright-mcp) by Microsoft on your computer, and needs no account.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.7.0 or newer), then `rosetta-studio.playwright-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. Install [Node.js](https://nodejs.org) 20 or newer, and Google Chrome or Microsoft Edge, if you do not have them.
3. **Settings → AI connectors**: switch Playwright on. For Edge, put `msedge` as the browser and press **Save** first. The first connect downloads the server from npm, which can take a minute.
4. **Settings → AI Settings → MCP Servers**, press **Connect** next to Playwright. Studio does not connect MCP servers by itself, so do this again after a restart.
5. Ask in any chat, for example: *Use the Playwright tools to open example.com and tell me what the page says.*

## What it can do

Version 0.0.88 has 25 tools. Reading the page, taking screenshots and looking at network requests only read; opening a page, clicking, typing, uploading and running code in the page are actions. The browser window is visible, so you can watch.

Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to Playwright.

## When it asks

Before every tool that Playwright does not mark as read-only, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change in the browser |
|---|---|
| Code | Asks every time. "Allow for this chat" covers only the one call |
| **Autopilot** | **Does not ask** |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

## Your data

- The browser starts empty and forgets everything when it closes. It does not have your sign-ins, but the assistant can use what you or it signs in to in that window.
- It can also reach pages on your own computer and network.
- What the assistant reads is sent to the AI provider you chose. Do not let it type passwords.
- Web pages can contain text meant to mislead the assistant. Keep that in mind before using Autopilot.

## Tested

- Unit tests for the definition here, and for starting the program, the prompt and refused changes in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux, with core 0.7.0, Node.js 22 and Playwright's server from npm: switched on, its tools listed, a page opened and read, a form refused with Deny (nothing arrived) and sent with Allow. Checked on the web server. Screenshots in [`evidence/`](evidence).
- **Not yet tested**: macOS and Windows, and Microsoft Edge.

## Logo

`assets/logo.svg` is the Playwright logo as packaged by [SVG Logos](https://github.com/gilbarbara/logos) (CC0). It is Microsoft's trademark and is used only to name the connector.
