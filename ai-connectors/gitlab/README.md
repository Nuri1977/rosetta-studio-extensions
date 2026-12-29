# GitLab for Rosetta Studio

Lets Studio's AI assistant work in GitLab in every chat: read and work on GitLab projects, issues, merge requests and pipelines. It uses [GitLab's official MCP server](https://docs.gitlab.com/user/model_context_protocol/mcp_server/), the one GitLab hosts at `gitlab.com`, and acts as you.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.3.0 or newer), then `rosetta-studio.gitlab-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. **Settings → AI connectors**: under GitLab, check the address (For your own GitLab, put its name in place of gitlab.com), then press **Sign in with GitLab**. Your browser opens; check what is asked for and allow it. GitLab is then switched on.
3. **Settings → AI Settings → MCP Servers**, press **Connect** next to GitLab. Studio does not connect MCP servers by itself, so do this again after a restart.
4. Ask in any chat, for example: *Use the GitLab tools to list the open merge requests in my project.*

## What it can do

The sign-in asks for the scope `mcp`. GitLab decides by your plan and settings which tools there are, and a group owner or an administrator may have to switch the server on first.

GitLab decides which tools it offers. Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to GitLab.

## When it asks

Before every tool that GitLab does not mark as read-only, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change in GitLab |
|---|---|
| Code | **Asks every time**. "Allow for this chat" covers only the one call |
| **Autopilot** | **Does not ask** |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

## The sign-in and your data

- The sign-in is kept in the system's keystore and renewed by itself. **Sign out** deletes it on this computer; to end the access at GitLab too, remove Rosetta Studio in your GitLab settings.
- After a change of the address, the saved sign-in is forgotten: sign in again.
- What the assistant reads is sent to the AI provider you chose.
- What other people wrote in GitLab may contain text meant to mislead the assistant. Keep that in mind before using Autopilot.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

- Unit tests for the definition here, and for the sign-in, the connection, the prompt and refused changes in the [core](../core).
- In the Rosetta Studio 2.0.0 desktop app on Linux, against a real GitLab 19.7.0 (Community Edition) from its official Docker image: signing in with the browser, the list of tools, finding issues of a project, Deny (nothing was made) and Allow (it made an issue, also checked in GitLab itself). Screenshots in [`evidence/`](evidence).
- Not tested with an account at gitlab.com, only with GitLab's own image.

## Logo

`assets/logo.svg` is the GitLab logo as packaged by [SVG Logos](https://github.com/gilbarbara/logos) (CC0). It is GitLab's trademark and is used only to name the connector.
