'use strict';
// The heart of Rosetta AI connectors: the connectors that plug in, the
// settings the user gives each one, and the MCP server entry each one adds
// to Studio's AI assistant (Settings > AI > MCP Servers).
//
// A connector is a definition (usually a connector.json in its own
// extension) that says which MCP server to start and which settings it
// needs. The core turns it into a server entry once every required setting
// is filled in and the user has switched the connector on, and takes the
// entry away again when the connector's extension is switched off.

const fs = require('node:fs');
const path = require('node:path');
const { VARIABLE } = require('./bridge');

const SERVER_PREFIX = 'ai-connectors.';
const FIELD_TYPES = new Set(['text', 'secret', 'folders']);
const ID = /^[a-z0-9][a-z0-9-]*$/;

const readJson = (file, fallback) => {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (error) {
    return fallback;
  }
};

// Writes through a temporary file, so a crash never leaves half a file.
const writeJson = (file, value) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(value, null, 2));
  fs.renameSync(tmp, file);
};

// Problems with a connector definition, as sentences; empty when it is fine.
const validateDefinition = (def) => {
  const problems = [];
  if (!def || typeof def !== 'object') return ['the definition is not an object'];
  if (!ID.test(String(def.id || ''))) problems.push('"id" must be lowercase letters, digits and dashes');
  if (!def.name) problems.push('"name" is missing');
  const server = def.server || {};
  if (!server.script && !server.command && !server.url) problems.push('"server" needs a "url" (a hosted MCP server), a "script" (run with Studio\'s own Node) or a "command"');
  if (server.url && !/^https:\/\/[^{}]+$/.test(server.url)) problems.push('"server.url" must be a https address without settings in it');
  if (server.script && path.isAbsolute(server.script)) problems.push('"server.script" must be a path inside the connector\'s folder');
  const keys = new Set();
  for (const field of def.settings || []) {
    if (!/^[a-zA-Z][a-zA-Z0-9]*$/.test(String(field.key || ''))) problems.push(`a setting has a bad key: ${field.key}`);
    if (keys.has(field.key)) problems.push(`the setting "${field.key}" is listed twice`);
    keys.add(field.key);
    if (!FIELD_TYPES.has(field.type)) problems.push(`the setting "${field.key}" has an unknown type: ${field.type}`);
  }
  // Studio keeps the arguments in the server entry and shows them.
  for (const field of def.settings || []) {
    if (field.type === 'secret' && JSON.stringify(server.args || []).includes(`{${field.key}}`)) problems.push(`the secret "${field.key}" may not be in "args"; use "env" or "headers"`);
  }
  const used = JSON.stringify([server.args || [], server.env || {}, server.headers || {}]).match(/\{([a-zA-Z][a-zA-Z0-9]*)\}/g) || [];
  for (const token of used) {
    const key = token.slice(1, -1);
    if (!keys.has(key)) problems.push(`"${token}" is used in the server but is not a setting`);
  }
  return problems;
};

const isFilled = (field, value) => (field.type === 'folders' ? Array.isArray(value) && value.length > 0 : typeof value === 'string' && value.trim() !== '');

// The settings that still need a value before the connector can start.
const missingSettings = (def, values) => (def.settings || []).filter((f) => f.required && !isFilled(f, values[f.key])).map((f) => f.label || f.key);

// "{folders}" alone in an argument stands for all the folders, one argument
// each; "{key}" inside a longer argument is replaced by the setting's text.
const expandArgs = (args, values) =>
  (args || []).flatMap((arg) => {
    const whole = /^\{([a-zA-Z0-9-]+)\}$/.exec(arg);
    if (whole && Array.isArray(values[whole[1]])) return values[whole[1]].map(String);
    return [String(arg).replace(/\{([a-zA-Z0-9-]+)\}/g, (_m, key) => (values[key] == null ? '' : String(values[key])))];
  });

const expandEnv = (env, values) =>
  Object.fromEntries(Object.entries(env || {}).map(([name, text]) => [name, String(text).replace(/\{([a-zA-Z0-9-]+)\}/g, (_m, key) => (values[key] == null ? '' : String(values[key])))]));

// The environment variables that are filled from a secret.
const secretEnv = (def) => {
  const secrets = (def.settings || []).filter((field) => field.type === 'secret').map((field) => `{${field.key}}`);
  return Object.fromEntries(Object.entries(def.server.env || {}).filter(([, text]) => secrets.some((secret) => String(text).includes(secret))));
};

