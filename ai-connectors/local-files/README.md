# Local files for Rosetta Studio

Lets Studio's AI assistant list, search and read the files in your **projects folder**, in every chat. It uses the official [MCP Filesystem server](https://github.com/modelcontextprotocol/servers/tree/main/src/filesystem) (release 1.0.0), bundled with the extension. No key, no Docker, no `npx`.

## Install

1. **Settings → Extensions → Install from file**, pick `rosetta-studio.local-files-<version>.zip` from this repository's `dist/` folder, and switch it on.
2. **Settings → AI → MCP Servers**, press **Connect** next to Local files. Studio does not connect MCP servers by itself, so do this again after a restart.
3. Ask in any chat, for example: *Use the local files tools to read dbt_project.yml in my project.*

## What it can do

`list_allowed_directories`, `list_directory`, `list_directory_with_sizes`, `directory_tree`, `search_files` (by name, not content), `get_file_info`, `read_text_file`, `read_multiple_files`, `read_media_file` and the older `read_file`.

## What it cannot do

- **Change anything.** The server's `write_file`, `edit_file`, `create_directory` and `move_file` are left out, because Studio gives MCP tools to the assistant in Ask mode too and does not ask before they run.
- **Leave the projects folder.** Other paths, `..` and links that point outside are refused. The folder is the one under Settings → General; after changing it, press Disconnect and Connect.

What the assistant reads is sent to the AI provider you chose. That includes any secrets in files of the projects folder, such as a `.env` file.

## Building the bundled server

`npm run build:vendor` rebuilds `vendor/server.js` from the versions pinned in `.build/package.json`. Release 1.0.0 is used because the 2.x releases need Node 24 and Studio 2.0 (Electron 31) runs Node 20. Licenses are in `vendor/LICENSES.md`.

## Tested

- Unit tests that start the bundled server and speak MCP to it: the list of tools, reading and searching, refused writes, and refused paths outside the folder. Also run with Electron 31's Node 20.
- In the Rosetta Studio 2.0.0 desktop app on Linux; screenshots in [`evidence/`](evidence).
