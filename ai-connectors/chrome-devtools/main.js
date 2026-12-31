'use strict';
// Main half of the Chrome DevTools connector for Rosetta AI connectors. The connector
// is a definition (connector.json) that the core runs; the core
// (rosetta-studio.ai-connectors) must be installed and switched on first.

exports.activate = (api) => {
  const connectors = api.extensions.getExports('rosetta-studio.ai-connectors');
  if (!connectors || typeof connectors.registerConnector !== 'function') {
    throw new Error('Rosetta AI connectors (rosetta-studio.ai-connectors) is not running. Install it and switch it on, then switch this extension on again.');
  }
  if (!(connectors.apiVersion >= 7)) throw new Error('Chrome DevTools needs Rosetta AI connectors 0.7.0 or newer. Update it, then switch this extension on again.');
  api.subscriptions.push(connectors.registerConnector(require('./connector.json'), { baseDir: __dirname, extensionId: 'rosetta-studio.chrome-devtools' }));
};

exports.deactivate = () => {};
