'use strict';
// Unit tests of the AI connectors core, with a stand-in for Studio's MCP
// registry and keystore.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { validateDefinition, missingSettings, expandArgs, buildServerEntry, createConnectors, SERVER_PREFIX } = require('../lib/connectors');
const core = require('../main');

const definition = {
  id: 'demo',
  name: 'Demo',
  description: 'A demo connector',
  server: { script: 'server/index.mjs', args: ['--root', '{folders}', '--team={team}'], env: { DEMO_TOKEN: '{token}' } },
  settings: [
    { key: 'folders', type: 'folders', required: true },
    { key: 'team', type: 'text' },
    { key: 'token', type: 'secret', required: true },
  ],
};

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'ai-connectors-'));

const fakeMcp = () => {
  const servers = new Map();
  const commands = new Map();
  return {
    servers,
    commands,
    addServer: (id, entry) => {
      if (servers.has(id)) throw new Error(`taken: ${id}`);
      servers.set(id, entry);
      return { dispose: () => servers.delete(id) };
    },
    setServerCommand: (id, resolve) => {
      commands.set(id, resolve);
      return { dispose: () => commands.delete(id) };
    },
  };
};

const fakeSecrets = () => {
  const map = new Map();
  return {
    map,
    get: async (id, key) => map.get(`${id}/${key}`) || null,
    set: async (id, key, value) => map.set(`${id}/${key}`, value),
    remove: async (id, key) => map.delete(`${id}/${key}`),
  };
};

test('a good definition passes and a bad one is explained', () => {
  assert.deepEqual(validateDefinition(definition), []);
  const problems = validateDefinition({ id: 'Bad Id', server: { args: ['{nope}'] }, settings: [{ key: 'x', type: 'color' }] });
  const text = problems.join('\n');
  assert.match(text, /"id"/);
  assert.match(text, /"name" is missing/);
  assert.match(text, /needs a "script"/);
  assert.match(text, /unknown type: color/);
  assert.match(text, /\{nope\}/);
});

test('folders expand to one argument each and text is put in place', () => {
  assert.deepEqual(expandArgs(['--root', '{folders}', '--team={team}'], { folders: ['/a', '/b'], team: 'data' }), ['--root', '/a', '/b', '--team=data']);
});

test('a script connector runs on Studio\'s own Node', () => {
  const entry = buildServerEntry(definition, { folders: ['/a'], team: 't', token: 's3cret' }, { baseDir: '/ext', execPath: '/Studio' });
  assert.equal(entry.transport, 'stdio');
  assert.equal(entry.command, '/Studio');
  assert.deepEqual(entry.args, [path.join('/ext', 'server/index.mjs'), '--root', '/a', '--team=t']);
  assert.equal(entry.env.ELECTRON_RUN_AS_NODE, '1');
  assert.equal(entry.env.DEMO_TOKEN, 's3cret');
});

test('required settings are listed until they are filled in', () => {
  assert.deepEqual(missingSettings(definition, {}), ['folders', 'token']);
  assert.deepEqual(missingSettings(definition, { folders: ['/a'], token: 'x' }), []);
});

test('the server is added only when switched on and set up, and goes away when switched off', async () => {
  const mcp = fakeMcp();
  const secrets = fakeSecrets();
  const connectors = createConnectors({ storagePath: tmp(), mcp, secrets, execPath: '/Studio' });
  const registration = connectors.registerConnector(definition, { baseDir: '/ext' });
  await registration.ready;
  assert.equal(mcp.servers.size, 0);

  let view = await connectors.save('demo', { enabled: true, values: { folders: ['/data'] } });
  assert.equal(view.running, false);
  assert.match(view.error, /token/);

  view = await connectors.save('demo', { values: { token: 's3cret', team: 'x' } });
  assert.equal(view.running, true);
  const entry = mcp.servers.get(`${SERVER_PREFIX}demo`);
  assert.equal(entry.env.DEMO_TOKEN, 's3cret');
  assert.equal(mcp.commands.get(`${SERVER_PREFIX}demo`)(), '/Studio');

  // The screen never gets the secret back, only that it is saved.
  const field = view.settings.find((f) => f.key === 'token');
  assert.equal(field.value, undefined);
  assert.equal(field.isSet, true);
  assert.ok(!JSON.stringify(view).includes('s3cret'));

  // An empty secret keeps the saved one.
  await connectors.save('demo', { values: { token: '' } });
  assert.equal(secrets.map.get('demo/token'), 's3cret');

  await connectors.save('demo', { enabled: false });
  assert.equal(mcp.servers.size, 0);

  await connectors.save('demo', { enabled: true });
  assert.equal(mcp.servers.size, 1);
  registration.dispose();
  assert.equal(mcp.servers.size, 0);
  assert.deepEqual(await connectors.list(), []);
});

test('settings are kept between starts, secrets are not in the file', async () => {
  const storagePath = tmp();
  const secrets = fakeSecrets();
  const first = createConnectors({ storagePath, mcp: fakeMcp(), secrets, execPath: '/Studio' });
  await first.registerConnector(definition, { baseDir: '/ext' }).ready;
  await first.save('demo', { enabled: true, values: { folders: '/a\n/b', token: 's3cret' } });
  assert.ok(!fs.readFileSync(path.join(storagePath, 'settings.json'), 'utf8').includes('s3cret'));

  const mcp = fakeMcp();
  const second = createConnectors({ storagePath, mcp, secrets, execPath: '/Studio' });
  await second.registerConnector(definition, { baseDir: '/ext' }).ready;
  assert.deepEqual(mcp.servers.get(`${SERVER_PREFIX}demo`).args.slice(1, 4), ['--root', '/a', '/b']);

  await second.forget('demo');
  assert.equal(mcp.servers.size, 0);
  assert.equal(secrets.map.size, 0);
});

test('the same id cannot be registered twice', async () => {
  const connectors = createConnectors({ storagePath: tmp(), mcp: fakeMcp(), secrets: fakeSecrets(), execPath: '/Studio' });
  await connectors.registerConnector(definition, {}).ready;
  assert.throws(() => connectors.registerConnector(definition, {}), /already registered/);
});

test('activate wires the channels and exports registerConnector', async () => {
  const handlers = new Map();
  const mcp = fakeMcp();
  const subscriptions = [];
  const api = {
    storagePath: tmp(),
    subscriptions,
    ai: { mcp },
    studio: {},
    ipc: { handle: (channel, fn) => handlers.set(channel, fn) },
    log: { warn() {}, info() {} },
  };
  const exported = core.activate(api);
  assert.equal(typeof exported.registerConnector, 'function');
  assert.deepEqual([...handlers.keys()].sort(), ['ai-connectors:forget', 'ai-connectors:list', 'ai-connectors:pick-folders', 'ai-connectors:save']);
  await exported.registerConnector(definition, { baseDir: '/ext' }).ready;
  const saved = await handlers.get('ai-connectors:save')(null, 'demo', { enabled: true, values: { folders: ['/a'], token: 'k' } });
  assert.equal(saved.running, true);
  assert.equal(mcp.servers.get(`${SERVER_PREFIX}demo`).command, process.execPath);
  for (const s of subscriptions.reverse()) s.dispose();
  assert.equal(mcp.servers.size, 0);
});
