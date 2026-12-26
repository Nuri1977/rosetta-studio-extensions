const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const extension = require('../main.js');

const READ_TOOLS = [
  'directory_tree', 'get_file_info', 'list_allowed_directories', 'list_directory', 'list_directory_with_sizes',
  'read_file', 'read_media_file', 'read_multiple_files', 'read_text_file', 'search_files',
];

const tempFolder = (t) => {
  const folder = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'local-files-')));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  return folder;
};

const activate = async (settings) => {
  const added = {};
  await extension.activate({
    extension: { location: path.join(__dirname, '..') },
    studio: { SettingsService: { loadSettings: async () => settings } },
    ai: { mcp: {
      addServer: (id, server) => { added.id = id; added.server = server; },
      setServerCommand: (id, resolve) => { added.commandId = id; added.resolve = resolve; },
    } },
  });
  return added;
};

// Starts the server as Studio does and speaks MCP to it over stdio.
const start = async (t, { command, args, env }) => {
  const child = spawn(command, args, { env: { ...process.env, ...env }, stdio: ['pipe', 'pipe', 'ignore'] });
  t.after(() => child.kill());
  const waiting = new Map();
  let buffer = '';
  child.stdout.on('data', (chunk) => {
    buffer += chunk;
    const lines = buffer.split('\n');
    buffer = lines.pop();
    lines.filter(Boolean).map((line) => JSON.parse(line)).forEach((message) => {
      waiting.get(message.id)?.(message);
      waiting.delete(message.id);
    });
  });
  const send = (message) => child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', ...message })}\n`);
  let next = 0;
  const request = (method, params = {}) => new Promise((resolve, reject) => {
    next += 1;
    waiting.set(next, resolve);
    child.once('exit', (code) => reject(new Error(`the server exited (${code})`)));
    send({ id: next, method, params });
  });
  const hello = await request('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '1' } });
  send({ method: 'notifications/initialized' });
  return { hello, request, call: async (name, args_) => (await request('tools/call', { name, arguments: args_ })) };
};
const failed = (answer) => !!answer.error || answer.result.isError === true;

test('adds one stdio server that runs with the program of Studio, limited to the projects folder', async (t) => {
  const folder = tempFolder(t);
  const { id, server, commandId } = await activate({ projectsDirectory: folder });
  assert.equal(id, 'local-files');
  assert.equal(commandId, id);
  assert.equal(server.transport, 'stdio');
  assert.equal(server.command, process.execPath);
  assert.deepEqual(server.env, { ELECTRON_RUN_AS_NODE: '1' });
  assert.deepEqual(server.args, [path.join(__dirname, '..', 'vendor', 'server.js'), folder]);
});

test('a projects folder changed in the settings counts at the next start', async (t) => {
  const settings = { projectsDirectory: tempFolder(t) };
  const { server, resolve } = await activate(settings);
  const { args } = server;
  settings.projectsDirectory = tempFolder(t);
  assert.equal(await resolve(), process.execPath);
  assert.equal(args[1], settings.projectsDirectory);
  assert.equal(args.length, 2);
  settings.projectsDirectory = path.join(settings.projectsDirectory, 'gone');
  await assert.rejects(resolve(), /does not exist/);
});

test('the bundled server offers only the tools that read', async (t) => {
  const folder = tempFolder(t);
  const { server } = await activate({ projectsDirectory: folder });
  const { hello, request, call } = await start(t, server);
  assert.equal(hello.result.serverInfo.version, '1.0.0');
  const { tools } = (await request('tools/list')).result;
  assert.deepEqual(tools.map((tool) => tool.name).sort(), READ_TOOLS);
  assert.ok(tools.every((tool) => tool.annotations.readOnlyHint === true));

  const file = path.join(folder, 'new.txt');
  assert.ok(failed(await call('write_file', { path: file, content: 'x' })));
  assert.ok(failed(await call('create_directory', { path: path.join(folder, 'sub') })));
  assert.deepEqual(fs.readdirSync(folder), []);
});

test('reads and finds files in the projects folder and nothing outside it', async (t) => {
  const outside = tempFolder(t);
  fs.writeFileSync(path.join(outside, 'secret.txt'), 'outside');
  const folder = tempFolder(t);
  const file = path.join(folder, 'shop', 'dbt_project.yml');
  fs.mkdirSync(path.dirname(file));
  fs.writeFileSync(file, 'name: shop\n');
  const { server } = await activate({ projectsDirectory: folder });
  const { call } = await start(t, server);

  assert.equal((await call('read_text_file', { path: file })).result.content[0].text, 'name: shop\n');
  assert.match((await call('search_files', { path: folder, pattern: '**/*.yml' })).result.content[0].text, /dbt_project\.yml/);
  assert.ok(failed(await call('read_text_file', { path: path.join(outside, 'secret.txt') })));
  assert.ok(failed(await call('read_text_file', { path: `${folder}/../${path.basename(outside)}/secret.txt` })));
  if (process.platform !== 'win32') {
    fs.symlinkSync(path.join(outside, 'secret.txt'), path.join(folder, 'link.txt'));
    assert.ok(failed(await call('read_text_file', { path: path.join(folder, 'link.txt') })));
  }
});
