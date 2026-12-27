# Rosetta AI connectors (core)

`rosetta-studio.ai-connectors`

The core that AI connectors plug into, as Inlet's sources plug into Inlet. It adds one **AI connectors** page to Settings (under General), where each installed connector has a switch and its settings. A connector that is switched on is listed under **Settings → AI Settings → MCP Servers**; press **Connect** there to give its tools to the assistant.

- Keys and tokens go to Studio's keystore. The page can replace or remove them but never shows them. They are in the server entry only while the server starts.
- A key for a hosted server is checked with that server before it is saved.
- Before a hosted server's tool changes something, Studio asks in the chat, except in Autopilot. No answer counts as no.
- Other settings are kept in the extension's own folder.
- Switching the core off takes every connector's server away.

Install this first, then any connector, such as GitHub. How a connector is made is in [../README.md](../README.md).

## For connector authors

```js
const connectors = api.extensions.getExports('rosetta-studio.ai-connectors');
api.subscriptions.push(connectors.registerConnector(require('./connector.json'), { baseDir: __dirname }));
```

`registerConnector` checks the definition and names every problem; the same id cannot be registered twice. `apiVersion` is 1.
