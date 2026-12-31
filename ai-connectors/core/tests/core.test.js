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
  assert.match(text, /needs a "url"/);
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
  // The secret is in the entry only while the server is started.
  assert.ok(!JSON.stringify(entry).includes('s3cret'));
  assert.equal(await mcp.commands.get(`${SERVER_PREFIX}demo`)(), '/Studio');
  assert.equal(entry.env.DEMO_TOKEN, 's3cret');
  await new Promise((done) => { setImmediate(done); });
  assert.ok(!JSON.stringify(entry).includes('s3cret'));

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
  assert.deepEqual([...handlers.keys()].sort(), ['ai-connectors:cancel-sign-in', 'ai-connectors:forget', 'ai-connectors:list', 'ai-connectors:pick-folders', 'ai-connectors:save', 'ai-connectors:sign-in', 'ai-connectors:sign-in-code']);
  await exported.registerConnector(definition, { baseDir: '/ext' }).ready;
  const saved = await handlers.get('ai-connectors:save')(null, 'demo', { enabled: true, values: { folders: ['/a'], token: 'k' } });
  assert.equal(saved.running, true);
  assert.equal(mcp.servers.get(`${SERVER_PREFIX}demo`).command, process.execPath);
  for (const s of subscriptions.reverse()) s.dispose();
  assert.equal(mcp.servers.size, 0);
});

const hostedDefinition = {
  id: 'cloud',
  name: 'Cloud',
  server: { url: 'https://mcp.example.com/', headers: { Authorization: 'Bearer {token}' } },
  settings: [{ key: 'token', label: 'Cloud token', type: 'secret', required: true }],
};

test('a hosted connector starts the bridge, which gets the token only at the start', async () => {
  const mcp = fakeMcp();
  const connectors = createConnectors({ storagePath: tmp(), mcp, secrets: fakeSecrets(), execPath: '/Studio', approvals: async () => ({ approvals: '/socket', key: 'k' }) });
  await connectors.registerConnector(hostedDefinition, {}).ready;
  const view = await connectors.save('cloud', { enabled: true, values: { token: ' s3cret \n' } });
  assert.equal(view.running, true);
  const entry = mcp.servers.get(`${SERVER_PREFIX}cloud`);
  assert.match(entry.args[0], /bridge\.js$/);
  assert.ok(!JSON.stringify(entry).includes('s3cret'));
  await mcp.commands.get(`${SERVER_PREFIX}cloud`)();
  assert.deepEqual(JSON.parse(entry.env.ROSETTA_AI_CONNECTOR), { connector: 'cloud', name: 'Cloud', url: 'https://mcp.example.com/', headers: { Authorization: 'Bearer s3cret' }, renews: false, approvals: '/socket', key: 'k' });
  await new Promise((done) => { setImmediate(done); });
  assert.ok(!JSON.stringify(entry).includes('s3cret'));

  const forgotten = await connectors.forget('cloud');
  assert.deepEqual([forgotten.enabled, forgotten.running, forgotten.settings[0].isSet], [false, false, false]);
});

test('a token the hosted server refuses is not saved', async () => {
  const secrets = fakeSecrets();
  const mcp = fakeMcp();
  const connectors = createConnectors({ storagePath: tmp(), mcp, secrets, execPath: '/Studio', check: async () => { throw new Error('refused'); } });
  await connectors.registerConnector(hostedDefinition, {}).ready;
  await assert.rejects(connectors.save('cloud', { enabled: true, values: { token: 'bad' } }), /refused/);
  await assert.rejects(connectors.save('cloud', { enabled: true, values: { token: 'two words' } }), /does not look like/);
  assert.equal(secrets.map.size, 0);
  assert.equal(mcp.servers.size, 0);
});

test('a sign-in can be optional: it starts without a token, and without its header', async () => {
  const definition = { ...hostedDefinition, signIn: true, signInOptional: true };
  assert.deepEqual(validateDefinition(definition), []);
  assert.deepEqual(missingSettings({ ...definition, settings: [] }, {}), []);
  assert.deepEqual(missingSettings({ ...definition, settings: [], signInOptional: false }, {}), ['the sign-in']);
  assert.match(validateDefinition({ ...hostedDefinition, signInOptional: true }).join(), /needs "signIn"/);
});

