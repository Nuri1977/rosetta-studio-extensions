# Inlet source: BrowserStack

Reads the projects, builds and test sessions of a [BrowserStack](https://www.browserstack.com/) Automate account into a warehouse, through its Automate REST API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from BrowserStack's API documentation, in the shape it documents. This source has **not been run against a real BrowserStack account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-browserstack-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → BrowserStack**, and fill in the form.

## Signing in

**Username** and **Access key**: in BrowserStack, **Account → Settings** (or the **Access key** panel in Automate). They are sent as basic auth.

**Test source** reads the account's Automate plan. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Username | required | Your BrowserStack username: Account → Settings, or the Access key panel in Automate. |
| Access key | required | Kept in Studio's keystore. Your BrowserStack access key, from the same place. Sent with the username as basic auth. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `projects` | `id` |  | Automate projects |
| `builds` | `hashed_id` |  | Every build, with its status and length |
| `sessions` | `hashed_id` |  | Every test session in each build, with browser, device and result |

Everything is read whole each sync, sessions one build at a time. BrowserStack keeps sessions for a limited time, so older builds may list none.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
