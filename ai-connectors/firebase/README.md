# Firebase for Rosetta Studio

Lets Studio's AI assistant work with a Firebase project in every chat: look at its apps, users, functions and security rules, and read or change data in Firestore and the Realtime Database. It runs [Firebase's official MCP server](https://firebase.google.com/docs/ai-assistance/mcp-server), part of the Firebase CLI by Google, on your computer.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.7.0 or newer), then `rosetta-studio.firebase-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. Install [Node.js](https://nodejs.org) 22 or newer, if you do not have it.
3. For a project in the cloud, sign in once in a terminal: `npx firebase-tools@latest login`. The local emulator needs no sign-in.
4. **Settings → AI connectors**: under Firebase, put in the full path of the folder with your `firebase.json`, press **Save** and switch it on. The first connect downloads the Firebase CLI from npm (about 250 MB), which can take a few minutes.
5. **Settings → AI Settings → MCP Servers**, press **Connect** next to Firebase. Studio does not connect MCP servers by itself, so do this again after a restart.
6. Ask in any chat, for example: *Use the Firebase tools to show which project I use and its apps.*

## What it can do

Firebase chooses the tools by what your project uses: Firestore, Realtime Database, Authentication, Cloud Functions, Storage, Remote Config, Messaging, App Hosting, Data Connect and more. Reading runs without asking.

For the local emulator of the Realtime Database, name its address in the chat, such as `http://localhost:9000`.

Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to Firebase.

## When it asks

Before every tool that Firebase does not mark as read-only, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change in Firebase |
|---|---|
| Code | Asks every time. "Allow for this chat" covers only the one call |
| **Autopilot** | **Does not ask** |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

Changing live data cannot be undone. Read the whole prompt before you allow it.

## Your data

- It uses the Firebase sign-in of your computer and can do what that account can do. `npx firebase-tools@latest logout` ends it.
- The Firebase CLI sends usage data to Google if you agreed to that in the CLI.
- What the assistant reads, such as data of your users, is sent to the AI provider you chose.
- Data can contain text meant to mislead the assistant. Keep that in mind before using Autopilot.

## Tested

- Unit tests for the definition here, and for starting the program, the prompt and refused changes in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux, with core 0.7.0, Node.js 22 and firebase-tools 16.0.1, against **the Firebase emulator** (Realtime Database): switched on, its tools listed, data read, a change refused with Deny (nothing was written) and one made with Allow. Checked in the emulator. Screenshots in [`evidence/`](evidence).
- **Not yet tested**: a project in the cloud with a real sign-in, the other products, macOS and Windows.

## Logo

`assets/logo.svg` is the Firebase logo as packaged by [SVG Logos](https://github.com/gilbarbara/logos) (CC0). It is Google's trademark and is used only to name the connector.
