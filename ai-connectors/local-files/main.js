// Local files: adds the official MCP Filesystem server to Settings > AI >
// MCP Servers, read-only and limited to Studio's projects folder. The server
// is bundled (vendor/server.js) and runs with Studio's own Node, so nothing
// else has to be installed.
const fs = require('node:fs');
const path = require('node:path');

const SERVER_ID = 'local-files';

exports.activate = async (api) => {
  const script = path.join(api.extension.location || __dirname, 'vendor', 'server.js');

  const projectsFolder = async () => {
    const { projectsDirectory } = await api.studio.SettingsService.loadSettings();
    if (!projectsDirectory) throw new Error('Studio has no projects folder set (Settings > General)');
    return path.resolve(projectsDirectory);
  };

  // The script, then the one folder the server may open. The array is kept
  // and changed in place: Studio reads it when it starts the server, after
  // asking for the command below.
  const args = [script, await projectsFolder()];

  api.ai.mcp.addServer(SERVER_ID, {
    name: 'Local files',
    description: "List, search and read the files in Studio's projects folder (read-only)",
    disabled: false,
    transport: 'stdio',
    command: process.execPath,
    args,
    // Studio's program then runs as plain Node instead of opening a window.
    env: { ELECTRON_RUN_AS_NODE: '1' },
  });

  // Runs each time the server is started, so a projects folder changed in
  // the settings counts from the next Connect on.
  api.ai.mcp.setServerCommand(SERVER_ID, async () => {
    const folder = await projectsFolder();
    if (!fs.existsSync(folder)) throw new Error(`The projects folder does not exist: ${folder}`);
    args[1] = folder;
    return process.execPath;
  });
};
