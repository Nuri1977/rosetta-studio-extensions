# GitHub for Rosetta Studio

Lets Studio's AI assistant work on GitHub in every chat: read and change repositories, files, issues and pull requests. It uses [GitHub's official MCP server](https://github.com/github/github-mcp-server), the one GitHub hosts at `api.githubcopilot.com`. No Docker, no `npx`.

## Install

1. **Settings → Extensions → Install from file**: first `rosetta-studio.ai-connectors-<version>.zip` (the [core](../core), 0.3.0 or newer), then `rosetta-studio.github-<version>.zip`, both from this repository's `dist/` folder. Switch both on.
2. Choose how to connect. With both, the last one you use counts.

   **Sign in with the browser.** GitHub needs an app for this, which you make once:
   1. [Create an OAuth app](https://github.com/settings/applications/new). The name, homepage and callback address can be anything, such as `http://127.0.0.1`. Switch on **Enable Device Flow**.
   2. **Settings → AI connectors**: paste its **Client ID** under GitHub (it is not a secret) and press **Sign in with GitHub**.
   3. Your browser opens. Type the code that Studio shows and allow the app. GitHub is then switched on.

   The sign-in reaches every repository you can reach, and an organization may have to approve the app first. Use a token to give the assistant less.

   **Or paste a token.** Create a [fine-grained token](https://github.com/settings/personal-access-tokens/new) for the repositories the assistant may use, with these repository permissions: Contents, Issues and Pull requests set to **Read and write**, and Metadata. Set them to **Read-only** if it should never change anything.
   In **Settings → AI connectors**, paste it under GitHub, press **Save** and switch GitHub on. The token is checked with GitHub first.
3. **Settings → AI Settings → MCP Servers**, press **Connect** next to GitHub. Studio does not connect MCP servers by itself, so do this again after a restart.
4. Ask in any chat, for example: *Use the GitHub tools to list the last 3 commits of my-name/my-repo.*

## What it can do

43 tools of the server's `context`, `repos`, `issues` and `pull_requests` toolsets. What they reach depends on the token or the sign-in.

- **25 only read** and run without asking: files, commits, branches, tags, releases, issues, pull requests and search.
- **18 change something**: create branches, repositories and forks; create, update, push and delete files; write issues, comments and reviews; open, edit and merge pull requests.

Single tools can be switched off under **AI Settings → MCP Servers**, with the arrow next to GitHub.

## When it asks

Before a tool that changes something, the chat shows Studio's own prompt with the tool and everything it is given.

| Mode of the chat | A change on GitHub |
|---|---|
| Code | Asks. "Allow for this chat" covers the same tool on the same repository |
| **Autopilot** | **Does not ask** |
| Ask | Asks too. Studio does not tell an extension that a chat is in Ask mode, so the change is not blocked by itself |

When there is no answer, or the prompt cannot be shown, nothing is changed. When several chats work at the same time, Studio does not say which one made the call: a chat that is not on Autopilot is then asked.

## Where the token and the data go

- The token is kept in the system's keystore. It is not written to `mcp.config.json`, and the settings page can replace or remove it but not show it. It is given to the core's own process when you press Connect, and sent only to GitHub.
- **Sign out** deletes a sign-in on this computer. To end the access at GitHub too, revoke the app under [Authorized OAuth Apps](https://github.com/settings/applications).
- Studio does not show why a server failed to connect. If Connect does nothing, save the token again to see what GitHub says.
- What the assistant reads is sent to the AI provider you chose. That includes the content of private repositories the token can read.
- Issues, comments and files can be written by other people, and may contain text meant to mislead the assistant. Keep that in mind before using Autopilot with a token that can write.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

- Unit tests for the definition here, and for the token, the connection, the prompt and refused changes in the [core](../core).
- Against GitHub's server from the Rosetta Studio 2.0.0 desktop app on Linux; screenshots in [`evidence/`](evidence). On that machine a proxy put the real token into the requests, so the keystore held a placeholder. This was version 0.1.0, with a token.
- The browser sign-in in the same app, with a **stand-in** for GitHub's sign-in (images 6 and 7) and GitHub's real server for the tools. **Not yet tested with a real GitHub sign-in.**

## Logo

`assets/logo.svg` is the GitHub logo as packaged by [SVG Logos](https://github.com/gilbarbara/logos) (CC0). It is GitHub's trademark and is used only to name the connector.
