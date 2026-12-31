# Rosetta AI connectors (core)

`rosetta-studio.ai-connectors`

The core that AI connectors plug into, as Inlet's sources plug into Inlet. It adds one **AI connectors** page to Settings (under General), where each installed connector has a switch and its settings. A connector that is switched on is listed under **Settings → AI Settings → MCP Servers**; press **Connect** there to give its tools to the assistant.

- Keys and tokens go to Studio's keystore. The page can replace or remove them but never shows them. They are in the server entry only while the server starts.
- Some connectors sign in with your browser instead of a key. The core listens on this computer (`127.0.0.1`) only while you sign in, keeps the tokens in the keystore and renews them. **Sign out** deletes them here; to end the access at the other side too, remove Rosetta Studio there.
- A key for a hosted server is checked with that server before it is saved.
- Before a tool changes something, Studio asks in the chat, except in Autopilot. No answer counts as no.
- Other settings are kept in the extension's own folder.
- Switching the core off takes every connector's server away.

Install this first, then any connector, such as GitHub. How a connector is made is in [../README.md](../README.md).

## For connector authors

```js
const connectors = api.extensions.getExports('rosetta-studio.ai-connectors');
api.subscriptions.push(connectors.registerConnector(require('./connector.json'), { baseDir: __dirname }));
```

`registerConnector` checks the definition and names every problem; the same id cannot be registered twice. `apiVersion` is 7; 2 added `signIn`, 3 `signIn` with the user's own app, 4 `signInOptional` and servers of an app on this computer, 5 an address setting on this computer, 6 fixed choices that Gemini models refuse, and 7 programs on this computer that ask before a change.
