'use strict';
// Asks the user before the assistant changes something with a connector, with
// Studio's own prompt in the chat. bridge.js runs as a process of its own, so
// it sends its questions here over a local socket (a named pipe on Windows).
const crypto = require('node:crypto');
const fs = require('node:fs');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');
const readline = require('node:readline');

const LONGEST_VALUE = 1500;

// What the prompt shows: the connector, the tool and everything it is given.
const describe = (name, tool, args = {}) => {
  const lines = Object.entries(args).map(([name, value]) => {
    const text = typeof value === 'string' ? value : JSON.stringify(value, null, 2);
    const cut = text.length > LONGEST_VALUE ? `${text.slice(0, LONGEST_VALUE)}\n[... ${text.length - LONGEST_VALUE} more characters]` : text;
    return `${name}: ${cut}`;
  });
  return [`${name}: ${tool}`, ...lines].join('\n');
};

// "{owner}/{repo}" with the tool's arguments in place; null when one is missing.
const fillTarget = (pattern, args) => {
  if (!pattern) return null;
  const keys = [...pattern.matchAll(/\{(\w+)\}/g)].map((match) => match[1]);
  if (!keys.every((key) => ['string', 'number'].includes(typeof args?.[key]) && args[key] !== '')) return null;
  return pattern.replace(/\{(\w+)\}/g, (_match, key) => args[key]);
};

// `find(id)` gives the `name` of a connector and its `target` pattern: what
// "Allow for this chat" covers besides the tool.
// Studio's gate answers by itself when the chat is on Autopilot or the user
// chose "Allow for this chat"; otherwise it shows the prompt.
const createApprover = (studio, find) => {
  // An MCP call does not say which chat it is from. With one chat at work it
  // is that one. With more, a chat that is not on Autopilot is asked, so one
  // chat's Autopilot never covers a change another chat makes.
  const askingChat = async () => {
    const latest = studio.AgentService.currentAgentContext;
    if (!latest) return null;
    // The latest one last, so it is the one asked when several could be.
    const running = (await studio.MainDatabaseService.getConversations())
      .map(({ id }) => studio.AgentService.getAgentContext(id))
      .filter((context) => context && context.conversationId !== latest.conversationId)
      .concat(latest);
    const careful = running.filter(({ conversationId }) => !studio.TerminalConfirmGate.isAutopilot(conversationId));
    return { context: careful[careful.length - 1] || latest, several: running.length > 1 };
  };

  return async ({ connector, tool, args }) => {
    const definition = find(connector);
    if (!definition) return false;
    const chat = await askingChat();
    if (!chat) return false;
    const target = fillTarget(definition.target, args);
    return studio.TerminalConfirmGate.request({
      event: chat.context.event,
      conversationId: chat.context.conversationId,
      toolName: tool,
      command: describe(definition.name, tool, args),
      cwd: `${definition.name}: ${target || definition.place || 'your account'}`,
      // What "Allow for this chat" covers: this tool on this target. Only
      // this call when the target or the chat that made it is not known.
      allowScope: `${connector}:${chat.several || (definition.target && !target) ? crypto.randomUUID() : `${tool}:${target || ''}`}`,
    });
  };
};

// Listens for the questions of bridge.js. Each is one line of JSON with the
// `connector`, the `tool` and its `args`; the answer is `{"allowed":true}` or
// false. With `renew: true` and the `key` that the core gave to that bridge it
// asks for a new token instead; the answer is then `{"headers":{...}}`.
const listen = async (approve, renewedHeaders = async () => null) => {
  const secret = crypto.randomBytes(32);
  const keyFor = (connector) => crypto.createHmac('sha256', secret).update(String(connector)).digest('hex');
  const folder = process.platform === 'win32' ? null : fs.mkdtempSync(path.join(os.tmpdir(), 'rosetta-ai-'));
  const address = folder ? path.join(folder, 'approve') : `\\\\.\\pipe\\rosetta-ai-${crypto.randomUUID()}`;
  const server = net.createServer((socket) => {
    socket.on('error', () => undefined);
    readline.createInterface({ input: socket }).once('line', async (line) => {
      let answer = { allowed: false };
      try {
        const question = JSON.parse(line);
        if (question.renew === true) {
          answer = { headers: question.key === keyFor(question.connector) ? await renewedHeaders(question.connector) : null };
        } else answer = { allowed: (await approve(question)) === true };
      } catch (error) {
        // Not asked, so not allowed. Why a token was not renewed is told.
        answer.problem = error.message;
      }
      socket.end(`${JSON.stringify(answer)}\n`);
    });
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(address, resolve);
  });
  return {
    address,
    keyFor,
    dispose: () => {
      server.close();
      if (folder) fs.rmSync(folder, { recursive: true, force: true });
    },
  };
};

// The side of bridge.js.
const exchange = (address, question) => new Promise((resolve) => {
  if (!address) {
    resolve({});
    return;
  }
  const socket = net.connect(address, () => socket.write(`${JSON.stringify(question)}\n`));
  let answer = '';
  socket.on('data', (chunk) => { answer += chunk; });
  socket.on('error', () => resolve({}));
  socket.on('close', () => {
    try {
      resolve(JSON.parse(answer) || {});
    } catch {
      resolve({});
    }
  });
});

// No answer counts as no.
const ask = async (address, question) => (await exchange(address, question)).allowed === true;

const askForHeaders = async (address, connector, key) => {
  const { headers, problem } = await exchange(address, { connector, renew: true, key });
  if (problem) throw new Error(problem);
  return headers || null;
};

module.exports = { ask, askForHeaders, createApprover, describe, fillTarget, listen };
