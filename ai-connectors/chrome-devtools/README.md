# Chrome DevTools for Rosetta Studio

Lets Studio's AI assistant look at a web page with Chrome's developer tools in every chat: errors in the console, network requests, speed, layout and accessibility. It runs [Chrome's official DevTools MCP server](https://github.com/ChromeDevTools/chrome-devtools-mcp) by Google on your computer, and needs no account.

To work through web pages and forms, the [Playwright connector](../playwright) fits better.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.7.0 or newer), then `rosetta-studio.chrome-devtools-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. Install [Node.js](https://nodejs.org) 22 or newer and Google Chrome, if you do not have them.
3. **Settings → AI connectors**: switch Chrome DevTools on. The first connect downloads the server from npm, which can take a minute.
4. **Settings → AI Settings → MCP Servers**, press **Connect** next to Chrome DevTools. Studio does not connect MCP servers by itself, so do this again after a restart.
5. Ask in any chat, for example: *Use the Chrome DevTools tools to open http://localhost:3000 and tell me which errors the page has.*

## What it can do

Version 1.17.0 has 38 tools. Reading the console and the list of network requests only reads. Opening a page, clicking, typing, recording speed and running code in the page are actions. The server also marks screenshots and page snapshots as actions, because they can write a file, so Studio asks for them too.

Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to Chrome DevTools.

## When it asks

Before every tool that Chrome DevTools does not mark as read-only, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change in the browser |
|---|---|
| Code | Asks every time. "Allow for this chat" covers only the one call |
| **Autopilot** | **Does not ask** |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

## Your data

- Chrome starts as a new window without your sign-ins and forgets everything when it closes.
- It can also reach pages on your own computer and network.
- This connector switches off what the server would send to Google: its usage statistics, and page addresses for speed comparisons.
- What the assistant reads is sent to the AI provider you chose.
- Web pages can contain text meant to mislead the assistant. Keep that in mind before using Autopilot.

## Tested

- Unit tests for the definition here, and for starting the program, the prompt and refused changes in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux, with core 0.7.0, Node.js 22 and the server from npm: switched on, its tools listed, opening a page refused with Deny (the page was not loaded) and allowed, and its error and failed request found. Checked on the web server. Screenshots in [`evidence/`](evidence).
- **Not yet tested**: macOS and Windows.

## Logo

`assets/logo.svg` is the Chrome logo as packaged by [SVG Logos](https://github.com/gilbarbara/logos) (CC0). It is Google's trademark and is used only to name the connector.
