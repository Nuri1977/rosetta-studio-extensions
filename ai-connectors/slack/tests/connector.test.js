'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { validateDefinition } = require('../../core/lib/connectors');
const { fillTarget } = require('../../core/lib/approvals');
const definition = require('../connector.json');
const extension = require('../main');
const manifest = require('../slack-app-manifest.json');

test('the core accepts the definition', () => {
  assert.deepEqual(validateDefinition(definition), []);
  assert.equal(fillTarget(definition.target, { channel_id: 'C1', message: 'hi' }), 'C1');
  // No channel: "Allow for this chat" then covers only the one call.
  assert.equal(fillTarget(definition.target, { title: 'Notes' }), null);
});

test('the link on the settings page makes the Slack app of slack-app-manifest.json', () => {
  const link = new URL(definition.settings[0].link);
  assert.deepEqual(JSON.parse(link.searchParams.get('manifest_json')), manifest);
  assert.equal(manifest.settings.is_mcp_enabled, true);
  assert.equal(manifest.settings.token_rotation_enabled, false); // a rotated token stops working after 12 hours
});

test('plugs into the core, and says so when the core is missing', () => {
  const subscriptions = [];
  const registered = [];
  const exportsOf = { registerConnector: (def) => { registered.push(def.id); return { dispose() {} }; } };
  extension.activate({ subscriptions, extensions: { getExports: () => exportsOf } });
  assert.deepEqual(registered, ['slack']);
  assert.equal(subscriptions.length, 1);
  assert.throws(() => extension.activate({ subscriptions, extensions: { getExports: () => undefined } }), /Install it and switch it on/);
});

test('the README lists exactly the scopes of the manifest', () => {
  const readme = require('node:fs').readFileSync(require('node:path').join(__dirname, '../README.md'), 'utf8');
  const listed = readme.split('\n').filter((line) => /^- \*\*To (read|change something)\*\*/.test(line)).join(' ').match(/`[^`]+`/g).map((scope) => scope.slice(1, -1));
  assert.deepEqual(listed.sort(), [...manifest.oauth_config.scopes.user].sort());
});
