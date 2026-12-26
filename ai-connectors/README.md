# AI connectors

Each folder is one extension that gives Studio's AI assistant the tools of one app or data source, through an MCP server. Nothing in Studio itself has to change for them.

How a connector is built:

- Its `main.js` registers the server with `api.ai.mcp.addServer`. It is then listed under **Settings → AI → MCP Servers** while the extension is on.
- The server is bundled in `vendor/` and runs with Studio's own Node (`process.execPath` with `ELECTRON_RUN_AS_NODE=1`), so the user installs nothing. Studio 2.0 is on Electron 31, which is **Node 20**: pick a server release that supports it.
- Keys and tokens go in Studio's keystore (`api.studio.SecureStorageService`), as Rosetta Inlet's do. They are never in the code or in `mcp.config.json`.
- **Studio gives MCP tools to the assistant in Ask mode as well and asks nothing before they run.** So a connector leaves out tools that change something, unless its README says otherwise.
- `category` is `ai-connector`; the zip is built with `npm run pack -- ai-connectors/<name>`.

| Extension | Folder | Needs a key |
|---|---|---|
| [Local files](local-files) | `ai-connectors/local-files` | no |
