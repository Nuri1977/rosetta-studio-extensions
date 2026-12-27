// Asks the user before the assistant changes something on GitHub, with
// Studio's own prompt in the chat. bridge.js runs as a process of its own, so
// it sends its questions here over a local socket (a named pipe on Windows).
const crypto = require('node:crypto');
const fs = require('node:fs');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');
const readline = require('node:readline');

const LONGEST_VALUE = 1500;

// What the prompt shows: the tool and everything it is given.
const describe = (tool, args = {}) => {
  const lines = Object.entries(args).map(([name, value]) => {
    const text = typeof value === 'string' ? value : JSON.stringify(value, null, 2);
    const cut = text.length > LONGEST_VALUE ? `${text.slice(0, LONGEST_VALUE)}\n[... ${text.length - LONGEST_VALUE} more characters]` : text;
    return `${name}: ${cut}`;
  });
  return [`GitHub: ${tool}`, ...lines].join('\n');
};

// Studio's gate answers by itself when the chat is on Autopilot or the user
// chose "Allow for this chat"; otherwise it shows the prompt.
const createApprover = (studio) => {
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

  return async ({ tool, args }) => {
    const chat = await askingChat();
    if (!chat) return false;
    const target = args?.owner && args?.repo ? `${args.owner}/${args.repo}` : 'your GitHub account';
    return studio.TerminalConfirmGate.request({
      event: chat.context.event,
      conversationId: chat.context.conversationId,
      toolName: tool,
      command: describe(tool, args),
      cwd: `GitHub: ${target}`,
      // What "Allow for this chat" covers: this tool on this repository, or
      // only this call while it is not certain which chat made it.
      allowScope: chat.several ? `github:${crypto.randomUUID()}` : `github:${tool}:${target}`,
    });
  };
};

// Listens for the questions of bridge.js. Each is one line of JSON with a
// `tool` and its `args`; the answer is `{"allowed":true}` or false.
const listen = async (approve) => {
  const folder = process.platform === 'win32' ? null : fs.mkdtempSync(path.join(os.tmpdir(), 'rosetta-github-'));
  const address = folder ? path.join(folder, 'approve') : `\\\\.\\pipe\\rosetta-github-${crypto.randomUUID()}`;
  const server = net.createServer((socket) => {
    socket.on('error', () => undefined);
    readline.createInterface({ input: socket }).once('line', async (line) => {
      let allowed = false;
      try {
        allowed = (await approve(JSON.parse(line))) === true;
      } catch { /* not asked, so not allowed */ }
      socket.end(`${JSON.stringify({ allowed })}\n`);
    });
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(address, resolve);
  });
  return {
    address,
    dispose: () => {
      server.close();
      if (folder) fs.rmSync(folder, { recursive: true, force: true });
    },
  };
};

// The side of bridge.js. No answer counts as no.
const ask = (address, question) => new Promise((resolve) => {
  if (!address) {
    resolve(false);
    return;
  }
  const socket = net.connect(address, () => socket.write(`${JSON.stringify(question)}\n`));
  let answer = '';
  socket.on('data', (chunk) => { answer += chunk; });
  socket.on('error', () => resolve(false));
  socket.on('close', () => {
    try {
      resolve(JSON.parse(answer).allowed === true);
    } catch {
      resolve(false);
    }
  });
});

module.exports = { ask, createApprover, describe, listen };
