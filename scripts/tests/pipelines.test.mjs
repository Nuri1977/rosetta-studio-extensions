// The runner home that scripts/pipelines.mjs builds, the same way Studio does.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildRunnerHome, readPipelineExtension, pipelineFolders } from '../pipelines.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'pipelines-test-'));

const fakeRunnerHome = () => {
  const dir = tmp();
  fs.mkdirSync(path.join(dir, 'plugins'));
  fs.writeFileSync(path.join(dir, 'plugins', 'dbt_v1.sh'), '#!/bin/bash\n');
  fs.writeFileSync(path.join(dir, 'plugins.json'), JSON.stringify([{ name: 'dbt@v1', script: 'dbt_v1.sh', label: 'dbt' }]));
  return dir;
};

test('every pipeline extension in the repo is valid', () => {
  const folders = pipelineFolders();
  assert.ok(folders.length > 0);
  for (const folder of folders) assert.deepEqual(readPipelineExtension(folder).problems, [], folder);
});

test('the merged home keeps the runner plugins and adds wrapped, local-only steps', () => {
  const out = path.join(tmp(), 'home');
  const ext = readPipelineExtension(pipelineFolders().find((f) => f.endsWith('sql-duckdb')));
  const { manifest, skipped } = buildRunnerHome({ runnerHome: fakeRunnerHome(), extensions: [ext], out });
  assert.deepEqual(skipped, []);
  assert.equal(manifest[0].name, 'dbt@v1');
  const sql = manifest.find((p) => p.name === 'duckdb.sql@v1');
  assert.equal(sql.script, 'ext_duckdb.sql_v1.sh');
  assert.equal(sql.localOnly, true);
  assert.equal(sql.extension.id, 'rosetta-studio.pipeline-sql-duckdb');
  assert.equal(sql.entry, undefined);
  const wrapper = fs.readFileSync(path.join(out, 'plugins', sql.script), 'utf8');
  assert.match(wrapper, /STUDIO_NODE/);
  assert.ok(wrapper.includes(path.join(ext.folder, 'steps', 'sql', 'run.js')));
  assert.ok(fs.existsSync(path.join(out, 'plugins', 'ext_duckdb.sql_v1.bat')));
  assert.ok(fs.existsSync(path.join(out, 'plugins', 'dbt_v1.sh')));
});

test('a clashing step or prefix is skipped, not overwritten', () => {
  const ext = readPipelineExtension(pipelineFolders().find((f) => f.endsWith('sql-duckdb')));
  const twin = { ...ext, id: 'someone.else' };
  const clash = { ...ext, id: 'x.y', prefix: 'dbt', steps: [{ name: 'dbt@v1', entry: 'main.js', label: 'x' }] };
  const { manifest, skipped } = buildRunnerHome({ runnerHome: fakeRunnerHome(), extensions: [ext, twin, clash], out: path.join(tmp(), 'home') });
  assert.equal(manifest.filter((p) => p.name === 'duckdb.sql@v1').length, 1);
  assert.equal(manifest.filter((p) => p.name === 'dbt@v1').length, 1);
  assert.equal(skipped.length, 2);
});
