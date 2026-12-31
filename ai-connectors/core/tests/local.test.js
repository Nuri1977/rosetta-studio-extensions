'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createBridge } = require('../lib/bridge.js');
const { programOf, searchPath } = require('../lib/local.js');

// A stand-in for a server that is a program: answers each line on stdin.
const SERVER = `
  const say = (m) => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', ...m }) + '\\n');
  console.log('a line that is not a message');
  require('node:readline').createInterface({ input: process.stdin }).on('line', (line) => {
    const { id, method, params, result } = JSON.parse(line);
    if (method === 'initialize') return say({ id, result: { env: process.env.EXTRA, asNode: process.env.ELECTRON_RUN_AS_NODE || null } });
    if (method === 'tools/list') return say({ id, result: { tools: [{ name: 'look', annotations: { readOnlyHint: true } }, { name: 'change' }] } });
    if (method === 'tools/call' && params.name === 'look') return say({ id: 'q1', method: 'roots/list' });
    if (result) return say({ id: 3, result: { roots: result } });
    if (method === 'tools/call') return process.exit(3);
  });`;

const setup = (approve, local = { command: process.execPath, args: ['-e', SERVER], env: { EXTRA: 'yes' }, needs: 'Install it first.' }) => {
  const sent = [];
  const handle = createBridge({ connector: 'demo', name: 'Demo', local, approve, send: (m) => sent.push(m) });
  return { sent, handle, ask: async (id, method, params) => { await handle({ jsonrpc: '2.0', id, method, params }); return sent.find((m) => m.id === id && !m.method); } };
};

test('a program on this computer: its settings, its questions, and asking before a change', async () => {
  process.env.ELECTRON_RUN_AS_NODE = '1';
  const asked = [];
  const { ask, handle, sent } = setup(async ({ tool }) => { asked.push(tool); return asked.length > 1; });
  delete process.env.ELECTRON_RUN_AS_NODE;
  assert.deepEqual((await ask(1, 'initialize', {})).result, { env: 'yes', asNode: null });
  assert.equal((await ask(2, 'tools/list')).result.tools.length, 2);

  const looking = ask(3, 'tools/call', { name: 'look' });
  while (!sent.some((m) => m.method === 'roots/list')) await new Promise((done) => { setTimeout(done, 5); }); // eslint-disable-line no-await-in-loop
  await handle({ jsonrpc: '2.0', id: 'q1', result: ['/a'] });
  assert.deepEqual((await looking).result, { roots: ['/a'] });
  assert.deepEqual(asked, []);

  assert.match((await ask(4, 'tools/call', { name: 'change' })).error.message, /did not allow change/);
  // Allowed; the stand-in then stops, which is told, also for what comes later.
  assert.match((await ask(5, 'tools/call', { name: 'change' })).error.message, /Demo stopped \(3\)\. Install it first\./);
  assert.match((await ask(6, 'tools/list')).error.message, /Demo stopped/);
});

test('says what is missing when the program is not there', async () => {
  const { ask } = setup(async () => true, { command: 'no-such-program', needs: 'Install Node.js.' });
  assert.match((await ask(1, 'initialize', {})).error.message, /no-such-program was not found on this computer\. Install Node\.js\./);
});

test('looks in the usual places too, with the newest Node.js of nvm', () => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'home-'));
  for (const version of ['v9.1.0', 'v24.3.0', 'v22.9.0']) fs.mkdirSync(path.join(home, '.nvm', 'versions', 'node', version), { recursive: true });
  const found = searchPath({ PATH: '/usr/bin:/usr/local/bin' }, home, 'darwin').split(':');
  assert.deepEqual(found.slice(0, 3), ['/usr/bin', '/usr/local/bin', '/opt/homebrew/bin']);
  assert.ok(found.at(-1).endsWith('v24.3.0/bin'));
  assert.equal(searchPath({ Path: 'C:\\x' }, home, 'win32'), 'C:\\x');
});

test('on Windows a shell starts it, and gets nothing it could read as a command', () => {
  assert.deepEqual(programOf('npx', ['-y', 'a@latest', '--dir', 'C:\\My files'], 'win32'), { command: 'npx', args: ['-y', 'a@latest', '--dir', '"C:\\My files"'], shell: true });
  assert.throws(() => programOf('npx', ['a&calc'], 'win32'), /cannot be used/);
  assert.deepEqual(programOf('npx', ['a&b'], 'linux'), { command: 'npx', args: ['a&b'], shell: false });
});
