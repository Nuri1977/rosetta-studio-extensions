'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { splitStatements, tableName, columnName, outputFormat } = require('../lib/sql');
const { buildCheck } = require('../lib/checks');
const { field, listField, numberField } = require('../lib/env');

test('splitStatements keeps semicolons inside strings, identifiers and comments', () => {
  const script = `-- a comment; still a comment
CREATE TABLE "a;b" (x VARCHAR);
INSERT INTO "a;b" VALUES ('it''s; fine');
/* block; comment */ SELECT $$x;y$$ AS v;
;`;
  const out = splitStatements(script);
  assert.equal(out.length, 3);
  assert.match(out[1], /'it''s; fine'/);
  assert.match(out[2], /\$\$x;y\$\$/);
});

test('splitStatements drops comment-only parts', () => {
  assert.deepEqual(splitStatements('-- nothing\n;  /* x */ ;'), []);
});

test('names are quoted and checked', () => {
  assert.equal(tableName('main.orders'), '"main"."orders"');
  assert.equal(columnName('order_id'), '"order_id"');
  assert.throws(() => tableName('orders; DROP TABLE x'));
  assert.throws(() => columnName('a b'));
});

test('outputFormat follows the file extension', () => {
  assert.equal(outputFormat('out/x.parquet'), 'PARQUET');
  assert.equal(outputFormat('x.CSV'), 'CSV, HEADER');
  assert.equal(outputFormat('x.json'), 'JSON');
  assert.throws(() => outputFormat('x.xlsx'));
});

test('buildCheck makes one query per check type', () => {
  for (const check of ['row_count', 'not_null', 'unique', 'accepted_values', 'freshness', 'custom_sql']) {
    const built = buildCheck({ check, table: 'orders', column: 'status', values: ['paid'], sql: 'SELECT 1;' });
    assert.match(built.sql, /AS failing/);
    assert.ok(built.describe);
  }
  assert.throws(() => buildCheck({ check: 'accepted_values', table: 'orders', column: 'status', values: [] }));
  assert.throws(() => buildCheck({ check: 'nope' }));
});

test('form fields arrive as upper-cased environment variables', () => {
  const env = { SQL_FILE: 'a.sql', EMPTY: ' ', VALUES: 'a, b,,c', MIN_ROWS: '3' };
  assert.equal(field('sql_file', env), 'a.sql');
  assert.equal(field('empty', env), undefined);
  assert.deepEqual(listField('values', env), ['a', 'b', 'c']);
  assert.equal(numberField('min_rows', 1, env), 3);
  assert.equal(numberField('missing', 7, env), 7);
});
