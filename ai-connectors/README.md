# AI connectors

Connectors for Studio's built-in AI assistant. Each one is an extension that adds an MCP server with the tools of one app or data source, listed under **Settings → AI Settings → MCP Servers**. Nothing in Studio itself has to change for them.

<!-- ai-connector-list start: built by `npm run lists` from each ai-connectors/<folder>; edit those, not this table -->
| Extension | Folder | Needs a key |
|---|---|---|
| [Rosetta AI connectors](core) | `ai-connectors/core` | no |
<!-- ai-connector-list end -->

## Adding a connector

Add only its folder `ai-connectors/<name>/` and its zip in `dist/` (`npm run pack -- ai-connectors/<name>`). `category` in its `package.json` is `ai-connector`. Its `listing.json` has the text for the lists: `readme` (what it adds) and `key` (the key or token it needs, or `no`). Its screenshots go in `evidence/`.

Leave `registry.json`, `README.md`, `EVIDENCE.md` and the table above alone: the Lists workflow builds them from the folders after merge, so pull requests for different connectors don't clash.

## Two ways to build one

**Plug into the core.** The [core](core) gives a connector its switch and settings on the **AI connectors** page. The connector lists `rosetta-studio.ai-connectors` in `extensionDependencies` and has a `connector.json` and a short `main.js`:

```js
const connectors = api.extensions.getExports('rosetta-studio.ai-connectors');
api.subscriptions.push(connectors.registerConnector(require('./connector.json'), { baseDir: __dirname }));
```

```json
{
  "id": "example",
  "name": "Example",
  "description": "What it does.",
  "server": { "script": "server/index.mjs", "args": ["{folders}"], "env": {} },
  "settings": [{ "key": "folders", "label": "Folders the assistant may use", "type": "folders", "required": true }]
}
```

- `server.script` is a file in the connector's folder, run on the Node inside Studio's Electron (Node 20), so users need no Node or npx. `server.command` runs a program instead.
- Setting types are `text`, `secret` (kept in Studio's keystore) and `folders`. `{key}` in `args` or `env` is replaced by the setting's value; `{folders}` alone in an argument becomes one argument per folder.
- The server is added only when the connector is switched on and every required setting is filled in.

**Stand alone**, with `api.ai.mcp.addServer` in its own `main.js`, when it needs more than the core offers, such as asking before a change.

## Keys and changes

- Keys and tokens go in Studio's keystore, never in the code or in `mcp.config.json`. Studio also sends the whole server entry, `env` and `headers` included, to its window, so a key should not stay in the entry. The core does not handle this yet: a `secret` used in `env` stays there while the connector is on.
- **Studio gives MCP tools to the assistant in Ask mode as well and asks nothing before they run.** A connector whose tools change something has to ask for itself, with Studio's `TerminalConfirmGate`, which follows Autopilot. The core does not do this yet.
- Hosted servers that need an OAuth sign-in wait for OAuth support in Studio's MCP client.

## Testing

`npm test` runs the unit tests. [e2e/](e2e) has a test in the desktop app, which the **AI connectors app test** workflow runs on pull requests that touch `ai-connectors/`. Started by hand, it also tries a chat with the repository secrets `GEMINI_API_KEY` and `NVIDIA_NIM_API_KEY`.
