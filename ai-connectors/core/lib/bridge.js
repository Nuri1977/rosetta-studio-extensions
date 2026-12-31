'use strict';
// Passes MCP messages between Studio (stdin and stdout, one JSON message per
// line) and a connector's MCP server: a hosted one (HTTPS), with the
// connector's headers, such as the user's token, or a program on this
// computer (see local.js). Tools that the server does not mark as
// read-only run only when the user, or the chat's Autopilot, allows it: see
// approvals.js.
const http = require('node:http');
const https = require('node:https');
const readline = require('node:readline');
const tls = require('node:tls');
const { ask, askForHeaders } = require('./approvals.js');
const { startLocal } = require('./local.js');
const { oneTypeEach } = require('./schemas.js');

// What the bridge process is given: one JSON object with `connector`, `name`,
// `url` and `headers`, or `local` with the program to start; `approvals`, and
// `renews` with a `key` when the user signed in, so the token can be renewed.
const VARIABLE = 'ROSETTA_AI_CONNECTOR';
const TIMEOUT_MS = 120000;

const createBridge = ({ connector, name, url: address, headers: given = {}, send, renewHeaders = null, approve = async () => false, agent, local = null }) => {
  const url = local ? null : new URL(address);
  const client = url?.protocol === 'http:' ? http : https; // http: only in the tests
  const tools = new Map(); // name -> whether it only reads
  let headers = given;
  let renewing = null;
  let initialize = null;
  let session = null;
  let protocolVersion = null;

  const post = (message) => new Promise((resolve, reject) => {
    const request = client.request(url, {
      method: 'POST',
      agent,
      timeout: TIMEOUT_MS,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/event-stream',
        'User-Agent': 'Rosetta-Studio', // some servers refuse a request without it
        ...headers,
        ...(session ? { 'Mcp-Session-Id': session } : {}),
        ...(protocolVersion ? { 'MCP-Protocol-Version': protocolVersion } : {}),
      },
    }, (response) => {
      const chunks = [];
      response.on('data', (chunk) => chunks.push(chunk));
      response.on('error', reject);
      response.on('end', () => resolve({
        status: response.statusCode,
        headers: response.headers,
        body: Buffer.concat(chunks).toString('utf8'),
      }));
    });
    request.on('timeout', () => request.destroy(new Error(`${name} did not answer in time`)));
    request.on('error', reject);
    request.end(JSON.stringify(message));
  });

  // The answer is one JSON message or a stream of events that hold them.
  const messagesIn = ({ headers: answered, body }) => {
    if (!body.trim()) return [];
    if (!/text\/event-stream/.test(answered['content-type'] || '')) return [JSON.parse(body)];
    return body.split(/\r?\n\r?\n/)
      .map((event) => event.split(/\r?\n/).filter((line) => line.startsWith('data:')).map((line) => line.slice(5).trimStart()).join('\n'))
      .filter(Boolean)
      .map((data) => JSON.parse(data));
  };

  const problem = (status) => {
    if (status === 401) return `${name} refused the sign-in: the key or token is wrong, expired or revoked. Save a new one under Settings > AI connectors, then connect again.`;
    if (status === 403) return `${name} refused the request (403): the key or token may not have access to this.`;
    return `The MCP server of ${name} answered with status ${status}`;
  };

  // Messages that are refused at the same time wait for one new token.
  const renewed = async (refused) => {
    if (headers === refused) {
      renewing = renewing || renewHeaders().finally(() => { renewing = null; });
      const fresh = await renewing;
      if (!fresh) return false;
      headers = fresh;
    }
    return true;
  };

  const exchange = async (message) => {
    const used = headers;
    let answer = await post(message);
    if (answer.status === 401 && renewHeaders && (await renewed(used))) answer = await post(message);
    if (answer.status < 200 || answer.status > 299) throw Object.assign(new Error(problem(answer.status)), { status: answer.status });
    if (message.method === 'initialize') session = answer.headers['mcp-session-id'] || null;
    return messagesIn(answer);
  };

  const program = local && startLocal({ ...local, name, send });

  const start = async () => {
    session = null;
    protocolVersion = null;
    const messages = await exchange(initialize);
    protocolVersion = messages.find((m) => m.id === initialize.id)?.result?.protocolVersion || null;
    return messages;
  };

  // A server forgets a session after a while and then answers 404.
  const exchangeAgain = async (message) => {
    try {
      return await exchange(message);
    } catch (error) {
      if (error.status !== 404 || !session) throw error;
      await start();
      await exchange({ jsonrpc: '2.0', method: 'notifications/initialized' });
      return exchange(message);
    }
  };

  // Tools meant for the screens of an app are left out. The icons would only
  // make the list longer.
  const forTheAssistant = (listed) => listed
    .filter((tool) => !tool._meta?.ui?.visibility || tool._meta.ui.visibility.includes('model'))
    .map(({ icons, ...tool }) => {
      tools.set(tool.name, tool.annotations?.readOnlyHint === true);
      return tool.inputSchema ? { ...tool, inputSchema: oneTypeEach(tool.inputSchema) } : tool;
    });

  return async (message) => {
    try {
      if (message.method === 'tools/call') {
        const { name: tool, arguments: args } = message.params || {};
        if (!tools.has(tool)) throw new Error(`"${tool}" is not one of the tools of ${name}`);
        if (!tools.get(tool) && !(await approve({ connector, tool, args }))) {
          throw new Error(`The user did not allow ${tool}, so nothing was changed in ${name}. Do not try it again unless they ask.`);
        }
      }
      if (message.method === 'initialize') initialize = message;
      let messages;
      if (program) messages = await program(message);
      else messages = message.method === 'initialize' ? await start() : await exchangeAgain(message);
      messages.forEach((answer) => {
        if (message.method === 'tools/list' && answer.id === message.id && answer.result?.tools) {
          send({ ...answer, result: { ...answer.result, tools: forTheAssistant(answer.result.tools) } });
        } else send(answer);
      });
    } catch (error) {
      // A message without an id expects no answer.
      if (message.id !== undefined) send({ jsonrpc: '2.0', id: message.id, error: { code: -32000, message: error.message } });
    }
  };
};

