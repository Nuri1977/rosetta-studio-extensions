'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { oneTypeEach } = require('../lib/schemas.js');

test('a list or nothing becomes two alternatives, also deeper down', () => {
  const schema = {
    type: 'object',
    required: ['fields'],
    properties: {
      fields: { type: ['array', 'null'], description: 'Which ones', items: { type: ['object', 'null'], properties: { type: { type: 'string' } }, required: ['type'] } },
    },
  };
  assert.deepEqual(oneTypeEach(schema), {
    type: 'object',
    required: ['fields'],
    properties: {
      fields: {
        description: 'Which ones',
        anyOf: [
          { type: 'array', items: { anyOf: [{ type: 'object', properties: { type: { type: 'string' } }, required: ['type'] }, { type: 'null' }] } },
          { type: 'null' },
        ],
      },
    },
  });
});

test('everything else stays as the server wrote it', () => {
  const schema = {
    type: 'object',
    additionalProperties: false,
    properties: {
      name: { type: ['string', 'null'], enum: ['a', null] },
      ids: { type: 'array', items: { type: 'integer' } },
      either: { type: ['array', 'null'], items: {}, anyOf: [{ minItems: 1 }, { type: 'null' }] },
    },
  };
  const before = structuredClone(schema);
  assert.deepEqual(oneTypeEach(schema), before);
  assert.deepEqual(schema, before);
  assert.equal(oneTypeEach(undefined), undefined);
});

test('a list that does not say what is in it may have anything', () => {
  assert.deepEqual(oneTypeEach({ type: 'array' }), { type: 'array', items: {} });
  assert.deepEqual(oneTypeEach({ type: 'object', properties: { value: { description: 'New value', type: ['string', 'array', 'null'] } } }), {
    type: 'object',
    properties: { value: { description: 'New value', anyOf: [{ type: 'string' }, { type: 'array', items: {} }, { type: 'null' }] } },
  });
  assert.deepEqual(oneTypeEach({ type: 'array', prefixItems: [{ type: 'string' }] }), { type: 'array', prefixItems: [{ type: 'string' }] });
});
