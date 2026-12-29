# Hugging Face for Rosetta Studio

Lets Studio's AI assistant work in Hugging Face in every chat: find and look into models, datasets, Spaces and papers on Hugging Face, and use the tools you choose there. It uses [Hugging Face's official MCP server](https://huggingface.co/docs/hub/hf-mcp-server), the one Hugging Face hosts at `huggingface.co`, and acts as you.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.4.0 or newer), then `rosetta-studio.hugging-face-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. **Settings → AI connectors**: switch Hugging Face on. That is enough to look up public things. For your own models and the other tools, press **Sign in with Hugging Face**: your browser opens; check what is asked for and allow it.

   Or paste a [Hugging Face token](https://huggingface.co/settings/tokens) instead, press **Save** and switch Hugging Face on. A token with read access is enough to look things up.
3. **Settings → AI Settings → MCP Servers**, press **Connect** next to Hugging Face. Studio does not connect MCP servers by itself, so do this again after a restart.
4. Ask in any chat, for example: *Use the Hugging Face tools to find a small model for text classification.*

## What it can do

Without an account it finds public models, datasets, Spaces and papers, and reads the documentation. The sign-in asks to read your profile and repositories, to change repositories, and to use jobs, inference and endpoints. Which tools there are, you choose at [huggingface.co/settings/mcp](https://huggingface.co/settings/mcp).

Hugging Face decides which tools it offers. Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to Hugging Face.

## When it asks

Before every tool that Hugging Face does not mark as read-only, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change in Hugging Face |
|---|---|
| Code | **Asks every time**. "Allow for this chat" covers only the one call |
| **Autopilot** | **Does not ask** |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

## The sign-in and your data

- The sign-in is kept in the system's keystore and renewed by itself. **Sign out** deletes it on this computer; to end the access at Hugging Face too, remove Rosetta Studio in your Hugging Face settings.
- Jobs and endpoints can cost money.
- What the assistant reads is sent to the AI provider you chose.
- What other people wrote in Hugging Face may contain text meant to mislead the assistant. Keep that in mind before using Autopilot.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

- Unit tests for the definition here, and for the sign-in, the connection, the prompt and refused changes in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux, against Hugging Face's real server without an account: switched on, its tools listed, and one used in a chat, with a real answer. The sign-in registers Rosetta Studio and Hugging Face sends the browser on to its login, and a wrong key is refused. Screenshots in [`evidence/`](evidence).
- **Not yet tested with a real Hugging Face account**: a finished sign-in, and the tools.

## Logo

`assets/logo.svg` is the Hugging Face logo as packaged by [Simple Icons](https://simpleicons.org) (CC0). It is Hugging Face's trademark and is used only to name the connector.
