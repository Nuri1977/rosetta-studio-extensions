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

// The connector's logo (assets/logo.svg or .png in its folder), as a data: URL
// for the page; null when there is none, or when it is too big for a logo.
const logoOf = (baseDir) => {
  for (const [name, type] of [['logo.svg', 'image/svg+xml'], ['logo.png', 'image/png']]) {
    try {
      const image = fs.readFileSync(path.join(baseDir, 'assets', name));
      if (image.length <= 200 * 1024) return `data:${type};base64,${image.toString('base64')}`;
    } catch (error) { /* no such file */ }
  }
  return null;
};

// Problems with a connector definition, as sentences; empty when it is fine.
const validateDefinition = (def) => {
  const problems = [];
  if (!def || typeof def !== 'object') return ['the definition is not an object'];
  if (!ID.test(String(def.id || ''))) problems.push('"id" must be lowercase letters, digits and dashes');
  if (!def.name) problems.push('"name" is missing');
  const server = def.server || {};
  if (!server.script && !server.command && !server.url) problems.push('"server" needs a "url" (a hosted MCP server), a "script" (run with Studio\'s own Node) or a "command"');
  const ADDRESS = /^\{([a-zA-Z][a-zA-Z0-9]*)\}$/.exec(server.url || '');
  if (ADDRESS) {
    const field = (def.settings || []).find((one) => one.key === ADDRESS[1]);
    if (!field || field.type !== 'text' || !field.required) problems.push(`"server.url" is a setting, so "${ADDRESS[1]}" must be a required setting of the type "text"`);
  } else if (server.url && !/^(https:\/\/|http:\/\/127\.0\.0\.1:\d+\/)[^{}]+$/.test(server.url)) problems.push('"server.url" must be a https address, an app on this computer ("http://127.0.0.1:<port>/…"), or one setting alone, such as "{address}"');
  if (server.script && path.isAbsolute(server.script)) problems.push('"server.script" must be a path inside the connector\'s folder');
  const keys = new Set();
  if (def.signIn) {
    if (!server.url) problems.push('"signIn" is only for a hosted server ("server.url")');
    if (!JSON.stringify(server.headers || {}).includes('{token}')) problems.push('"signIn" needs "{token}" in "server.headers"');
  }
  if (def.signInOptional && !def.signIn) problems.push('"signInOptional" needs "signIn"');
  if (def.signIn && typeof def.signIn === 'object') {
    const { clientId, clientSecret, scopes, tokenUrl, authorizeUrl, deviceUrl, port } = def.signIn;
    if (port != null && !(Number.isInteger(port) && port > 1023 && port < 65536)) problems.push('"signIn.port" must be a number from 1024 to 65535');
    if (!clientId) problems.push('"signIn.clientId" is missing');
    if (!Array.isArray(scopes)) problems.push('"signIn.scopes" must be a list');
    if (!tokenUrl || !(authorizeUrl || deviceUrl)) problems.push('"signIn" needs a "tokenUrl", and an "authorizeUrl" or a "deviceUrl"');
    for (const address of [tokenUrl, authorizeUrl, deviceUrl]) if (address && !/^https:\/\/[^{}]+$/.test(address)) problems.push(`"signIn" has an address that is not https: ${address}`);
    if (clientSecret && !(def.settings || []).some((field) => field.type === 'secret' && clientSecret === `{${field.key}}`)) problems.push('"signIn.clientSecret" must be a setting of the type "secret"');
  }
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
  const used = JSON.stringify([server.args || [], server.env || {}, server.headers || {}, def.signIn || {}]).match(/\{([a-zA-Z][a-zA-Z0-9]*)\}/g) || [];
  for (const token of used) {
    const key = token.slice(1, -1);
    if (!keys.has(key) && !(def.signIn && key === 'token')) problems.push(`"${token}" is used but is not a setting`);
  }
  return problems;
};

const isFilled = (field, value) => (field.type === 'folders' ? Array.isArray(value) && value.length > 0 : typeof value === 'string' && value.trim() !== '');

const SIGN_IN = 'the sign-in';
// A server on this computer, such as a local Supabase, needs no https and no sign-in.
const isLocal = (url) => url.protocol === 'http:' && ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname);
const signsIn = (def, values) => {
  if (!def.signIn || def.signInOptional) return false;
  const key = (/^\{(.+)\}$/.exec(def.server.url || '') || [])[1];
  return !(key && URL.canParse(String(values[key] || '').trim()) && isLocal(new URL(String(values[key]).trim())));
};

