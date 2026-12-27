'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { ask, createApprover, describe, listen } = require('../lib/approvals.js');

// `chats`: the running chats, latest last, each { id, autopilot }.
const studio = (chats, answer = true) => {
  const requests = [];
  const contextOf = ({ id }) => ({ conversationId: id, event: `window of ${id}` });
  return {
    requests,
    AgentService: {
      currentAgentContext: chats.length ? contextOf(chats[chats.length - 1]) : null,
      getAgentContext: (id) => (chats.some((chat) => chat.id === id) ? contextOf({ id }) : null),
    },
    MainDatabaseService: { getConversations: async () => [{ id: 1 }, { id: 2 }, { id: 3 }] },
    TerminalConfirmGate: {
      isAutopilot: (id) => chats.find((chat) => chat.id === id).autopilot === true,
      request: async (options) => { requests.push(options); return answer; },
    },
  };
};
const find = (id) => (id === 'demo' ? { name: 'Demo', target: '{owner}/{repo}' } : null);
const question = { connector: 'demo', tool: 'create_branch', args: { owner: 'a', repo: 'b', branch: 'c' } };

test('asks in the running chat, with the tool and what it is given', async () => {
  const fake = studio([{ id: 2 }]);
  assert.equal(await createApprover(fake, find)(question), true);
  const [request] = fake.requests;
  assert.equal(request.conversationId, 2);
  assert.equal(request.command, 'Demo: create_branch\nowner: a\nrepo: b\nbranch: c');
  assert.equal(request.allowScope, 'demo:create_branch:a/b');
});

test('refuses when no chat is running', async () => {
  const fake = studio([]);
  assert.equal(await createApprover(fake, find)(question), false);
  assert.equal(fake.requests.length, 0);
});

test('the Autopilot of one chat does not cover another that runs at the same time', async () => {
  const fake = studio([{ id: 1 }, { id: 3, autopilot: true }]);
  await createApprover(fake, find)(question);
  await createApprover(fake, find)(question);
  assert.deepEqual(fake.requests.map((r) => r.conversationId), [1, 1]);
  assert.notEqual(fake.requests[0].allowScope, fake.requests[1].allowScope);
});

test('"Allow for this chat" covers one call when the target is not known', async () => {
  const fake = studio([{ id: 2 }]);
  await createApprover(fake, find)({ ...question, args: {} });
  await createApprover(fake, find)({ ...question, args: {} });
  assert.notEqual(fake.requests[0].allowScope, fake.requests[1].allowScope);
  assert.equal(await createApprover(fake, find)({ ...question, connector: 'gone' }), false);
  assert.equal(fake.requests.length, 2);
});

test('says how much of a long value is left out', () => {
  assert.match(describe('Demo', 'x', { content: 'a'.repeat(1600) }), /\[\.\.\. 100 more characters\]/);
});

test('the answer reaches the bridge, and everything but a yes is a no', async (t) => {
  const listener = await listen(async ({ tool }) => {
    if (tool === 'broken') throw new Error('x');
    return tool === 'yes';
  });
  t.after(listener.dispose);
  assert.equal(await ask(listener.address, { tool: 'yes' }), true);
  assert.equal(await ask(listener.address, { tool: 'no' }), false);
  assert.equal(await ask(listener.address, { tool: 'broken' }), false);
  assert.equal(await ask(`${listener.address}-gone`, { tool: 'yes' }), false);
  assert.equal(await ask(undefined, { tool: 'yes' }), false);
});
