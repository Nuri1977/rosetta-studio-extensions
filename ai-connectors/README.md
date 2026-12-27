# AI connectors

Each folder is one extension that gives Studio's AI assistant the tools of one app or data source, through an MCP server. Nothing in Studio itself has to change for them.

How a connector is built:

- Its `main.js` registers the server with `api.ai.mcp.addServer`. It is then listed under **Settings → AI → MCP Servers** while the extension is on.
- What it runs is in the extension and uses Studio's own Node (`process.execPath` with `ELECTRON_RUN_AS_NODE=1`), so the user installs nothing. Studio 2.0 is on Electron 31, which is **Node 20**. A server that its maker hosts is reached through a small bridge, as in [github](github).
- Keys and tokens go in Studio's keystore (`api.studio.SecureStorageService`), as Rosetta Inlet's do. They are never in the code or in `mcp.config.json`. **Studio sends the whole server entry, `env` and `headers` included, to its window**, so a key is not left in there either: see `setServerCommand` in [github/main.js](github/main.js).
- **Studio gives MCP tools to the assistant in Ask mode as well and asks nothing before they run.** So a connector asks for itself before a tool that changes something, with Studio's own prompt (`TerminalConfirmGate`, which follows Autopilot), as [github/approvals.js](github/approvals.js) does, or leaves such tools out.
- `category` is `ai-connector`; the zip is built with `npm run pack -- ai-connectors/<name>`.

Studio's built-in AI is the core that every connector plugs into, so there is no core extension to install.

To add one, add only its folder `ai-connectors/<name>/` and its zip in `dist/`. The folder has a `listing.json` with the text for the lists: `readme` (what it adds) and `key` (the key or token it needs, or `no`). Leave `registry.json`, `README.md`, `EVIDENCE.md` and the table below alone: the Lists workflow builds them from the folders after merge, so pull requests for different connectors don't clash.

<!-- ai-connector-list start: built by `npm run lists` from each ai-connectors/<folder>; edit those, not this table -->
| Extension | Folder | Needs a key |
|---|---|---|
| [GitHub](github) | `ai-connectors/github` | GitHub token |
<!-- ai-connector-list end -->
