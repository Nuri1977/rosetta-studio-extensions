'use strict';
// inlet.sync@v1: runs one saved Inlet connection through Studio's pipeline
// step bridge and prints its log. Exit 1 when the sync does not succeed.
const { callAction } = require('../../lib/bridge');

const INLET = 'rosetta-studio.inlet';

const main = async () => {
  const connection = (process.env.CONNECTION || '').trim();
  if (!connection) throw new Error('Give the Inlet connection to sync (its name or id)');
  console.log(`inlet.sync: syncing "${connection}"`);
  const result = await callAction(INLET, 'sync', { connection }, { onLog: (line) => console.log(`  ${line}`) });
  console.log(`inlet.sync: ${result.status}, ${result.recordsRead} records read, ${result.recordsCommitted} written to the destination`);
};

main().then(() => process.exit(0), (error) => {
  console.error(`inlet.sync: ${error.message}`);
  process.exit(1);
});
