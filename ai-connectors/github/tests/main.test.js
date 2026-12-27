const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const extension = require('../main.js');

const activate = async (check = async () => {}) => {
  const stored = new Map();
  const channels = {};
  const added = {};
  await extension.activate({
    extension: { location: path.join(__dirname, '..') },
    studio: { SecureStorageService: {
      getCredential: async (account) => stored.get(account) || null,
      setCredential: async (account, value) => { stored.set(account, value); },
      deleteCredential: async (account) => { stored.delete(account); },
    } },
    ipc: { handle: (channel, handler) => { channels[channel] = (...args) => handler({}, ...args); } },
    ai: { mcp: {
      addServer: (id, server) => { added.id = id; added.server = server; },
      setServerCommand: (id, resolve) => { added.commandId = id; added.resolve = resolve; },
    } },
  }, check);
  return { ...added, channels, stored };
};

test('adds one stdio server that runs the bridge with the program of Studio', async () => {
  const { id, commandId, server } = await activate();
  assert.equal(commandId, id);
  assert.equal(server.transport, 'stdio');
  assert.equal(server.command, process.execPath);
  assert.deepEqual(server.args, [path.join(__dirname, '..', 'bridge.js')]);
});

test('does not start without a token', async () => {
  const { resolve } = await activate();
  await assert.rejects(resolve(), /No GitHub token yet/);
});

test('the token is in the server entry only while the server is started', async () => {
  const { server, resolve, channels } = await activate();
  await channels['github-connector:save-token'](' abc123 \n');
  assert.ok(!JSON.stringify(server).includes('abc123'));
  await resolve();
  assert.ok(Object.values(server.env).includes('abc123'));
  await new Promise((done) => { setImmediate(done); });
  assert.ok(!JSON.stringify(server).includes('abc123'));
});

test('the settings page can save, see and remove a token but never read it', async () => {
  const { channels, stored } = await activate();
  assert.equal(await channels['github-connector:has-token'](), false);
  await assert.rejects(channels['github-connector:save-token']('two words'), /does not look like/);
  await assert.rejects(channels['github-connector:save-token'](''), /does not look like/);
  assert.equal(await channels['github-connector:save-token']('abc123'), undefined);
  assert.equal(await channels['github-connector:has-token'](), true);
  await channels['github-connector:remove-token']();
  assert.equal(stored.size, 0);
});

test('a token GitHub refuses is not saved', async () => {
  const { channels, stored } = await activate(async () => { throw new Error('refused'); });
  await assert.rejects(channels['github-connector:save-token']('abc123'), /refused/);
  assert.equal(stored.size, 0);
});
