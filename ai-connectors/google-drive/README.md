# Google Drive for Rosetta Studio

Lets Studio's AI assistant work in Google Drive in every chat: search and read files, and create, copy, share, comment on or change them. It uses [Google's official Drive MCP server](https://developers.google.com/workspace/drive/api/guides/configure-mcp-server), the one Google hosts at `drivemcp.googleapis.com`, and acts as you.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.3.0 or newer), then `rosetta-studio.google-drive-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. Make a Google OAuth client, once. Google gives no other way in for an app like this.
   1. In the [Google Cloud console](https://console.cloud.google.com), choose or create a project. Under **APIs & Services → Library**, enable **Google Drive API** and **Google Drive MCP API**.
   2. Under [Google Auth Platform](https://console.cloud.google.com/auth), fill in the app's name and email. If the app is for **External** users, add yourself as a test user.
   3. Under [Clients](https://console.cloud.google.com/auth/clients), create a client of the type **Desktop app**. Copy its client ID and client secret.
3. **Settings → AI connectors**: paste both under Google Drive and press **Sign in with Google Drive**. Your browser opens; tick every box and allow it. Google Drive is then switched on.
4. **Settings → AI Settings → MCP Servers**, press **Connect** next to Google Drive. Studio does not connect MCP servers by itself, so do this again after a restart.
5. Ask in any chat, for example: *Use the Google Drive tools to find the latest budget file and sum it up.*

## What it can do

18 tools, as Google's server listed them in December 2026.

- **9 only read** and run without asking: search, recent files, shared drives, a file's content, details, permissions and revisions.
- **9 change something**: create, copy, update, share and trash files, upload a new revision, reply to and resolve comments, and ask for access.

The sign-in lets the assistant read all your files, but change only those it made itself or that were opened with it. Google refuses other changes.

Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to Google Drive.

## When it asks

Before a tool that changes something, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change in Google Drive |
|---|---|
| Code | Asks. "Allow for this chat" covers the same tool on the same file; without a file, only the one call |
| **Autopilot** | **Does not ask**, also not before sharing a file |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

## The sign-in and your data

- The sign-in and the client secret are kept in the system's keystore. The sign-in is renewed by itself.
- While your Google app is in **Testing**, Google ends the sign-in after 7 days. Sign in again, or publish the app.
- **Sign out** deletes the sign-in on this computer. To end the access at Google too, remove the app under [your Google connections](https://myaccount.google.com/connections).
- What the assistant reads is sent to the AI provider you chose.
- Files and comments can be written by other people, and may contain text meant to mislead the assistant. Keep that in mind before using Autopilot.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

- Unit tests for the definition here, and for the sign-in, the connection, the prompt and refused changes in the [core](../core).
- Google's real server, without an account: it lists the 18 tools, and a wrong token is refused.
- In the Rosetta Studio 2.0.0 desktop app on Linux with a **stand-in** for Google's sign-in and files, and Google's real list of tools: sign-in, renewing a token that runs out, reading without a prompt, and Deny, Allow and Autopilot. Screenshots in [`evidence/`](evidence).
- **Not yet tested with a real Google account.**

## Logo

`assets/logo.svg` is the Google Drive logo as packaged by [SVG Logos](https://github.com/gilbarbara/logos) (CC0). It is Google's trademark and is used only to name the connector.
