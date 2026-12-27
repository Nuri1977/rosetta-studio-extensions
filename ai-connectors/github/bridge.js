// Passes MCP messages between Studio (stdin and stdout, one JSON message per
// line) and GitHub's official MCP server (HTTPS), and adds the user's token.
// Tools that GitHub does not mark as read-only run only when the user, or the
// chat's Autopilot, allows it: see approvals.js.
const http = require('node:http');
const https = require('node:https');
const readline = require('node:readline');
const tls = require('node:tls');
const { ask } = require('./approvals.js');

const SERVER_URL = new URL('https://api.githubcopilot.com/mcp/');
const TOOLSETS = 'context,repos,issues,pull_requests';
const TIMEOUT_MS = 120000;

const createBridge = ({ token, send, approve = async () => false, url = SERVER_URL, agent }) => {
  const client = url.protocol === 'http:' ? http : https; // http: only in the tests
  const tools = new Map(); // name -> whether it only reads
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
        Authorization: `Bearer ${token}`,
        'X-MCP-Toolsets': TOOLSETS,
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
    request.on('timeout', () => request.destroy(new Error('GitHub did not answer in time')));
    request.on('error', reject);
    request.end(JSON.stringify(message));
  });

  // The answer is one JSON message or a stream of events that hold them.
  const messagesIn = ({ headers, body }) => {
    if (!body.trim()) return [];
    if (!/text\/event-stream/.test(headers['content-type'] || '')) return [JSON.parse(body)];
    return body.split(/\r?\n\r?\n/)
      .map((event) => event.split(/\r?\n/).filter((line) => line.startsWith('data:')).map((line) => line.slice(5).trimStart()).join('\n'))
      .filter(Boolean)
      .map((data) => JSON.parse(data));
  };

  const problem = (status) => {
    if (status === 401) return 'GitHub refused the token: it is wrong, expired or revoked. Create a new one, save it under Settings > AI connectors > GitHub, then disconnect and connect.';
    if (status === 403) return 'GitHub refused the request (403): the token may not have access to this.';
    return `GitHub's MCP server answered with status ${status}`;
  };

  const exchange = async (message) => {
    const answer = await post(message);
    if (answer.status < 200 || answer.status > 299) throw Object.assign(new Error(problem(answer.status)), { status: answer.status });
    if (message.method === 'initialize') session = answer.headers['mcp-session-id'] || null;
    return messagesIn(answer);
  };

  const start = async () => {
    session = null;
    protocolVersion = null;
    const messages = await exchange(initialize);
    protocolVersion = messages.find((m) => m.id === initialize.id)?.result?.protocolVersion || null;
    return messages;
  };

  // GitHub forgets a session after a while and then answers 404.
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
      return tool;
    });

  return async (message) => {
    try {
      if (message.method === 'tools/call') {
        const { name, arguments: args } = message.params || {};
        if (!tools.has(name)) throw new Error(`"${name}" is not one of the GitHub tools`);
        if (!tools.get(name) && !(await approve({ tool: name, args }))) {
          throw new Error(`The user did not allow ${name}, so nothing was changed on GitHub. Do not try it again unless they ask.`);
        }
      }
      if (message.method === 'initialize') initialize = message;
      const messages = message.method === 'initialize' ? await start() : await exchangeAgain(message);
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
        done(new Error(`The proxy refused the connection to GitHub (${response.statusCode})`));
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

// Opens a session with the token; throws what is wrong when GitHub refuses.
const checkToken = async (token, options = {}) => {
  let answer = null;
  const handle = createBridge({ token, agent: proxyAgent(SERVER_URL.hostname), ...options, send: (message) => { answer = message; } });
  await handle({
    jsonrpc: '2.0',
    id: 1,
    method: 'initialize',
    params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'rosetta-studio-github', version: '0.1.0' } },
  });
  if (!answer?.result) throw new Error(answer?.error?.message || 'GitHub did not answer');
};

module.exports = { checkToken, createBridge, proxyAgent };

if (require.main === module) {
  const token = process.env.ROSETTA_GITHUB_CONNECTOR_TOKEN;
  delete process.env.ROSETTA_GITHUB_CONNECTOR_TOKEN;
  const handle = createBridge({
    token,
    agent: proxyAgent(SERVER_URL.hostname),
    approve: (question) => ask(process.env.ROSETTA_GITHUB_CONNECTOR_APPROVALS, question),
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
