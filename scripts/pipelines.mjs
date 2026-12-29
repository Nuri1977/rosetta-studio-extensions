// Pipeline extensions on the local runner, for the repo's tests and the
// end-to-end check: builds a runner home the way Rosetta Studio does (the
// runner's own plugins plus each pipeline extension's steps), then can run a
// pipeline with the real runner binary.
//
//   node scripts/pipelines.mjs run --runner <rosetta-runner> --plugins <runner plugins-home>
//        --workspace <project folder> [--pipeline pipeline.yml] [--node-path <folder>]
//        [--bridge <setup.cjs>] [pipelines/<name> ...]
//
// --bridge starts the pipeline step bridge the way Studio does for a run:
// a loopback server with a one-time token (STUDIO_BRIDGE_URL and
// STUDIO_BRIDGE_TOKEN). The setup module exports an async function that
// returns the actions, { "<extension id>": { <action>: (params, ctx) => result } }
// (in Studio they are the pipelineActions an active extension exports).
//
// --node-path stands in for STUDIO_NODE_PATH, the folder of the packages
// Studio ships (it holds @duckdb/node-api). Without extension folders, every
// folder in pipelines/ is used.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const NAME = /^([a-z][a-z0-9_]*)\.[a-z][a-z0-9_]*@v[0-9]+$/;

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));

// The steps of one pipeline extension folder, checked. Returns
// { id, displayName, prefix, steps, problems }.
export function readPipelineExtension(folder) {
  const manifest = readJson(path.join(folder, 'package.json'));
  const id = `${manifest.publisher}.${manifest.name}`;
  const problems = [];
  if (manifest.category !== 'pipeline') problems.push('package.json category must be "pipeline"');
  if (!manifest.pipelinePlugins) problems.push('package.json needs "pipelinePlugins" (the steps file)');
  const file = path.join(folder, manifest.pipelinePlugins || 'plugins.json');
  const steps = fs.existsSync(file) ? readJson(file) : [];
  if (!Array.isArray(steps) || !steps.length) problems.push(`${manifest.pipelinePlugins} must be a list of steps`);
  const prefixes = new Set();
  for (const step of Array.isArray(steps) ? steps : []) {
    const match = NAME.exec(step.name || '');
    if (!match) problems.push(`step name "${step.name}" must look like <prefix>.<step>@v1`);
    else prefixes.add(match[1]);
    if (!step.label) problems.push(`${step.name}: needs a label`);
    if (step.script) problems.push(`${step.name}: use "entry" (a file in the extension), not "script"`);
    if (!step.entry || !fs.existsSync(path.join(folder, step.entry))) problems.push(`${step.name}: entry ${step.entry} not found`);
    for (const widget of step.widgets || []) if (!widget.key || !widget.type) problems.push(`${step.name}: every widget needs key and type`);
  }
  if (prefixes.size > 1) problems.push(`all steps share one prefix (found ${[...prefixes].join(', ')})`);
  return { id, displayName: manifest.displayName, prefix: [...prefixes][0], folder: path.resolve(folder), steps, problems };
}

const shWrapper = (ext, entry) => `#!/bin/bash
# Made by Rosetta Studio for the pipeline extension ${ext.id}.
set -euo pipefail
export NODE_PATH="\${STUDIO_NODE_PATH:-}"
export ELECTRON_RUN_AS_NODE=1
exec "\${STUDIO_NODE:-node}" "${entry}"
`;

const batWrapper = (ext, entry) => `@echo off\r
rem Made by Rosetta Studio for the pipeline extension ${ext.id}.\r
set "NODE_PATH=%STUDIO_NODE_PATH%"\r
set ELECTRON_RUN_AS_NODE=1\r
set "RS_NODE=%STUDIO_NODE%"\r
if "%RS_NODE%"=="" set "RS_NODE=node"\r
"%RS_NODE%" "${entry}"\r
exit /b %ERRORLEVEL%\r
`;

// Writes the merged runner home into out: the runner's plugins.json and
// plugins/, then a wrapper script per extension step and its entry in
// plugins.json (localOnly, with the extension it came from). A step whose
// name clashes with one already there is skipped and reported.
export function buildRunnerHome({ runnerHome, extensions, out }) {
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(path.join(out, 'plugins'), { recursive: true });
  fs.cpSync(path.join(runnerHome, 'plugins'), path.join(out, 'plugins'), { recursive: true });
  const manifest = readJson(path.join(runnerHome, 'plugins.json'));
  const taken = new Map(manifest.map((p) => [p.name, 'the runner']));
  const prefixes = new Map();
  const skipped = [];
  for (const ext of extensions) {
    if (ext.problems.length) {
      skipped.push(`${ext.id}: ${ext.problems.join('; ')}`);
      continue;
    }
    if (prefixes.has(ext.prefix) && prefixes.get(ext.prefix) !== ext.id) {
      skipped.push(`${ext.id}: prefix ${ext.prefix} is used by ${prefixes.get(ext.prefix)}`);
      continue;
    }
    prefixes.set(ext.prefix, ext.id);
    for (const step of ext.steps) {
      if (taken.has(step.name)) {
        skipped.push(`${step.name} from ${ext.id}: already added by ${taken.get(step.name)}`);
        continue;
      }
      taken.set(step.name, ext.id);
      const base = `ext_${step.name.replace('@', '_')}`;
      const entry = path.join(ext.folder, step.entry);
      fs.writeFileSync(path.join(out, 'plugins', `${base}.sh`), shWrapper(ext, entry), { mode: 0o755 });
      fs.writeFileSync(path.join(out, 'plugins', `${base}.bat`), batWrapper(ext, entry));
      const { entry: _entry, ...rest } = step;
      manifest.push({ ...rest, script: `${base}.sh`, localOnly: true, extension: { id: ext.id, displayName: ext.displayName } });
    }
  }
  fs.writeFileSync(path.join(out, 'plugins.json'), `${JSON.stringify(manifest, null, 2)}\n`);
  return { manifest, skipped };
}

