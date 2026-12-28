'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { missingSettings, validateDefinition } = require('../../core/lib/connectors');
const { fillTarget } = require('../../core/lib/approvals');
const definition = require('../connector.json');
const extension = require('../main');

test('the core accepts the definition, and asks for the sign-in only', () => {
  assert.deepEqual(validateDefinition(definition), []);
  assert.deepEqual(missingSettings(definition, {}), ['the sign-in']);
  assert.deepEqual(missingSettings(definition, { token: 't' }), []);
  assert.equal(fillTarget(definition.target, { page_id: 'p1' }), 'p1');
  // No single page: "Allow for this chat" then covers only the one call.
  assert.equal(fillTarget(definition.target, { pages: [] }), null);
});

test('plugs into the core, and says so when the core is missing or too old', () => {
  const subscriptions = [];
  const registered = [];
  const core = { apiVersion: 2, registerConnector: (def) => { registered.push(def.id); return { dispose() {} }; } };
  const activate = (exported) => extension.activate({ subscriptions, extensions: { getExports: () => exported } });
  activate(core);
  assert.deepEqual(registered, ['notion']);
  assert.equal(subscriptions.length, 1);
  assert.throws(() => activate(undefined), /Install it and switch it on/);
  assert.throws(() => activate({ ...core, apiVersion: 1 }), /0\.2\.0 or newer/);
});