// The settings that still need a value before the connector can start.
const missingSettings = (def, values) => (def.settings || []).filter((f) => f.required && !isFilled(f, values[f.key])).map((f) => f.label || f.key)
  .concat(signsIn(def, values) && !values.token ? [SIGN_IN] : []);

const toDo = (missing) => (missing.includes(SIGN_IN) ? `Sign in${missing.length > 1 ? ` and fill in ${missing.filter((label) => label !== SIGN_IN).join(', ')}` : ''}` : `Fill in ${missing.join(', ')}`);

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

// The address of a hosted server, which may be a setting where it differs by
// region or customer.
const addressOf = (def, values) => {
  if (!def.server.url.startsWith('{')) return def.server.url;
  const text = expandEnv({ url: def.server.url }, values).url.trim();
  let url;
  try {
    url = new URL(text);
  } catch (error) {
    url = null;
  }
  if (!url || !(url.protocol === 'https:' || isLocal(url)) || url.username || url.password || url.hash) throw new Error(`The address of ${def.name} must start with https:// and be the full one (http:// only for this computer, such as http://localhost:8000/mcp)`);
  return text;
};

// A header is left out when its setting is not filled in, such as an optional key.
const headersOf = (def, values) => {
  const filled = Object.entries(def.server.headers || {}).filter(([, text]) => (String(text).match(/\{[a-zA-Z0-9-]+\}/g) || []).every((one) => values[one.slice(1, -1)]));
  return expandEnv(Object.fromEntries(filled), values);
};

// The environment variables that are filled from a secret.
const secretEnv = (def) => {
  const secrets = (def.settings || []).filter((field) => field.type === 'secret').map((field) => `{${field.key}}`);
  return Object.fromEntries(Object.entries(def.server.env || {}).filter(([, text]) => secrets.some((secret) => String(text).includes(secret))));
};

