# Rosetta AI connectors (core)

`rosetta-studio.ai-connectors`

The core that AI connectors plug into. It adds the **AI connectors** page to Settings (under General), where each installed connector has a switch, its settings and its status, and it adds each switched-on connector's MCP server to **Settings → AI Settings → MCP Servers** for the AI assistant.

- Secret settings (API keys, tokens) go to Studio's keystore. The page can replace a saved secret but never reads it back.
- Other settings are kept in the extension's own folder.
- A connector whose required settings are missing stays off and the page says what to fill in.
- Switching the core off takes every connector's server away.

Install this first, then the connectors that plug into it. A connector can also stand alone with its own page in Settings, as GitHub does. How a connector is made is in [../README.md](../README.md).

## For connector authors

```js
const connectors = api.extensions.getExports('rosetta-studio.ai-connectors');
api.subscriptions.push(connectors.registerConnector(definition, { baseDir: __dirname }));
```

`registerConnector` checks the definition and names every problem; the same id cannot be registered twice. `apiVersion` is 1.
