'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { missingSettings, validateDefinition } = require('../../core/lib/connectors');
const { fillTarget } = require('../../core/lib/approvals');
const definition = require('../connector.json');
const extension = require('../main');

test('the core accepts the definition', () => {
  assert.deepEqual(validateDefinition(definition), []);
  assert.deepEqual(missingSettings(definition, {}), ['Client ID', 'Client secret', 'the sign-in']);
  assert.equal(fillTarget(definition.target, { threadId: 't1', labelIds: ['a'] }), 't1');
  // No thread: "Allow for this chat" then covers only the one mail.
  assert.equal(fillTarget(definition.target, { to: ['a@example.com'], body: 'x' }), null);
  assert.equal(fillTarget(definition.target, { messageId: 'm1', to: ['a@example.com'] }), null);
});

test('asks Google for no more permissions than it needs', () => {
  assert.deepEqual(definition.signIn.scopes.map((scope) => scope.split('/').pop()), ['gmail.modify']);
});

test('plugs into the core, and says so when the core is missing or too old', () => {
  const subscriptions = [];
  const registered = [];
  const core = { apiVersion: 3, registerConnector: (def) => { registered.push(def.id); return { dispose() {} }; } };
  const activate = (exported) => extension.activate({ subscriptions, extensions: { getExports: () => exported } });
  activate(core);
  assert.deepEqual(registered, ['gmail']);
  assert.equal(subscriptions.length, 1);
  assert.throws(() => activate(undefined), /Install it and switch it on/);
  assert.throws(() => activate({ ...core, apiVersion: 2 }), /0\.3\.0 or newer/);
});
