# AI connectors

Connectors for Studio's built-in AI assistant. Each one is an extension that adds an MCP server with the tools of one app or data source, listed under **Settings → AI Settings → MCP Servers**. Nothing in Studio itself has to change for them.

<!-- ai-connector-list start: built by `npm run lists` from each ai-connectors/<folder>; edit those, not this table -->
| Extension | Folder | Needs a key |
|---|---|---|
| [Rosetta AI connectors](core) | `ai-connectors/core` | no |
| [Chrome DevTools](chrome-devtools) | `ai-connectors/chrome-devtools` | no (needs Node.js) |
| [Context7](context7) | `ai-connectors/context7` | no (a key is optional) |
| [DataHub](datahub) | `ai-connectors/datahub` | no (browser sign-in), or a DataHub access token |
| [Exa](exa) | `ai-connectors/exa` | no (a key is optional) |
| [Figma](figma) | `ai-connectors/figma` | no, but a Dev or Full seat on a paid Figma plan |
| [Firebase](firebase) | `ai-connectors/firebase` | no (needs Node.js) |
| [Firecrawl](firecrawl) | `ai-connectors/firecrawl` | no (a key is optional) |
| [GitHub](github) | `ai-connectors/github` | GitHub token, or a browser sign-in |
| [GitLab](gitlab) | `ai-connectors/gitlab` | no (browser sign-in) |
| [Grafana](grafana) | `ai-connectors/grafana` | no (browser sign-in, or none for a Grafana on your computer) |
| [Hugging Face](hugging-face) | `ai-connectors/hugging-face` | no (browser sign-in optional), or a Hugging Face token |
| [Metabase](metabase) | `ai-connectors/metabase` | no (browser sign-in) |
| [n8n](n8n) | `ai-connectors/n8n` | yes (your n8n's access token) |
| [Playwright](playwright) | `ai-connectors/playwright` | no (needs Node.js) |
| [Prefect](prefect) | `ai-connectors/prefect` | no (browser sign-in, or none for a Prefect server of your own) |
| [Slack](slack) | `ai-connectors/slack` | Slack User OAuth Token (xoxp) |
| [Supabase](supabase) | `ai-connectors/supabase` | no (browser sign-in, or none for a Supabase on your computer) |
| [Tavily](tavily) | `ai-connectors/tavily` | no (browser sign-in), or a Tavily API key |
<!-- ai-connector-list end -->

## Adding a connector

Add only its folder `ai-connectors/<name>/` and its zip in `dist/` (`npm run pack -- ai-connectors/<name>`). `category` in its `package.json` is `ai-connector`. Its `listing.json` has the text for the lists: `readme` (what it adds) and `key` (the key or token it needs, or `no`). Its screenshots go in `evidence/`.

Leave `registry.json`, `README.md`, `EVIDENCE.md` and the table above alone: the Lists workflow builds them from the folders after merge, so pull requests for different connectors don't clash.

## What a connector is

A definition that plugs into the [core](core), as an Inlet source does. The core gives it its place on the **AI connectors** page in Settings, keeps its keys, runs its server and asks before changes. A connector lists `rosetta-studio.ai-connectors` in `extensionDependencies` and has a `connector.json` and a short `main.js`; copy an existing folder.

```json
{
  "id": "example",
  "name": "Example",
  "description": "What it does.",
  "server": { "url": "https://mcp.example.com/", "headers": { "Authorization": "Bearer {token}" } },
  "target": "{owner}/{repo}",
  "settings": [{ "key": "token", "label": "Example token", "type": "secret", "required": true, "help": "What it must be allowed to do.", "link": "https://example.com/tokens" }]
}
```

- `server.url` is a hosted MCP server. Where the address differs by region or customer, it is one setting alone, such as `"{address}"`, of the type `text` and `required`; its `default` is filled in. A new address forgets the saved keys and sign-in. It can also be a server on the user's own computer (`http://localhost:<port>/…`), which needs no https and no sign-in. A header whose setting is empty is left out. `server.script` is a server file in the connector's folder, run on the Node inside Studio's Electron (Node 20), so users need no Node or npx. `server.command` starts a program on the user's computer instead, such as `npx`; `server.needs` is the sentence shown when it is not there, such as what to install. The last two take `args` and `env`.
- Setting types are `text`, `secret` (kept in Studio's keystore) and `folders`. `{key}` in `headers`, `args` or `env` is replaced by the setting's value; `{folders}` alone in an argument becomes one argument per folder. A secret may not be in `args`.
- `target` names the arguments that say what a tool changes. "Allow for this chat" covers the same tool on the same target; without them, only the one call.

## Keys and changes

- Keys and tokens go in Studio's keystore. They are in the server entry only while the server starts, because Studio shows that entry to its window. A key of a hosted server is checked with the server before it is saved.
- **Studio itself asks nothing before an MCP tool runs, in Ask mode as well.** For a hosted server the core asks first, with Studio's own Allow or Deny prompt, before every tool the server does not mark as read-only. It does not ask in Autopilot.
- For `server.command` the core asks like for a hosted server. For `server.script` it does **not** ask: use that only for tools that change nothing, or have the server ask itself.
- `"signIn": true` is for a hosted server that signs in with the browser (OAuth 2.0 with PKCE, where an app can register itself). The token takes the place of `{token}` in `headers`, so no setting is needed. To let the user paste a token instead, add a `secret` setting with the key `token` that is not `required`. Where an app cannot register itself, `signIn` is an object with `clientId`, `scopes`, `tokenUrl`, and `deviceUrl` (the user types a short code; no secret) or `authorizeUrl` (with `clientSecret`, `issuer`, extra `params`, and a `port` when the return address must be `http://localhost:<port>/callback`); see [`github`](github/connector.json). In `main.js`, check that the core's `apiVersion` is at least 2, or 3 for the object.

- `assets/logo.svg` (or `logo.png`, up to 200 KB) is the logo on the AI connectors page. Use the company's own logo from a source that allows it, such as [Simple Icons](https://simpleicons.org), [SVG Logos](https://github.com/gilbarbara/logos) or the company's press kit, do not change it, and name the source in the connector's README.

## Testing

`npm test` runs the unit tests. [e2e/](e2e) has a test in the desktop app, which the **AI connectors app test** workflow runs on pull requests that touch `ai-connectors/`.
