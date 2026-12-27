// GitHub: adds GitHub's official MCP server to Settings > AI Settings >
// MCP Servers. GitHub hosts that server, so what runs here is bridge.js, with
// Studio's own Node: it passes the messages on and adds the user's token.
const path = require('node:path');
const { createApprover, listen } = require('./approvals.js');
const { checkToken } = require('./bridge.js');

// Not "github": a server the user added under that name would be replaced.
const SERVER_ID = 'github-connector';
const TOKEN_ACCOUNT = 'ai-connector-github-token';
const TOKEN_VARIABLE = 'ROSETTA_GITHUB_CONNECTOR_TOKEN';

// `check` is replaced in the tests.
exports.activate = async (api, check = checkToken) => {
  const keystore = api.studio.SecureStorageService;

  // Studio's program then runs as plain Node instead of opening a window.
  const env = { ELECTRON_RUN_AS_NODE: '1' };

  // Where the bridge asks before it changes something.
  const approvals = await listen(createApprover(api.studio));
  api.subscriptions.push(approvals);
  env.ROSETTA_GITHUB_CONNECTOR_APPROVALS = approvals.address;

  api.ai.mcp.addServer(SERVER_ID, {
    name: 'GitHub',
    description: 'Read and change repositories, files, issues and pull requests on GitHub. Changes ask first, except in Autopilot',
    disabled: false,
    transport: 'stdio',
    command: process.execPath,
    args: [path.join(api.extension.location || __dirname, 'bridge.js')],
    env,
  });

  // Runs each time the server is started. Studio reads `env` right after
  // this answers, and also hands it to its window whenever the list of
  // servers is shown. So the token is in it only for the start itself:
  // setImmediate comes after Studio's read and before any other request.
  api.ai.mcp.setServerCommand(SERVER_ID, async () => {
    const token = await keystore.getCredential(TOKEN_ACCOUNT);
    if (!token) throw new Error('No GitHub token yet. Add one under Settings > AI connectors > GitHub, then press Connect.');
    env[TOKEN_VARIABLE] = token;
    setImmediate(() => { delete env[TOKEN_VARIABLE]; });
    return process.execPath;
  });

  // Channels of the settings page. The saved token is never sent to it.
  api.ipc.handle('github-connector:has-token', async () => !!(await keystore.getCredential(TOKEN_ACCOUNT)));
  api.ipc.handle('github-connector:save-token', async (_event, value) => {
    const token = String(value || '').trim();
    if (!/^[\x21-\x7e]+$/.test(token)) throw new Error('That does not look like a GitHub token');
    // Studio only logs why a server did not connect, so a wrong token is
    // reported here, where the user sees it.
    await check(token);
    await keystore.setCredential(TOKEN_ACCOUNT, token);
  });
  api.ipc.handle('github-connector:remove-token', () => keystore.deleteCredential(TOKEN_ACCOUNT));
};
