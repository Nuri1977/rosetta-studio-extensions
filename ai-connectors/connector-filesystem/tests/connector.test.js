'use strict';
// The Local files connector, end to end without Studio: it registers with
// the AI connectors core, the core builds the server entry, and the bundled
// server is started the way Studio starts it. A tool call lists a folder,
// and a path outside the folders is refused.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');

const core = require('../../core/main');
const connector = require('../main');

const coreApi = () => {
  const servers = new Map();
  const handlers = new Map();
  return {
    servers,
    handlers,
    storagePath: fs.mkdtempSync(path.join(os.tmpdir(), 'ai-conn-fs-')),
    subscriptions: [],
    studio: {},
    log: { warn() {} },
    ipc: { handle: (channel, fn) => handlers.set(channel, fn) },
    ai: {
      mcp: {
        addServer: (id, entry) => {
          servers.set(id, entry);
          return { dispose: () => servers.delete(id) };
        },
        setServerCommand: () => ({ dispose() {} }),
      },
    },
  };
};

// A tiny MCP client over stdio: one JSON message per line.
const startServer = (entry) => {
  // AI_CONNECTOR_NODE runs the server on another Node, such as Studio's Electron
  // (ELECTRON_RUN_AS_NODE=1 is in the entry's env).
  const child = spawn(process.env.AI_CONNECTOR_NODE || process.execPath, entry.args, { env: { ...process.env, ...entry.env }, stdio: ['pipe', 'pipe', 'pipe'] });
  let buffer = '';
  const waiting = new Map();
  child.stdout.on('data', (chunk) => {
    buffer += chunk;
    let at;
    while ((at = buffer.indexOf('\n')) >= 0) {
      const line = buffer.slice(0, at);
      buffer = buffer.slice(at + 1);
      if (!line.trim()) continue;
      const message = JSON.parse(line);
      if (message.id && waiting.has(message.id)) {
        waiting.get(message.id)(message);
        waiting.delete(message.id);
      }
    }
  });
  let next = 1;
  const request = (method, params) =>
    new Promise((resolve) => {
      const id = next++;
      waiting.set(id, resolve);
      child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`);
    });
  const notify = (method) => child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', method })}\n`);
  return { child, request, notify };
};

test('the connector registers and its server lists only the chosen folder', async () => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'dbt-project-'));
  fs.writeFileSync(path.join(folder, 'dbt_project.yml'), "name: 'jaffle_shop'\n");
  fs.mkdirSync(path.join(folder, 'models'));

  const api = coreApi();
  const exported = core.activate(api);
  const connectorApi = { subscriptions: [], extensions: { getExports: (id) => (id === 'rosetta-studio.ai-connectors' ? exported : undefined) } };
  connector.activate(connectorApi);
  await new Promise((r) => setTimeout(r, 20));

  const list = await api.handlers.get('ai-connectors:list')();
  assert.equal(list.length, 1);
  assert.equal(list[0].id, 'filesystem');
  assert.equal(list[0].running, false);

  const view = await api.handlers.get('ai-connectors:save')(null, 'filesystem', { enabled: true, values: { folders: [folder] } });
  assert.equal(view.running, true);
  const entry = api.servers.get('ai-connectors.filesystem');
  assert.equal(entry.name, 'Local files');
  assert.equal(entry.command, process.execPath);
  assert.ok(fs.existsSync(entry.args[0]));

  const server = startServer(entry);
  try {
    const init = await server.request('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '1' } });
    assert.ok(init.result.capabilities.tools);
    server.notify('notifications/initialized');
    const tools = await server.request('tools/list', {});
    const names = tools.result.tools.map((t) => t.name);
    for (const name of ['list_directory', 'read_text_file', 'search_files']) assert.ok(names.includes(name), name);

    const listing = await server.request('tools/call', { name: 'list_directory', arguments: { path: folder } });
    const text = listing.result.content.map((c) => c.text).join('\n');
    assert.match(text, /dbt_project\.yml/);
    assert.match(text, /\[DIR\] models/);

    const outside = await server.request('tools/call', { name: 'list_directory', arguments: { path: os.homedir() === folder ? '/' : '/etc' } });
    assert.ok(outside.result.isError, 'a folder outside the chosen ones is refused');
  } finally {
    server.child.kill();
  }

  for (const s of connectorApi.subscriptions) s.dispose();
  assert.equal(api.servers.size, 0);
});

test('without the core the connector says what to install', () => {
  assert.throws(() => connector.activate({ subscriptions: [], extensions: { getExports: () => undefined } }), /Rosetta AI connectors/);
});
