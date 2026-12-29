'use strict';
// For the repo's end-to-end check only (not shipped): what Rosetta Studio
// has in place when this sample pipeline runs. Inlet's core and its DuckDB
// source are activated against the same stand-in for Studio that Inlet's own
// tests use (real DuckDB through @duckdb/node-api, connections "shop" and
// "analytics"), and one Inlet connection is saved, as a user would in the
// Inlet screen. The bridge then exposes Inlet's pipelineActions, as Studio
// does for every active extension.
//
//   node scripts/pipelines.mjs run ... --bridge pipelines/inlet-sync/example/bridge-setup.cjs
const path = require('node:path');

module.exports = async ({ workspace, nodePath }) => {
  if (nodePath) process.env.INLET_DUCKDB_NODE_API = path.join(nodePath, '@duckdb', 'node-api');
  const repo = path.resolve(__dirname, '..', '..', '..');
  const { duckdbStudio, fakeApi } = require(path.join(repo, 'inlet', 'core', 'tests', 'support', 'studio'));
  const core = require(path.join(repo, 'inlet', 'core', 'main'));
  const sourceDuckdb = require(path.join(repo, 'inlet', 'source-duckdb', 'main'));

  const shop = path.join(workspace, 'shop.duckdb');
  const analytics = path.join(workspace, 'analytics.duckdb');
  const kit = duckdbStudio([
    { id: 'shop', type: 'duckdb', name: 'Shop', database_path: shop, schema: 'main' },
    { id: 'analytics', type: 'duckdb', name: 'Analytics', database_path: analytics, schema: 'main' },
  ]);
  if (!kit) throw new Error('@duckdb/node-api not found: pass --node-path');
  const csv = path.join(workspace, 'data', 'orders.csv').replace(/'/g, "''");
  const made = await kit.run(shop, `CREATE OR REPLACE TABLE orders AS SELECT * FROM read_csv('${csv}', header = true)`);
  if (!made.success) throw new Error(made.error);
  await kit.run(analytics, 'SELECT 1');

  const api = fakeApi({ studio: kit.studio });
  const inlet = core.activate(api);
  const sourceApi = fakeApi({ studio: kit.studio });
  sourceApi.exportsById.set('rosetta-studio.inlet', inlet);
  sourceDuckdb.activate(sourceApi);

  const catalog = await api.invoke('inlet:discover', 'source-duckdb', { database_path: shop });
  const orders = catalog.streams.find((s) => s.name === 'orders');
  await api.invoke('inlet:save', {
    name: 'Shop to analytics',
    source: { type: 'source-duckdb', config: { database_path: shop } },
    destination: { type: 'studio-connection', config: { connection_id: 'analytics', schema: 'raw' } },
    catalog: { streams: [{ stream: orders, syncMode: 'full_refresh', destinationSyncMode: 'overwrite', cursorField: [], primaryKey: [] }] },
  });
  console.log('bridge setup: Inlet connection "Shop to analytics" saved (shop.duckdb -> analytics.duckdb, schema raw)');
  return { 'rosetta-studio.inlet': inlet.pipelineActions };
};