// The entry Studio's MCP client starts. A "url" connector runs bridge.js,
// which gets the address and the headers at the start; so does a "command"
// one, and bridge.js then starts that program. A "script" one runs on
// Studio's own Node (Electron in Node mode), so the user needs no Node or
// npx of their own.
const buildServerEntry = (def, values, { baseDir, execPath }) => {
  const server = def.server || {};
  if (server.url || server.command) {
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
  return {
    name: def.name,
    description: def.description || '',
    disabled: false,
    transport: 'stdio',
    command: execPath,
    args: [path.join(baseDir, server.script), ...expandArgs(server.args, values)],
    env: { ...expandEnv(server.env, values), ELECTRON_RUN_AS_NODE: '1' },
  };
};

// mcp: { addServer(id, entry) -> Disposable, setServerCommand(id, resolve) -> Disposable }
// secrets: { get(id, key), set(id, key, value), remove(id, key) }
// approvals: (id) -> Promise of what bridge.js needs to ask before a change: { approvals: address, key }
// signIn: { start({ url, own }) -> Promise of { done, cancel, code }, renew(signIn, { clientSecret }), runsOut(signIn) }, see signin.js
// check: (server) -> Promise that fails when a hosted server refuses the settings
const createConnectors = ({ storagePath, mcp, secrets, execPath, approvals = async () => ({}), signIn = null, check = async () => {}, log = console }) => {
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
    if (item.def.signIn) values.token = (await secrets.get(item.def.id, 'token')) || '';
    return values;
  };

  // A sign-in keeps its token where a typed one goes. What it needs to renew
  // the token is no secret, except the refresh token.
  const REFRESH = 'tokenRefresh';
  const keepSignIn = async (id, { token, refresh, ...rest }) => {
    await secrets.set(id, REFRESH, refresh || '-'); // the keystore takes no empty text
    await secrets.set(id, 'token', token);
    save(id, { ...savedFor(id), signIn: rest });
  };
  const dropSignIn = async (id) => {
    await secrets.remove(id, REFRESH);
    await secrets.remove(id, 'token');
    save(id, { ...savedFor(id), signIn: null });
  };

  // What signin.js needs where the user signs in with an app of their own.
  const ownClient = (def, values) => {
    if (typeof def.signIn !== 'object') return null;
    const { clientId, clientSecret } = expandEnv({ clientId: def.signIn.clientId, clientSecret: def.signIn.clientSecret || '' }, values);
    return { ...def.signIn, clientId: clientId.trim(), clientSecret };
  };

  // One at a time for each connector: a server retires the refresh token once
  // it is used, so a second renewal with the same one would end the sign-in.
  const renewals = new Map();
  const renewToken = (item) => {
    const { id, name } = item.def;
    if (!renewals.has(id)) {
      const run = async () => {
        const record = savedFor(id);
        const refresh = await secrets.get(id, REFRESH);
        try {
          const own = ownClient(item.def, await valuesWithSecrets(item)) || {};
          const renewed = await signIn.renew({ ...record.signIn, refresh: refresh === '-' ? '' : refresh }, own);
          // Signed out, or signed in again, in the meantime.
          if ((savedFor(id).signIn || {}).session === record.signIn.session) await keepSignIn(id, renewed);
        } catch (error) {
          if (!error.over) throw error;
          if ((savedFor(id).signIn || {}).session === record.signIn.session) await dropSignIn(id);
          throw new Error(`Sign in to ${name} again under Settings > AI connectors`);
        }
      };
      renewals.set(id, run().finally(() => renewals.delete(id)));
    }
    return renewals.get(id);
  };

  // The browser a user is signing in with, by connector.
  const waiting = new Map();

  const local = (def, values) => ({ connector: def.id, name: def.name, local: { command: def.server.command, args: expandArgs(def.server.args, values), env: expandEnv(def.server.env, values), needs: def.server.needs || '' } });
  const hosted = (def, values) => ({ connector: def.id, name: def.name, url: addressOf(def, values), headers: headersOf(def, values) });

  // The part of `env` that holds secrets. Studio reads `env` right after the
  // command is resolved, and also hands it to its window whenever the list of
  // servers is shown. So the secrets are in it only for the start itself:
  // setImmediate comes after Studio's read and before any other request.
  const startWithSecrets = (item, entry) => async () => {
    const { signIn: signedIn } = savedFor(item.def.id);
    if (signedIn && signIn.runsOut(signedIn)) await renewToken(item);
    const values = await valuesWithSecrets(item);
    const missing = missingSettings(item.def, values);
    if (missing.length) throw new Error(`${toDo(missing)} under Settings > AI connectors first`);
    const { url, command } = item.def.server;
    const extra = url || command
      ? { [VARIABLE]: JSON.stringify({ ...(url ? hosted(item.def, values) : local(item.def, values)), renews: !!signedIn, ...(await approvals(item.def.id)) }) }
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
      item.error = `${toDo(missing)} first`;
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
      logo: item.logo,
      extensionId: item.extensionId,
      serverId: SERVER_PREFIX + item.def.id,
      enabled: !!record.enabled,
      running: !!item.active,
      hosted: !!item.def.server.url,
      signIn: item.def.signIn ? { signedIn: !!(record.signIn && values.token), account: (record.signIn && record.signIn.account) || '', optional: !signsIn(item.def, values) } : null,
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
        // The token of a sign-in is not one the user pasted.
        isSet: field.type === 'secret' ? !!values[field.key] && !(record.signIn && field.key === 'token') : undefined,
      })),
    };
  };

  return {
    registerConnector(def, { baseDir, extensionId } = {}) {
      const problems = validateDefinition(def);
      if (problems.length) throw new Error(`The AI connector ${def && def.id} is not valid: ${problems.join('; ')}`);
      if (connectors.has(def.id)) throw new Error(`An AI connector with the id ${def.id} is already registered`);
      const item = { def, baseDir: baseDir || process.cwd(), extensionId: extensionId || null, active: null, error: null };
      item.logo = logoOf(item.baseDir);
      connectors.set(def.id, item);
      const ready = apply(def.id).catch((error) => {
        item.error = error.message;
      });
      return {
        ready,
        dispose() {
          if (waiting.has(def.id)) waiting.get(def.id).cancel();
          stop(item);
          connectors.delete(def.id);
        },
      };
    },
    // What approvals.js needs to know about a connector.
    find(id) {
      const item = connectors.get(id);
      return item ? { name: item.def.name, target: item.def.target, place: item.def.server.command ? 'this computer' : 'your account' } : null;
    },
    // Opens the browser; resolves once the user has signed in there. It is
    // then switched on, as that is what a sign-in is for.
    async signIn(id) {
      const item = connectors.get(id);
      if (!item || !item.def.signIn) throw new Error(`${id} has no sign-in`);
      if (waiting.has(id)) waiting.get(id).cancel();
      const turn = { cancelled: false, cancel() { this.cancelled = true; if (this.started) this.started.cancel(); } };
      waiting.set(id, turn);
      try {
        const values = await valuesWithSecrets(item);
        const own = ownClient(item.def, values);
        if (own && (!own.clientId || (item.def.signIn.clientSecret && !own.clientSecret))) throw new Error(`Fill in the client ID${item.def.signIn.clientSecret ? ' and the client secret' : ''} first`);
        turn.started = await signIn.start({ url: addressOf(item.def, values), own });
        if (turn.cancelled) turn.started.cancel();
        const result = await turn.started.done;
        await check(hosted(item.def, { ...(await valuesWithSecrets(item)), token: result.token }));
        if (turn.cancelled || connectors.get(id) !== item) throw new Error('The sign-in was cancelled');
        await keepSignIn(id, result);
        save(id, { ...savedFor(id), enabled: true });
        await apply(id);
        return view(item);
      } finally {
        if (waiting.get(id) === turn) waiting.delete(id);
      }
    },
    // The code to type in the browser, where the sign-in works that way.
    signInCode(id) {
      return waiting.get(id)?.started?.code || null;
    },
    cancelSignIn(id) {
      if (waiting.has(id)) waiting.get(id).cancel();
    },
    // A new token for bridge.js when the server no longer takes the old one.
    async renewedHeaders(id) {
      const item = connectors.get(id);
      if (!item || !item.active || !savedFor(id).signIn) return null;
      await renewToken(item);
      return hosted(item.def, await valuesWithSecrets(item)).headers;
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
      // A key or a sign-in belongs to the server it was given for: with another
      // address the saved ones are forgotten, and never sent there.
      const before = await valuesWithSecrets(item);
      const key = (/^\{(.+)\}$/.exec(item.def.server.url || '') || [])[1];
      const moved = !!key && key in plain && plain[key].trim() !== String(before[key] || '').trim();
      if (moved) addressOf(item.def, plain);
      // Studio only logs why a server did not connect, so a wrong key is
      // reported here, where the user sees it, and is not saved.
      if (item.def.server.url && Object.keys(typed).length) {
        const kept = moved ? {} : before;
        const values = { ...kept, ...plain, ...typed };
        if (!missingSettings(item.def, values).length) await check(hosted(item.def, values));
      }
      if (moved) {
        if (waiting.has(id)) waiting.get(id).cancel();
        for (const field of item.def.settings || []) if (field.type === 'secret') await secrets.remove(id, field.key); // eslint-disable-line no-await-in-loop
      }
      if (record.signIn && (typed.token || moved)) await dropSignIn(id); // a typed token takes its place
      for (const [key, secret] of Object.entries(typed)) await secrets.set(id, key, secret); // eslint-disable-line no-await-in-loop
      save(id, { ...savedFor(id), enabled: enabled == null ? record.enabled : !!enabled, values: plain });
      await apply(id);
      return view(item);
    },
    async forget(id) {
      const item = connectors.get(id);
      if (!item) throw new Error(`No AI connector ${id}`);
      // Signing out keeps the settings, such as the client ID, for the next time.
      const { signIn: signedIn, values } = savedFor(id);
      if (signedIn) {
        await dropSignIn(id);
        save(id, { enabled: false, values });
        await apply(id);
        return view(item);
      }
      for (const field of item.def.settings || []) if (field.type === 'secret') await secrets.remove(id, field.key); // eslint-disable-line no-await-in-loop
      if (item.def.signIn) await dropSignIn(id);
      save(id, { enabled: false, values: {} });
      await apply(id);
      return view(item);
    },
    stopAll() {
      for (const turn of waiting.values()) turn.cancel();
      for (const item of connectors.values()) stop(item);
    },
  };
};

module.exports = { SERVER_PREFIX, validateDefinition, missingSettings, expandArgs, buildServerEntry, createConnectors };