// Node does not use HTTPS_PROXY by itself, and some networks allow nothing else.
const proxyAgent = (host, env = process.env) => {
  const proxy = env.HTTPS_PROXY || env.https_proxy;
  const direct = (env.NO_PROXY || env.no_proxy || '').split(',').map((name) => name.trim().replace(/^\*?\./, ''))
    .some((name) => name && (name === '*' || host === name || host.endsWith(`.${name}`)));
  if (!proxy || direct) return undefined;
  const { protocol, hostname, port, username, password } = new URL(proxy);
  const agent = new https.Agent({ keepAlive: true });
  agent.createConnection = (options, done) => {
    const target = `${options.host}:${options.port}`;
    const login = Buffer.from(`${decodeURIComponent(username)}:${decodeURIComponent(password)}`).toString('base64');
    const connect = (protocol === 'https:' ? https : http).request({
      host: hostname.replace(/^\[|\]$/g, ''),
      port: port || (protocol === 'https:' ? 443 : 80),
      method: 'CONNECT',
      path: target,
      agent: false,
      headers: { Host: target, ...(username ? { 'Proxy-Authorization': `Basic ${login}` } : {}) },
    });
    connect.setTimeout(30000, () => connect.destroy(new Error('The proxy did not answer in time')));
    connect.once('error', done);
    connect.once('connect', (response, socket) => {
      if (response.statusCode !== 200) {
        socket.destroy();
        done(new Error(`The proxy refused the connection to ${options.host} (${response.statusCode})`));
        return;
      }
      socket.setTimeout(0);
      const secure = tls.connect({ socket, servername: options.host }, () => {
        secure.off('error', done);
        done(null, secure);
      });
      secure.once('error', done);
    });
    connect.end();
  };
  return agent;
};

// Opens a session with the user's settings; throws what is wrong when the
// server refuses.
const checkServer = async (server) => {
  let answer = null;
  const handle = createBridge({ agent: proxyAgent(new URL(server.url).hostname), ...server, send: (message) => { answer = message; } });
  await handle({
    jsonrpc: '2.0',
    id: 1,
    method: 'initialize',
    params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'rosetta-studio-ai-connectors', version: '0.1.0' } },
  });
  if (!answer?.result) throw new Error(answer?.error?.message || `${server.name} did not answer`);
  // Google's servers greet everyone, and look at the token only here.
  await handle({ jsonrpc: '2.0', method: 'notifications/initialized' });
  await handle({ jsonrpc: '2.0', id: 2, method: 'tools/list' });
  if (!answer?.result) throw new Error(answer?.error?.message || `${server.name} did not list its tools`);
};

module.exports = { VARIABLE, checkServer, createBridge, proxyAgent };

if (require.main === module) {
  const { approvals, renews, key, ...server } = JSON.parse(process.env[VARIABLE]);
  delete process.env[VARIABLE];
  const handle = createBridge({
    ...server,
    agent: server.url && proxyAgent(new URL(server.url).hostname),
    approve: (question) => ask(approvals, question),
    renewHeaders: renews ? () => askForHeaders(approvals, server.connector, key) : null,
    send: (message) => process.stdout.write(`${JSON.stringify(message)}\n`),
  });
  // Requests may overlap, but each waits for the start of the session and for
  // the notifications before it.
  let before = Promise.resolve();
  readline.createInterface({ input: process.stdin })
    .on('line', (line) => {
      if (!line.trim()) return;
      const message = JSON.parse(line);
      const done = before.then(() => handle(message));
      if (message.method === 'initialize' || message.id === undefined) before = done;
    })
    .on('close', () => process.exit(0));
}