test('the server of an app on this computer needs no https, any other does', () => {
  const at = (url) => validateDefinition({ ...hostedDefinition, server: { ...hostedDefinition.server, url } });
  assert.deepEqual(at('http://127.0.0.1:3845/mcp'), []);
  for (const url of ['http://127.0.0.1.example.com/mcp', 'http://127.0.0.1:80@example.com/mcp', 'http://192.168.0.1:3845/mcp', 'http://127.0.0.1/mcp']) assert.match(at(url).join(), /https/, url);
});

test('a secret may not be in the arguments, and a hosted server needs https', () => {
  const text = validateDefinition({ ...definition, server: { script: 'x.mjs', args: ['--token={token}'] } }).join();
  assert.match(text, /may not be in "args"/);
  assert.match(validateDefinition({ ...hostedDefinition, server: { url: 'http://x' } }).join(), /https/);
});

test('an address of the user\'s own: https only, and a new one forgets the keys and the sign-in', async () => {
  const own = {
    ...hostedDefinition,
    signIn: true,
    server: { url: '{address}', headers: { Authorization: 'Bearer {token}', 'X-Extra': '{extra}' } },
    settings: [
      { key: 'address', type: 'text', required: true, default: 'https://us.example/mcp' },
      { key: 'token', type: 'secret', required: false },
      { key: 'extra', type: 'text', required: false },
    ],
  };
  assert.deepEqual(validateDefinition(own), []);
  assert.match(validateDefinition({ ...own, settings: own.settings.slice(1) }).join(), /must be a required setting/);
  assert.match(validateDefinition({ ...own, server: { ...own.server, url: 'https://{address}/mcp' } }).join(), /one setting alone/);

  const secrets = fakeSecrets();
  const seen = [];
  let finish;
  const connectors = createConnectors({
    storagePath: tmp(), mcp: fakeMcp(), secrets, execPath: '/Studio', check: async (server) => { seen.push(server); },
    signIn: { start: async ({ url }) => { seen.push({ start: url }); let cancel; const done = new Promise((resolve, reject) => { finish = () => resolve({ token: 'signed', refresh: 'r', session: 's' }); cancel = () => reject(new Error('cancelled')); }); return { cancel, done }; }, runsOut: () => false },
  });
  const id = own.id;
  await connectors.registerConnector(own).ready;
  await connectors.save(id, { enabled: true, values: { address: 'https://us.example/mcp', token: 'us-key' } });
  assert.equal(seen[0].url, 'https://us.example/mcp');
  assert.deepEqual(seen[0].headers, { Authorization: 'Bearer us-key' });
  assert.equal(await secrets.get(id, 'token'), 'us-key');

  for (const bad of ['http://eu.example/mcp', 'eu.example', 'https://a:b@eu.example/']) await assert.rejects(connectors.save(id, { values: { address: bad } }), /must start with https/); // eslint-disable-line no-await-in-loop
  assert.equal(await secrets.get(id, 'token'), 'us-key');

  seen.length = 0;
  const [moved] = [await connectors.save(id, { values: { address: 'https://eu.example/mcp' } })];
  assert.equal(await secrets.get(id, 'token'), null);
  assert.equal(moved.running, false);
  assert.deepEqual(seen, []);

  const signing = connectors.signIn(id);
  while (!finish) await new Promise(setImmediate); // eslint-disable-line no-await-in-loop
  finish();
  assert.equal((await signing).signIn.signedIn, true);
  assert.equal(seen[0].start, 'https://eu.example/mcp');
  assert.equal(seen[1].url, 'https://eu.example/mcp');
  assert.equal((await connectors.save(id, { values: { address: 'https://eu.example/mcp', token: '' } })).signIn.signedIn, true);
  assert.equal((await connectors.save(id, { values: { address: 'https://us.example/mcp' } })).signIn.signedIn, false);
  assert.equal(await secrets.get(id, 'token'), null);

  // A sign-in that is still open when the address changes comes too late.
  finish = null;
  const late = connectors.signIn(id);
  while (!finish) await new Promise(setImmediate); // eslint-disable-line no-await-in-loop
  await Promise.all([assert.rejects(late, /cancelled/), connectors.save(id, { values: { address: 'https://eu.example/mcp' } })]);
  assert.equal(await secrets.get(id, 'token'), null);
});

