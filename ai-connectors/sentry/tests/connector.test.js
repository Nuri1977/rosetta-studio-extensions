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
});

test('"Allow for this chat" covers no more than it should', () => {
  assert.equal(fillTarget(definition.target, { organizationSlug: 'o', issueId: 'P-1' }), 'o/P-1');
  assert.equal(fillTarget(definition.target, { organizationSlug: 'o', name: 'new' }), null); // only the one call
});

test('plugs into the core, and says so when the core is missing or too old', () => {
  const subscriptions = [];
  const registered = [];
  const core = { apiVersion: 3, registerConnector: (def) => { registered.push(def.id); return { dispose() {} }; } };
  const activate = (exported) => extension.activate({ subscriptions, extensions: { getExports: () => exported } });
  activate(core);
  assert.deepEqual(registered, ['sentry']);
  assert.equal(subscriptions.length, 1);
  assert.throws(() => activate(undefined), /Install it and switch it on/);
  assert.throws(() => activate({ ...core, apiVersion: 1 }), /0\.3\.0 or newer/);
});
