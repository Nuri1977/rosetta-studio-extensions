'use strict';
// The step against a stand-in bridge that answers as Studio's does.
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const path = require('node:path');
const { spawn } = require('node:child_process');

const TOKEN = 't0ken';
const serve = (handler) => new Promise((resolve) => {
  const server = http.createServer((req, res) => {
    let body = '';
    req.on('data', (c) => { body += c; });
    req.on('end', () => handler(req, JSON.parse(body || '{}'), res));
  });
  server.listen(0, '127.0.0.1', () => resolve(server));
});

const runStep = (server, env) => new Promise((resolve) => {
  const child = spawn(process.execPath, [path.join(__dirname, '..', 'steps', 'sync', 'run.js')], {
    env: { ...process.env, STUDIO_BRIDGE_URL: `http://127.0.0.1:${server.address().port}`, STUDIO_BRIDGE_TOKEN: TOKEN, ...env },
  });
  let out = '';
  child.stdout.on('data', (c) => { out += c; });
  child.stderr.on('data', (c) => { out += c; });
  child.on('close', (code) => resolve({ code, out }));
});

test('a sync that succeeds: log lines, then the counts, exit 0', async () => {
  const server = await serve((req, params, res) => {
    assert.equal(req.url, '/v1/actions/rosetta-studio.inlet/sync');
    assert.equal(req.headers.authorization, `Bearer ${TOKEN}`);
    assert.deepEqual(params, { connection: 'Shop to warehouse' });
    res.write(`${JSON.stringify({ type: 'log', line: 'INFO Sync started (pipeline)' })}\n`);
    res.end(`${JSON.stringify({ type: 'result', ok: true, result: { status: 'succeeded', recordsRead: 5, recordsCommitted: 5 } })}\n`);
  });
  const { code, out } = await runStep(server, { CONNECTION: 'Shop to warehouse' });
  server.close();
  assert.equal(code, 0, out);
  assert.match(out, /INFO Sync started \(pipeline\)/);
  assert.match(out, /succeeded, 5 records read, 5 written/);
});

test('a sync that fails, and a missing Inlet: exit 1 with the reason', async () => {
  const server = await serve((req, params, res) => {
    if (params.connection === 'gone') {
      res.writeHead(404, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ error: 'rosetta-studio.inlet has no pipeline action "sync" (is it installed and enabled?)' }));
      return;
    }
    res.end(`${JSON.stringify({ type: 'result', ok: false, error: 'Sync of "x" failed: no such table' })}\n`);
  });
  const failed = await runStep(server, { CONNECTION: 'x' });
  assert.equal(failed.code, 1);
  assert.match(failed.out, /no such table/);
  const missing = await runStep(server, { CONNECTION: 'gone' });
  assert.equal(missing.code, 1);
  assert.match(missing.out, /installed and enabled/);
  server.close();
});

test('outside Studio the step says why it cannot run', async () => {
  const server = await serve(() => {});
  const { code, out } = await runStep(server, { CONNECTION: 'x', STUDIO_BRIDGE_URL: '', STUDIO_BRIDGE_TOKEN: '' });
  server.close();
  assert.equal(code, 1);
  assert.match(out, /runs only from Rosetta Studio/);
});
