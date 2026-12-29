'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { missingSettings, validateDefinition } = require('../../core/lib/connectors');
const { fillTarget } = require('../../core/lib/approvals');
const definition = require('../connector.json');
const extension = require('../main');

test('the core accepts the definition, and asks for the sign-in, except on this computer', () => {
  assert.deepEqual(validateDefinition(definition), []);
  assert.deepEqual(missingSettings(definition, { address: definition.settings[0].default }), ['the sign-in']);
  assert.deepEqual(missingSettings(definition, { address: definition.settings[0].default, token: 't' }), []);
  assert.deepEqual(missingSettings(definition, { address: 'http://localhost:54321/mcp' }), []);
});

test('"Allow for this chat" covers no more than it should', () => {
  // Which part of a call names what it changes is not known, so every change is asked about.
  assert.equal(fillTarget(definition.target, { id: 'x' }), null);
});

test('plugs into the core, and says so when the core is missing or too old', () => {
  const subscriptions = [];
  const registered = [];
  const core = { apiVersion: 5, registerConnector: (def) => { registered.push(def.id); return { dispose() {} }; } };
  const activate = (exported) => extension.activate({ subscriptions, extensions: { getExports: () => exported } });
  activate(core);
  assert.deepEqual(registered, ['supabase']);
  assert.equal(subscriptions.length, 1);
  assert.throws(() => activate(undefined), /Install it and switch it on/);
  assert.throws(() => activate({ ...core, apiVersion: 4 }), /0\.6\.0 or newer/);
});
