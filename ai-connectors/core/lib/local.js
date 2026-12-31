'use strict';
// Runs a connector's MCP server that is a program on this computer, such as
// npx, for bridge.js.
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const readline = require('node:readline');

const TIMEOUT_MS = 300000; // a first start may download the server

const VERSION = /^v?(\d+)\.(\d+)\.(\d+)/;
const newestFirst = (a, b) => {
  const [x, y] = [a, b].map((name) => (VERSION.exec(name) || [0, 0, 0, 0]).slice(1).map(Number));
  return y[0] - x[0] || y[1] - x[1] || y[2] - x[2];
};

// An app that is started from the Dock or a menu does not get the PATH of the
// user's terminal, so the usual places are added after it.
const searchPath = (env = process.env, home = os.homedir(), platform = process.platform) => {
  const given = env.PATH || env.Path || '';
  if (platform === 'win32') return given;
  const nvm = path.join(env.NVM_DIR || path.join(home, '.nvm'), 'versions', 'node');
  let versions = [];
  try {
    versions = fs.readdirSync(nvm).sort(newestFirst).slice(0, 1).map((name) => path.join(nvm, name, 'bin'));
  } catch (error) { /* no nvm */ }
  const usual = ['/opt/homebrew/bin', '/usr/local/bin', path.join(home, '.volta', 'bin'), path.join(home, '.local', 'bin'), ...versions];
  return [...new Set([...given.split(':').filter(Boolean), ...usual])].join(':');
};

// On Windows npx is a .cmd file, which only a shell can start. What a shell
// would read as something else is not let through.
const programOf = (command, args, platform = process.platform) => {
  if (platform !== 'win32' || /\.exe$/i.test(command)) return { command, args, shell: false };
  const words = [command, ...args];
  if (words.some((word) => /["%!^&|<>\r\n]/.test(word))) throw new Error('A setting has a character that cannot be used here: " % ! ^ & | < >');
  const [first, ...rest] = words.map((word) => (/\s/.test(word) || !word ? `"${word}"` : word));
  return { command: first, args: rest, shell: true };
};

// Returns a function that sends one message and resolves to the answers.
// What the program says by itself goes to `send`.
const startLocal = ({ command, args = [], env = {}, needs = '', name, send, timeout = TIMEOUT_MS }) => {
  const waiting = new Map(); // id -> { resolve, reject, timer }
  let ended = null;
  const inherited = { ...process.env, PATH: searchPath() };
  delete inherited.ELECTRON_RUN_AS_NODE; // for Studio's own Node only
  if (process.platform === 'win32') delete inherited.PATH; // it is there as Path
  const program = programOf(command, args);
  // A new folder of its own, for what it writes next to itself.
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'rosetta-studio-'));
  const child = spawn(program.command, program.args, { cwd, env: { ...inherited, ...env }, shell: program.shell, windowsHide: true, stdio: ['pipe', 'pipe', 'inherit'] });

  const end = (problem) => {
    if (ended) return;
    ended = problem;
    for (const { reject, timer } of waiting.values()) {
      clearTimeout(timer);
      reject(new Error(problem));
    }
    waiting.clear();
  };
  child.on('error', (error) => end(error.code === 'ENOENT' ? `${command} was not found on this computer. ${needs}`.trim() : `${name} did not start: ${error.message}`));
  child.on('exit', (code) => end(`${name} stopped${code ? ` (${code})` : ''}. ${needs}`.trim()));
  child.stdin.on('error', () => undefined); // "exit" tells
  process.once('exit', () => child.kill());

  readline.createInterface({ input: child.stdout }).on('line', (line) => {
    let message;
    try {
      message = JSON.parse(line);
    } catch (error) {
      return; // not for the client
    }
    const one = message.method === undefined && waiting.get(message.id);
    if (!one) {
      if (message.method !== undefined) send(message);
      return;
    }
    waiting.delete(message.id);
    clearTimeout(one.timer);
    one.resolve([message]);
  });

  return (message) => new Promise((resolve, reject) => {
    if (ended) {
      reject(new Error(ended));
      return;
    }
    const expectsAnswer = message.method !== undefined && message.id !== undefined;
    if (expectsAnswer) {
      const timer = setTimeout(() => {
        waiting.delete(message.id);
        reject(new Error(`${name} did not answer in time`));
      }, timeout);
      waiting.set(message.id, { resolve, reject, timer });
    }
    child.stdin.write(`${JSON.stringify(message)}\n`);
    if (!expectsAnswer) resolve([]);
  });
};

module.exports = { programOf, searchPath, startLocal };
