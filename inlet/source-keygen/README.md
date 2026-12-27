# Inlet source: Keygen

Reads the products, policies, licenses, machines and users of a [Keygen](https://keygen.sh) software licensing account into a warehouse, through its JSON:API (`https://api.keygen.sh/v1/accounts/<account>`), on Keygen Cloud or your own Keygen server.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Keygen's API documentation, in the shape it documents. This source has **not been run against a real Keygen account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-keygen-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Keygen**, and fill in the form.

## Signing in

1. **Account ID**: in Keygen, **Settings → Account ID**, a UUID (your account's slug works too).
2. **API token**: **Settings → Tokens → New token**, an admin or read-only token for the whole account; a product token reads only that product's records. It is sent as a bearer token.
3. **API address**: leave `https://api.keygen.sh` for Keygen Cloud, or give your own server's address.

**Test source** names the token's user or product. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Account ID | required | In Keygen, Settings → Account ID (a UUID), or your account's slug. |
| API token | required | Kept in Studio's keystore. An admin or read-only token: Settings → Tokens → New token. A product token reads that product only. |
| API address | `https://api.keygen.sh` | https://api.keygen.sh for Keygen Cloud, or the address of your own Keygen server. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `products` | `id` |  |  |
| `policies` | `id` |  |  |
| `licenses` | `id` |  | With the license key, status and its product, policy and owner |
| `machines` | `id` |  | Activated machines, with their license |
| `users` | `id` |  |  |

Every stream is read whole each time, 100 a page. License keys are secrets for your customers; keep the warehouse table private, or leave the `key` column out.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
