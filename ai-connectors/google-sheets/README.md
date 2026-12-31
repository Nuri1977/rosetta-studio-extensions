# Google Sheets for Rosetta Studio

Lets Studio's AI assistant work in Google Sheets in every chat: read spreadsheets, and change values, formulas and rows in them. It uses [Google's official Sheets MCP server](https://developers.google.com/workspace/sheets/api/guides/configure-mcp-server), the one Google hosts at `sheetsmcp.googleapis.com`, and acts as you.

To load a sheet into a database, use the Google Sheets source for Inlet instead.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.6.1 or newer), then `rosetta-studio.google-sheets-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. Make a Google OAuth client, once. Google gives no other way in for an app like this.
   1. In the [Google Cloud console](https://console.cloud.google.com), choose or create a project. Under **APIs & Services → Library**, enable **Google Sheets API** and **Google Sheets MCP API**.
   2. Under [Google Auth Platform](https://console.cloud.google.com/auth), fill in the app's name and email. If the app is for **External** users, add yourself as a test user.
   3. Under [Clients](https://console.cloud.google.com/auth/clients), create a client of the type **Desktop app**. Copy its client ID and client secret.
3. **Settings → AI connectors**: paste both under Google Sheets and press **Sign in with Google Sheets**. Your browser opens; tick every box and allow it. Google Sheets is then switched on.
4. **Settings → AI Settings → MCP Servers**, press **Connect** next to Google Sheets. Studio does not connect MCP servers by itself, so do this again after a restart.
5. Ask in any chat, for example: *Use the Google Sheets tools to read this spreadsheet and sum up column B: (its link).*

## What it can do

9 tools, as Google's server listed them in December 2026.

- **2 only read** and run without asking: a spreadsheet's structure, and the values of a range.
- **7 change something**: values, formulas, rows and columns, copying a sheet to another spreadsheet, clearing ranges, and other updates.

It cannot search for a spreadsheet by name: give the assistant its link. The sign-in covers all spreadsheets you can open, for reading and changing.

Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to Google Sheets.

## When it asks

Before a tool that changes something, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change in Google Sheets |
|---|---|
| Code | Asks. "Allow for this chat" covers the same tool on the same spreadsheet |
| **Autopilot** | **Does not ask** |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

## The sign-in and your data

- The sign-in and the client secret are kept in the system's keystore. The sign-in is renewed by itself.
- While your Google app is in **Testing**, Google ends the sign-in after 7 days. Sign in again, or publish the app.
- **Sign out** deletes the sign-in on this computer. To end the access at Google too, remove the app under [your Google connections](https://myaccount.google.com/connections).
- What the assistant reads is sent to the AI provider you chose.
- Spreadsheets can be written by other people, and may contain text meant to mislead the assistant. Keep that in mind before using Autopilot.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

- Unit tests for the definition here, and for the sign-in, the connection, the prompt and refused changes in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux, without an account: the sign-in opens Google's own address with this connector's scope. Google's server listed its 9 tools. Screenshots in [`evidence/`](evidence).
- **Not yet tested with a real Google account**: a finished sign-in, and the tools.

## Logo

`assets/logo.svg` is the Google Sheets logo as packaged by [Simple Icons](https://simpleicons.org) (CC0). It is Google's trademark and is used only to name the connector.
