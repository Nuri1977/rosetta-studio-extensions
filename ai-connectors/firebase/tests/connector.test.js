'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { missingSettings, validateDefinition } = require('../../core/lib/connectors');
const { fillTarget } = require('../../core/lib/approvals');
const definition = require('../connector.json');
const extension = require('../main');

test('the core accepts the definition, and asks for what it needs', () => {
  assert.deepEqual(validateDefinition(definition), []);
  assert.deepEqual(missingSettings(definition, {}), ['Project folder']);
  assert.deepEqual(missingSettings(definition, {'folder': '/shop'}), []);
});

test('"Allow for this chat" covers no more than it should', () => {
  // Which part of a call names what it changes is not known, so every change is asked about.
  assert.equal(fillTarget(definition.target, { id: 'x' }), null);
});

test('plugs into the core, and says so when the core is missing or too old', () => {
  const subscriptions = [];
  const registered = [];
  const core = { apiVersion: 7, registerConnector: (def) => { registered.push(def.id); return { dispose() {} }; } };
  const activate = (exported) => extension.activate({ subscriptions, extensions: { getExports: () => exported } });
  activate(core);
  assert.deepEqual(registered, ['firebase']);
  assert.equal(subscriptions.length, 1);
  assert.throws(() => activate(undefined), /Install it and switch it on/);
  assert.throws(() => activate({ ...core, apiVersion: 6 }), /0\.7\.0 or newer/);
});
