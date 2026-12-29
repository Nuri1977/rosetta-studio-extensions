'use strict';
// pipelineActions.sync: what the inlet.sync@v1 pipeline step runs through
// Studio's pipeline step bridge. A real sync into DuckDB (skipped without
// @duckdb/node-api; set INLET_DUCKDB_NODE_API as for the other tests).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { Source, Stream } = require('../lib/kit');
const core = require('../main');
const { duckdbStudio, fakeApi } = require('./support/studio');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'inlet-pipeline-'));
const warehouse = path.join(dir, 'warehouse.duckdb');
const kit = duckdbStudio([{ id: 'wh', type: 'duckdb', name: 'Warehouse', database_path: warehouse, schema: 'main' }]);
const skip = kit ? false : 'set INLET_DUCKDB_NODE_API to a folder with @duckdb/node-api';

class RowsStream extends Stream {
  constructor() {
    super({ name: 'items', jsonSchema: { type: 'object', properties: { id: { type: 'integer' }, v: { type: 'integer' } } }, primaryKey: 'id', cursorField: ['v'] });
  }

  async *readRecords({ streamState }) {
    const from = streamState ? streamState.v : 0;
    for (const row of [{ id: 1, v: 1 }, { id: 2, v: 2 }, { id: 3, v: 3 }]) if (row.v > from) yield row;
  }
}

class RowsSource extends Source {
  constructor() {
    super({ type: 'source-rows', displayName: 'Rows' });
  }

  spec() {
    return { connectionSpecification: { type: 'object', properties: {} } };
  }

  async checkConnection() {
    return [true];
  }

  async streams() {
    return [new RowsStream()];
  }
}

test('pipelineActions.sync runs a saved connection by name, streams its log and resolves to the job', { skip }, async () => {
  await kit.run(warehouse, 'SELECT 1');
  const api = fakeApi({ studio: kit.studio });
  const inlet = core.activate(api);
  inlet.registerSource(new RowsSource());
  const catalog = await api.invoke('inlet:discover', 'source-rows', {});
  const saved = await api.invoke('inlet:save', {
    name: 'Rows to warehouse',
    source: { type: 'source-rows', config: {} },
    destination: { type: 'studio-connection', config: { connection_id: 'wh', schema: 'raw' } },
    catalog: { streams: [{ stream: catalog.streams[0], syncMode: 'incremental', destinationSyncMode: 'append_dedup', cursorField: ['v'], primaryKey: [['id']] }] },
  });

  const lines = [];
  const first = await inlet.pipelineActions.sync({ connection: 'Rows to warehouse' }, { log: (line) => lines.push(line) });
  assert.equal(first.status, 'succeeded');
  assert.equal(first.recordsCommitted, 3);
  assert.equal(first.connectionId, saved.id);
  assert.ok(lines.some((l) => /Sync started \(pipeline\)/.test(l)), lines.join('\n'));
  const rows = await kit.run(warehouse, 'SELECT count(*)::INTEGER AS n FROM raw.items');
  assert.equal(rows.data[0].n, 3);

  // By id, incremental from the saved state: nothing new.
  const second = await inlet.pipelineActions.sync({ connection: saved.id });
  assert.equal(second.recordsCommitted, 0);
  const jobs = await api.invoke('inlet:jobs', saved.id);
  assert.ok(jobs.every((j) => j.trigger === 'pipeline'));
  api.dispose();
});

test('pipelineActions.sync refuses an unknown or missing connection', { skip }, async () => {
  const api = fakeApi({ studio: kit.studio });
  const inlet = core.activate(api);
  await assert.rejects(inlet.pipelineActions.sync({}), /Give the Inlet connection/);
  await assert.rejects(inlet.pipelineActions.sync({ connection: 'nope' }), /No Inlet connection "nope"/);
  api.dispose();
});
