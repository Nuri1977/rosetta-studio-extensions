# Inlet source: Stamped

Reads the product reviews and questions of a [Stamped](https://stamped.io/) store into a warehouse, through its API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Stamped's API documentation, in the shape it documents. This source has **not been run against a real Stamped account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-stamped-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Stamped**, and fill in the form.

## Signing in

**API keys**: in Stamped, **Settings → API Keys** shows the store hash, the public key and the private key. They are sent with basic sign-in (public key as user, private key as password), as Stamped asks.

**Test source** reads one review. The private key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Store hash | required | The store hash: in Stamped, Settings → API Keys. |
| Public API key | required | The public API key from the same page. |
| Private API key | required | Kept in Studio's keystore. The private API key from the same page. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `reviews` | `id` |  | One row per product review, with the product, the rating (1 to 5), the state (published or not), votes and the store's reply |
| `questions` | `id` |  | One row per product question, with the store's answer |

Both streams are read whole on every sync, 100 a page.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
