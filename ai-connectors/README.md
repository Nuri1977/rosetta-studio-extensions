# Rosetta AI connectors

Connectors for Rosetta Studio's AI assistant. Each connector adds an MCP server with tools from another app or from your folders. You switch a connector on and fill in its settings on the **AI connectors** page in Settings; the core then adds its server to **Settings → AI Settings → MCP Servers**, where the assistant picks it up.

| Extension | Id | Folder | What it does |
|---|---|---|---|
| [Rosetta AI connectors](core) | `rosetta-studio.ai-connectors` | `ai-connectors/core` | The core: the AI connectors page in Settings, the settings of each connector (secrets in Studio's keystore), and the MCP server entry each connector adds |
| [AI connector: Local files](connector-filesystem) | `rosetta-studio.ai-connector-filesystem` | `ai-connectors/connector-filesystem` | Lets the assistant list, read, search and edit files in the folders you pick; no key; runs on Studio's own Node |

The AI connectors stay separate from the Database and Inlet extensions and share no code with them.

## How a connector is made

A connector is its own extension with `"extensionDependencies": ["rosetta-studio.ai-connectors"]`, a `connector.json` and a two-line `main.js`:

```js
const connectors = api.extensions.getExports('rosetta-studio.ai-connectors');
api.subscriptions.push(connectors.registerConnector(require('./connector.json'), { baseDir: __dirname }));
```

`connector.json` says which MCP server to start and which settings it needs:

```json
{
  "id": "filesystem",
  "name": "Local files",
  "description": "List, read, search and edit files in the folders you pick.",
  "server": { "script": "server/index.mjs", "args": ["{folders}"], "env": {} },
  "settings": [{ "key": "folders", "label": "Folders the assistant may use", "type": "folders", "required": true }]
}
```

- `server.script` is a file in the connector's folder, run on the Node inside Studio's Electron, so users need no Node or npx of their own. `server.command` runs a program instead (such as `npx` or `uvx`).
- Setting types are `text`, `secret` (kept in Studio's keystore, never in a file and never sent back to the page) and `folders`.
- `{key}` in `args` or `env` is replaced by the setting's value; `{folders}` alone in an argument becomes one argument per folder.
- The server is added only when the connector is switched on and every required setting is filled in, and it goes away when the connector or its extension is switched off.

Today connectors sign in with an API key, a token or nothing. Hosted servers that need an OAuth sign-in wait for OAuth support in Studio's MCP client.

## Testing

- Unit tests: `node --test` in each folder (or `npm test` at the root).
- In the desktop app: [e2e/](e2e) has a Playwright test that runs in a checkout of Studio. The **AI connectors app test** workflow builds Studio from `rosettadb/dbt-studio` and runs it on every pull request that touches `ai-connectors/`, and keeps the screenshots as a download on the run.
- With an AI key: start the workflow by hand (Actions → AI connectors app test → Run workflow). It adds an AI provider from the repository secrets `GEMINI_API_KEY` and `NVIDIA_NIM_API_KEY` and has the assistant use Local files in a chat. Add the keys under Settings → Secrets and variables → Actions; they never need to be pasted anywhere else.
