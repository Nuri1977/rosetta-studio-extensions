'use strict';
// Main half of Rosetta AI connectors: connectors that give Studio's AI
// assistant tools from MCP servers (files, code, chat, project tools, data).
//
// A connector is its own extension. Its manifest lists
// "extensionDependencies": ["rosetta-studio.ai-connectors"], and its main
// half does:
//
//   const connectors = api.extensions.getExports('rosetta-studio.ai-connectors');
//   api.subscriptions.push(connectors.registerConnector(require('./connector.json'), { baseDir: __dirname }));
//
// The user switches each connector on and fills in its settings on the
// AI connectors page in Settings; the core then adds the connector's MCP
// server to Settings > AI > MCP Servers, where the assistant picks it up.

const { createApprover, listen } = require('./lib/approvals');
const { checkServer } = require('./lib/bridge');
const { createConnectors } = require('./lib/connectors');
const { renew, runsOut, startSignIn } = require('./lib/signin');

const API_VERSION = 7; // 2: "signIn"; 3: "signIn" with the user's own app; 4: "signInOptional", and an app on this computer; 5: an address on this computer; 6: choices Gemini refuses; 7: a program on this computer asks too

// Secret settings (API keys, tokens) go to Studio's keystore, never to a file.
const createSecrets = (api) => {
  const keystore = api.studio && api.studio.SecureStorageService;
  const account = (id, key) => `ai-connectors-${id}-${key}`;
  const memory = new Map(); // when the keystore is missing (tests)
  return {
    get: async (id, key) => (keystore ? keystore.getCredential(account(id, key)) : memory.get(account(id, key)) || null),
    set: async (id, key, value) => (keystore ? keystore.setCredential(account(id, key), value) : memory.set(account(id, key), value)),
    remove: async (id, key) => (keystore ? keystore.deleteCredential(account(id, key)) : memory.delete(account(id, key))),
  };
};

// Lets the screen open the system's folder picker.
const pickFolders = async (api) => {
  let electron;
  try {
    electron = require('electron'); // eslint-disable-line global-require
  } catch (error) {
    return [];
  }
  const window = api.windows && api.windows.getMainWindow ? api.windows.getMainWindow() : null;
  const result = await electron.dialog.showOpenDialog(window || undefined, { properties: ['openDirectory', 'multiSelections'] });
  return result.canceled ? [] : result.filePaths;
};

// The user's own browser, where they may be signed in already.
const openBrowser = (url) => require('electron').shell.openExternal(url); // eslint-disable-line global-require

exports.activate = (api) => {
  // Opened when the first hosted server starts.
  let listener = null;
  const approvals = async (id) => {
    listener = listener || listen(createApprover(api.studio, (connector) => core.find(connector)), (connector) => core.renewedHeaders(connector));
    const { address, keyFor } = await listener;
    return { approvals: address, key: keyFor(id) };
  };

  const core = createConnectors({
    storagePath: api.storagePath,
    mcp: api.ai.mcp,
    secrets: createSecrets(api),
    execPath: process.execPath,
    approvals,
    check: checkServer,
    signIn: { start: ({ url, own }) => startSignIn({ url, own, openBrowser }), renew, runsOut },
    log: api.log || console,
  });

  const handle = (channel, fn) => api.ipc.handle(channel, (_event, ...args) => fn(...args));
  handle('ai-connectors:list', () => core.list());
  handle('ai-connectors:save', (id, change) => core.save(id, change));
  handle('ai-connectors:forget', (id) => core.forget(id));
  handle('ai-connectors:sign-in', (id) => core.signIn(id));
  handle('ai-connectors:sign-in-code', (id) => core.signInCode(id));
  handle('ai-connectors:cancel-sign-in', (id) => core.cancelSignIn(id));
  handle('ai-connectors:pick-folders', () => pickFolders(api));

  api.subscriptions.push({
    dispose: () => {
      core.stopAll();
      if (listener) listener.then((open) => open.dispose(), () => undefined);
    },
  });

  return {
    apiVersion: API_VERSION,
    registerConnector: (definition, options = {}) => core.registerConnector(definition, options),
    listConnectors: () => core.list(),
  };
};

exports.deactivate = () => {};