test('the logo comes from the connector\'s folder; a missing or very big one is left out', async () => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'logo-'));
  const logoOf = (id) => {
    const connectors = createConnectors({ storagePath: path.join(folder, id), mcp: {}, secrets: { get: async () => null }, log: console });
    connectors.registerConnector({ ...hostedDefinition, id }, { baseDir: folder });
    return connectors.list().then(([one]) => one.logo);
  };
  assert.equal(await logoOf('none'), null);
  fs.mkdirSync(path.join(folder, 'assets'));
  fs.writeFileSync(path.join(folder, 'assets', 'logo.svg'), '<svg/>');
  assert.equal(await logoOf('small'), `data:image/svg+xml;base64,${Buffer.from('<svg/>').toString('base64')}`);
  fs.writeFileSync(path.join(folder, 'assets', 'logo.svg'), 'x'.repeat(201 * 1024));
  assert.equal(await logoOf('big'), null);
});

test('an address on this computer needs no https and no sign-in, any other does', () => {
  const own = { ...hostedDefinition, server: { ...hostedDefinition.server, url: '{address}' }, signIn: true, settings: [{ key: 'address', type: 'text', required: true }] };
  assert.deepEqual(validateDefinition(own), []);
  for (const address of ['http://localhost:54321/mcp', 'http://127.0.0.1:8000/mcp', 'http://[::1]:8000/mcp']) assert.deepEqual(missingSettings(own, { address }), [], address);
  for (const address of ['https://mcp.example.com/mcp', 'http://localhost.example.com/mcp', 'http://127.0.0.1@example.com/mcp', 'https://localhost/mcp', 'http://192.168.0.2/mcp']) assert.deepEqual(missingSettings(own, { address }), ['the sign-in'], address);
});

test('a server on this computer is started without a sign-in; http elsewhere is refused', async () => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'local-'));
  const connectors = createConnectors({ storagePath: folder, mcp: fakeMcp(), secrets: { get: async () => null, set: async () => {}, remove: async () => {} }, approvals: async () => ({ approvals: '/s', key: 'k' }), check: async () => {}, log: console });
  await connectors.registerConnector({ ...hostedDefinition, id: 'own', server: { ...hostedDefinition.server, url: '{address}' }, signIn: true, settings: [{ key: 'address', type: 'text', required: true }] }, { baseDir: folder }).ready;
  await assert.rejects(connectors.save('own', { enabled: true, values: { address: 'http://db.example.com/mcp' } }), /must start with https/);
  const view = await connectors.save('own', { enabled: true, values: { address: 'http://localhost:54321/mcp' } });
  assert.deepEqual([view.running, view.error, view.signIn.optional], [true, null, true]);
});

test('a program on this computer runs through the bridge, which gets its settings only at the start', async () => {
  const program = {
    id: 'tool', name: 'Tool',
    server: { command: 'npx', args: ['-y', 'tool@latest', '--dir', '{folder}'], env: { KEY: '{token}' }, needs: 'Install Node.js.' },
    settings: [{ key: 'folder', type: 'text', required: true }, { key: 'token', type: 'secret', required: false }],
  };
  assert.deepEqual(validateDefinition(program), []);
  const mcp = fakeMcp();
  const connectors = createConnectors({ storagePath: tmp(), mcp, secrets: fakeSecrets(), execPath: '/Studio', approvals: async () => ({ approvals: '/socket', key: 'k' }) });
  await connectors.registerConnector(program, {}).ready;
  const view = await connectors.save('tool', { enabled: true, values: { folder: '/p', token: 's3cret' } });
  assert.deepEqual([view.running, view.hosted], [true, false]);
  const entry = mcp.servers.get(`${SERVER_PREFIX}tool`);
  assert.match(entry.args[0], /bridge\.js$/);
  assert.equal(entry.command, '/Studio');
  await mcp.commands.get(`${SERVER_PREFIX}tool`)();
  assert.deepEqual(JSON.parse(entry.env.ROSETTA_AI_CONNECTOR), { connector: 'tool', name: 'Tool', local: { command: 'npx', args: ['-y', 'tool@latest', '--dir', '/p'], env: { KEY: 's3cret' }, needs: 'Install Node.js.' }, renews: false, approvals: '/socket', key: 'k' });
  await new Promise((done) => { setImmediate(done); });
  assert.ok(!JSON.stringify(entry).includes('s3cret'));
});
