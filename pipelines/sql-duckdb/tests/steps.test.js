'use strict';
// Runs the step scripts as the local runner does (form fields as env vars,
// the project folder as the working folder) on a real DuckDB file. Needs the
// DuckDB engine: STUDIO_NODE_PATH pointing at a folder that holds
// @duckdb/node-api, or the package where Node finds it; skipped otherwise.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { loadDriver } = require('../lib/duckdb');

let hasDriver = true;
try { loadDriver(); } catch { hasDriver = false; }
const skip = hasDriver ? false : 'the DuckDB engine (@duckdb/node-api) is not installed here';

const workspace = fs.mkdtempSync(path.join(os.tmpdir(), 'duckdb-steps-'));
fs.cpSync(path.join(__dirname, '..', 'example'), workspace, { recursive: true });

const step = (name, fields) => spawnSync(process.execPath, [path.join(__dirname, '..', 'steps', name, 'run.js')], {
  cwd: workspace,
  env: { ...process.env, ...Object.fromEntries(Object.entries(fields).map(([k, v]) => [k.toUpperCase(), String(v)])) },
  encoding: 'utf8',
});

test('sql step loads the sample and saves a result file', { skip }, () => {
  const load = step('sql', { database: 'w.duckdb', sql_file: 'sql/load.sql' });
  assert.equal(load.status, 0, load.stderr);
  const out = step('sql', { database: 'w.duckdb', sql: 'SELECT * FROM revenue_by_customer', output: 'out/r.csv' });
  assert.equal(out.status, 0, out.stderr);
  const csv = fs.readFileSync(path.join(workspace, 'out', 'r.csv'), 'utf8').trim().split('\n');
  assert.equal(csv[0], 'customer,orders,revenue');
  assert.equal(csv.length, 4);
  assert.match(csv[1], /^Cleo,1,230/);
});

test('sql step refuses a SQL file and SQL together', { skip }, () => {
  const r = step('sql', { database: 'w.duckdb', sql_file: 'sql/load.sql', sql: 'SELECT 1' });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /not both/);
});

test('check step passes, warns and fails', { skip }, () => {
  step('sql', { database: 'w.duckdb', sql_file: 'sql/load.sql' });
  const pass = step('check', { database: 'w.duckdb', check: 'unique', table: 'orders', column: 'order_id' });
  assert.equal(pass.status, 0, pass.stderr);
  assert.match(pass.stdout, /PASS/);
  const warn = step('check', { database: 'w.duckdb', check: 'accepted_values', table: 'orders', column: 'status', values: 'paid', on_fail: 'warn' });
  assert.equal(warn.status, 0);
  assert.match(warn.stdout, /WARN .*rows with other values/);
  const fail = step('check', { database: 'w.duckdb', check: 'row_count', table: 'orders', min_rows: 99 });
  assert.equal(fail.status, 1);
  assert.match(fail.stderr, /FAIL orders has at least 99 rows: 5 rows/);
  const custom = step('check', { database: 'w.duckdb', check: 'custom_sql', sql: 'SELECT * FROM orders WHERE amount < 0' });
  assert.equal(custom.status, 0, custom.stderr);
});
