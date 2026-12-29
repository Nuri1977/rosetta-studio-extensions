'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { missingSettings, validateDefinition } = require('../../core/lib/connectors');
const { fillTarget } = require('../../core/lib/approvals');
const definition = require('../connector.json');
const extension = require('../main');

test('the core accepts the definition', () => {
  assert.deepEqual(validateDefinition(definition), []);
  assert.deepEqual(missingSettings(definition, {}), ['the sign-in']);
  assert.deepEqual(missingSettings(definition, { token: 't' }), []); // pasted, or from the sign-in
  assert.equal(fillTarget(definition.target, { owner: 'a', repo: 'b' }), 'a/b');
});

test('plugs into the core, and says so when the core is missing', () => {
  const subscriptions = [];
  const registered = [];
  const exportsOf = { apiVersion: 3, registerConnector: (def) => { registered.push(def.id); return { dispose() {} }; } };
  extension.activate({ subscriptions, extensions: { getExports: () => exportsOf } });
  assert.deepEqual(registered, ['github']);
  assert.equal(subscriptions.length, 1);
  assert.throws(() => extension.activate({ subscriptions, extensions: { getExports: () => undefined } }), /Install it and switch it on/);
  assert.throws(() => extension.activate({ subscriptions, extensions: { getExports: () => ({ ...exportsOf, apiVersion: 1 }) } }), /0\.3\.0 or newer/);
});