export function pipelineFolders(base = root) {
  const dir = path.join(base, 'pipelines');
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter((name) => fs.existsSync(path.join(dir, name, 'package.json')))
    .sort()
    .map((name) => path.join(dir, name));
}

// The pipeline step bridge. POST /v1/actions/<extension id>/<action> with
// the bearer token and a JSON body (the params) answers NDJSON lines:
// {"type":"log","line":"..."} while the action runs, then
// {"type":"result","ok":true,"result":{...}} or {"type":"result","ok":false,"error":"..."}.
export function startBridge(actions) {
  const token = crypto.randomBytes(24).toString('hex');
  const server = http.createServer((req, res) => {
    const send = (status, body) => {
      res.writeHead(status, { 'content-type': 'application/json' });
      res.end(JSON.stringify(body));
    };
    const auth = req.headers.authorization || '';
    const given = Buffer.from(auth.replace(/^Bearer /, ''));
    if (given.length !== token.length || !crypto.timingSafeEqual(given, Buffer.from(token))) return send(401, { error: 'Not allowed' });
    const match = /^\/v1\/actions\/([^/]+)\/([^/]+)$/.exec(req.url || '');
    if (req.method !== 'POST' || !match) return send(404, { error: 'Unknown bridge call' });
    const [, extensionId, name] = match.map(decodeURIComponent);
    const action = actions[extensionId] && actions[extensionId][name];
    if (typeof action !== 'function') return send(404, { error: `${extensionId} has no pipeline action "${name}" (is it installed and enabled?)` });
    let body = '';
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', async () => {
      let params;
      try { params = body ? JSON.parse(body) : {}; } catch { return send(400, { error: 'The body is not JSON' }); }
      res.writeHead(200, { 'content-type': 'application/x-ndjson' });
      const line = (value) => res.write(`${JSON.stringify(value)}\n`);
      const controller = new AbortController();
      res.on('close', () => { if (!res.writableEnded) controller.abort(); });
      try {
        const result = await action(params, { log: (text) => line({ type: 'log', line: String(text) }), signal: controller.signal });
        line({ type: 'result', ok: true, result: result ?? null });
      } catch (error) {
        line({ type: 'result', ok: false, error: error && error.message ? error.message : String(error) });
      }
      res.end();
    });
    return undefined;
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve({ url: `http://127.0.0.1:${server.address().port}`, token, close: () => server.close() }));
  });
}

const args = (argv) => {
  const out = { folders: [] };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i].startsWith('--')) out[argv[i].slice(2)] = argv[(i += 1)];
    else out.folders.push(argv[i]);
  }
  return out;
};

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url) && process.argv[2] === 'run') {
  const opt = args(process.argv.slice(3));
  const folders = opt.folders.length ? opt.folders.map((f) => path.resolve(f)) : pipelineFolders();
  const out = opt.home ? path.resolve(opt.home) : fs.mkdtempSync(path.join(os.tmpdir(), 'runner-home-'));
  const { skipped } = buildRunnerHome({ runnerHome: path.resolve(opt.plugins), extensions: folders.map(readPipelineExtension), out });
  for (const line of skipped) console.error(`skipped: ${line}`);
  console.log(`runner home: ${out}`);
  const env = {
    ...process.env,
    RUNNER_HOME: out,
    RUN_MODE: 'studio',
    WORKSPACE_DIR: path.resolve(opt.workspace),
    EXECUTION_MODE: 'pipeline',
    PIPELINE_FILE: opt.pipeline || 'pipeline.yml',
    LOG_FILE: opt.log ? path.resolve(opt.log) : path.join(out, 'run.log'),
    ROSETTA_RUN_TEARDOWN: 'false',
    STUDIO_NODE: process.execPath,
    STUDIO_NODE_PATH: opt['node-path'] ? path.resolve(opt['node-path']) : '',
  };
  let bridge = null;
  if (opt.bridge) {
    const setup = createRequire(import.meta.url)(path.resolve(opt.bridge));
    bridge = await startBridge(await setup({ workspace: env.WORKSPACE_DIR, nodePath: env.STUDIO_NODE_PATH }));
    env.STUDIO_BRIDGE_URL = bridge.url;
    env.STUDIO_BRIDGE_TOKEN = bridge.token;
    console.log(`step bridge: ${bridge.url}`);
  }
  const child = spawn(path.resolve(opt.runner), [], { cwd: env.WORKSPACE_DIR, env, stdio: 'inherit' });
  child.on('close', (code) => {
    if (bridge) bridge.close();
    process.exit(code ?? 1);
  });
}