// The entry Studio's MCP client starts. A "url" connector runs bridge.js,
// which gets the address and the headers at the start; a "script" one runs on
// Studio's own Node (Electron in Node mode), so the user needs no Node or
// npx of their own.
const buildServerEntry = (def, values, { baseDir, execPath }) => {
  const server = def.server || {};
  if (server.url) {
    return {
      name: def.name,
      description: def.description || '',
      disabled: false,
      transport: 'stdio',
      command: execPath,
      args: [path.join(__dirname, 'bridge.js')],
      env: { ELECTRON_RUN_AS_NODE: '1' },
    };
  }
  const env = expandEnv(server.env, values);
  if (server.script) {
    return {
      name: def.name,
      description: def.description || '',
      disabled: false,
      transport: 'stdio',
      command: execPath,
      args: [path.join(baseDir, server.script), ...expandArgs(server.args, values)],
      env: { ...env, ELECTRON_RUN_AS_NODE: '1' },
    };
  }
  return {
    name: def.name,
    description: def.description || '',
    disabled: false,
    transport: 'stdio',
    command: server.command,
    args: expandArgs(server.args, values),
    env,
  };
};

// mcp: { addServer(id, entry) -> Disposable, setServerCommand(id, resolve) -> Disposable }
// secrets: { get(id, key), set(id, key, value), remove(id, key) }
// approvals: () -> Promise of the address where bridge.js asks before a change
// check: (server) -> Promise that fails when a hosted server refuses the settings
const createConnectors = ({ storagePath, mcp, secrets, execPath, approvals = async () => null, check = async () => {}, log = console }) => {
  const settingsFile = path.join(storagePath, 'settings.json');
  const connectors = new Map(); // id -> { def, baseDir, extensionId, active: Disposable[] | null, error }

  const saved = () => readJson(settingsFile, { connectors: {} });
  const savedFor = (id) => saved().connectors[id] || { enabled: false, values: {} };
  const save = (id, record) => {
    const all = saved();
    all.connectors[id] = record;
    writeJson(settingsFile, all);
  };

  const valuesWithSecrets = async (item) => {
    const values = { ...savedFor(item.def.id).values };
    for (const field of item.def.settings || []) {
      if (field.type === 'secret') values[field.key] = (await secrets.get(item.def.id, field.key)) || ''; // eslint-disable-line no-await-in-loop
      else if (values[field.key] == null && field.default != null) values[field.key] = field.default;
    }
    return values;
  };

  const hosted = (def, values) => ({ connector: def.id, name: def.name, url: def.server.url, headers: expandEnv(def.server.headers, values) });

  // The part of `env` that holds secrets. Studio reads `env` right after the
  // command is resolved, and also hands it to its window whenever the list of
  // servers is shown. So the secrets are in it only for the start itself:
  // setImmediate comes after Studio's read and before any other request.
  const startWithSecrets = (item, entry) => async () => {
    const values = await valuesWithSecrets(item);
    const missing = missingSettings(item.def, values);
    if (missing.length) throw new Error(`Fill in ${missing.join(', ')} under Settings > AI connectors first`);
    const extra = item.def.server.url
      ? { [VARIABLE]: JSON.stringify({ ...hosted(item.def, values), approvals: await approvals() }) }
      : expandEnv(secretEnv(item.def), values);
    Object.assign(entry.env, extra);
    setImmediate(() => Object.keys(extra).forEach((name) => { delete entry.env[name]; }));
    return entry.command;
  };

  const stop = (item) => {
    for (const disposable of (item.active || []).reverse()) {
      try {
        disposable.dispose();
      } catch (error) {
        log.warn && log.warn(`[ai-connectors] stopping ${item.def.id}: ${error.message}`);
      }
    }
    item.active = null;
  };

  // Adds or takes away the connector's MCP server to match its settings.
  const apply = async (id) => {
    const item = connectors.get(id);
    if (!item) return;
    stop(item);
    item.error = null;
    const record = savedFor(id);
    if (!record.enabled) return;
    const values = await valuesWithSecrets(item);
    const missing = missingSettings(item.def, values);
    if (missing.length) {
      item.error = `Fill in ${missing.join(', ')} first`;
      return;
    }
    const serverId = SERVER_PREFIX + id;
    try {
      const entry = buildServerEntry(item.def, values, { baseDir: item.baseDir, execPath });
      for (const name of Object.keys(secretEnv(item.def))) delete entry.env[name];
      item.active = [mcp.addServer(serverId, entry), mcp.setServerCommand(serverId, startWithSecrets(item, entry))];
    } catch (error) {
      item.error = error.message;
    }
  };

  const view = async (item) => {
    const record = savedFor(item.def.id);
    const values = await valuesWithSecrets(item);
    return {
      id: item.def.id,
      name: item.def.name,
      description: item.def.description || '',
      upstream: item.def.upstream || null,
      extensionId: item.extensionId,
      serverId: SERVER_PREFIX + item.def.id,
      enabled: !!record.enabled,
      running: !!item.active,
      hosted: !!item.def.server.url,
      error: item.error,
      missing: missingSettings(item.def, values),
      settings: (item.def.settings || []).map((field) => ({
        key: field.key,
        label: field.label || field.key,
        type: field.type,
        required: !!field.required,
        help: field.help || '',
        link: field.link || '',
        // Secrets never leave the main process: the screen only learns
        // whether one is saved.
        value: field.type === 'secret' ? undefined : values[field.key] == null ? (field.type === 'folders' ? [] : '') : values[field.key],
        isSet: field.type === 'secret' ? !!values[field.key] : undefined,
      })),
    };
  };

  return {
    registerConnector(def, { baseDir, extensionId } = {}) {
      const problems = validateDefinition(def);
      if (problems.length) throw new Error(`The AI connector ${def && def.id} is not valid: ${problems.join('; ')}`);
      if (connectors.has(def.id)) throw new Error(`An AI connector with the id ${def.id} is already registered`);
      const item = { def, baseDir: baseDir || process.cwd(), extensionId: extensionId || null, active: null, error: null };
      connectors.set(def.id, item);
      const ready = apply(def.id).catch((error) => {
        item.error = error.message;
      });
      return {
        ready,
        dispose() {
          stop(item);
          connectors.delete(def.id);
        },
      };
    },
    // What approvals.js needs to know about a connector.
    find(id) {
      const item = connectors.get(id);
      return item ? { name: item.def.name, target: item.def.target } : null;
    },
    async list() {
      return Promise.all([...connectors.values()].map(view));
    },
    // values: the non-secret settings, and the secrets the user typed (an
    // empty or missing secret keeps the saved one).
    async save(id, { enabled, values = {} }) {
      const item = connectors.get(id);
      if (!item) throw new Error(`No AI connector ${id}`);
      const record = savedFor(id);
      const plain = { ...record.values };
      const typed = {}; // the secrets the user typed
      for (const field of item.def.settings || []) {
        if (!(field.key in values)) continue;
        const value = values[field.key];
        if (field.type === 'secret') {
          const secret = String(value || '').trim();
          if (secret && !/^[\x21-\x7e]+$/.test(secret)) throw new Error(`That does not look like a ${field.label || field.key}`);
          if (secret) typed[field.key] = secret;
        } else if (field.type === 'folders') {
          plain[field.key] = (Array.isArray(value) ? value : String(value || '').split('\n')).map((s) => String(s).trim()).filter(Boolean);
        } else {
          plain[field.key] = String(value == null ? '' : value);
        }
      }
      // Studio only logs why a server did not connect, so a wrong key is
      // reported here, where the user sees it, and is not saved.
      if (item.def.server.url && Object.keys(typed).length) {
        const values = { ...(await valuesWithSecrets(item)), ...plain, ...typed };
        if (!missingSettings(item.def, values).length) await check(hosted(item.def, values));
      }
      for (const [key, secret] of Object.entries(typed)) await secrets.set(id, key, secret); // eslint-disable-line no-await-in-loop
      save(id, { enabled: enabled == null ? record.enabled : !!enabled, values: plain });
      await apply(id);
      return view(item);
    },
    async forget(id) {
      const item = connectors.get(id);
      if (!item) throw new Error(`No AI connector ${id}`);
      for (const field of item.def.settings || []) if (field.type === 'secret') await secrets.remove(id, field.key); // eslint-disable-line no-await-in-loop
      save(id, { enabled: false, values: {} });
      await apply(id);
      return view(item);
    },
    stopAll() {
      for (const item of connectors.values()) stop(item);
    },
  };
};

module.exports = { SERVER_PREFIX, validateDefinition, missingSettings, expandArgs, buildServerEntry, createConnectors };
