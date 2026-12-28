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
  assert.equal(fillTarget(definition.target, { eventId: 'e1' }), 'e1');
  // A new event has no ID yet: "Allow for this chat" then covers only the one call.
  assert.equal(fillTarget(definition.target, { summary: 'New' }), null);
});

test('asks Google for no more permissions than it needs', () => {
  assert.deepEqual(definition.signIn.scopes.map((scope) => scope.split('/').pop()), ['calendar.events', 'calendar.calendarlist.readonly', 'calendar.freebusy']);
});

test('plugs into the core, and says so when the core is missing or too old', () => {
  const subscriptions = [];
  const registered = [];
  const core = { apiVersion: 3, registerConnector: (def) => { registered.push(def.id); return { dispose() {} }; } };
  const activate = (exported) => extension.activate({ subscriptions, extensions: { getExports: () => exported } });
  activate(core);
  assert.deepEqual(registered, ['google-calendar']);
  assert.equal(subscriptions.length, 1);
  assert.throws(() => activate(undefined), /Install it and switch it on/);
  assert.throws(() => activate({ ...core, apiVersion: 2 }), /0\.3\.0 or newer/);
});
