# AI connector: Local files

`rosetta-studio.ai-connector-filesystem`

Lets Studio's AI assistant list, read, search and edit files in the folders you pick, such as your dbt project folder. It can reach nothing outside those folders. It needs no key.

## Use it

1. Install and switch on **Rosetta AI connectors** (`rosetta-studio.ai-connectors`), then this extension (Settings → Extensions → Install from file).
2. Open **Settings → AI connectors**, press **Add folder** under Local files and pick a folder.
3. Switch Local files on. Its status turns to Connected and it shows in **Settings → AI Settings → MCP Servers**.
4. Ask the assistant about the files, for example "List the .sql files in my project folder".

The server's tools include `list_directory`, `directory_tree`, `read_text_file`, `search_files`, `get_file_info`, `write_file`, `edit_file`, `create_directory` and `move_file` (18 in all). The write tools change files, so review what the assistant does in the chat.

## What is inside

`server/index.mjs` is the open source [Filesystem MCP server](https://github.com/modelcontextprotocol/servers/tree/main/src/filesystem) (`@modelcontextprotocol/server-filesystem` 2.6.0, MIT, moving to Apache-2.0) and the packages it uses, bundled into one file that runs on the Node inside Studio's Electron. Their licences are in `server/THIRD_PARTY_NOTICES.txt`. `node ai-connectors/connector-filesystem/tools/bundle-server.mjs` rebuilds it.

## Tested

In the Rosetta Studio desktop app (Electron, Playwright, `rosettadb/dbt-studio` dev): installed, switched on from the AI connectors page, listed under MCP Servers, and started by Studio's own MCP client, which lists its 18 tools. [Screenshots](evidence). The assistant using it in a chat runs in the AI connectors app test workflow with an AI key from the repository's secrets.
