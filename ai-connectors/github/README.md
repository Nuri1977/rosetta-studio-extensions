# GitHub for Rosetta Studio

Lets Studio's AI assistant read your GitHub repositories, files, commits, issues and pull requests, in every chat. It uses [GitHub's official MCP server](https://github.com/github/github-mcp-server), the one GitHub hosts at `api.githubcopilot.com`. No Docker, no `npx`.

## Install

1. **Settings → Extensions → Install from file**, pick `rosetta-studio.github-<version>.zip` from this repository's `dist/` folder, and switch it on.
2. Create a [fine-grained token](https://github.com/settings/personal-access-tokens/new) for the repositories the assistant may read, with these repository permissions set to **Read-only**: Contents, Issues, Pull requests and Metadata.
3. **Settings → AI connectors → GitHub**: paste the token and press **Save**. The token is checked with GitHub first.
4. **Settings → AI Settings → MCP Servers**, press **Connect** next to GitHub. Studio does not connect MCP servers by itself, so do this again after a restart.
5. Ask in any chat, for example: *Use the GitHub tools to list the last 3 commits of my-name/my-repo.*

## What it can do

25 tools of the server's `context`, `repos`, `issues` and `pull_requests` toolsets: read files, commits, branches, tags and releases, read and list issues and pull requests, and search code, commits, issues, pull requests, repositories. What they reach depends on the token.

## What it cannot do

**Change anything on GitHub**, even with a token that could. The server is asked for its read-only mode, and the extension itself drops every tool that GitHub does not mark as read-only and refuses calls to it. Studio gives MCP tools to the assistant in Ask mode too and does not ask before they run.

## Where the token and the data go

- The token is kept in the system's keystore. It is not written to `mcp.config.json`, and the settings page can replace or remove it but not show it. It is given to the extension's own process (`bridge.js`) when you press Connect, and sent only to GitHub. After replacing or removing it, press Disconnect.
- Studio does not show why a server failed to connect. If Connect does nothing, save the token again to see what GitHub says.
- What the assistant reads is sent to the AI provider you chose. That includes the content of private repositories the token can read.
- Issues, comments and files can be written by other people, and may contain text meant to mislead the assistant.
- `HTTPS_PROXY` and `NO_PROXY` are followed where they are set.

## Tested

- Unit tests for the token, the bridge, the read-only filter and refused calls.
- Against GitHub's server from the Rosetta Studio 2.0.0 desktop app on Linux; screenshots in [`evidence/`](evidence). On that machine a proxy put the real token into the requests, so the keystore held a placeholder.
