# Inlet source: Bloomerang

Reads the constituents, transactions, funds, campaigns, appeals and interactions of a [Bloomerang](https://bloomerang.co/) donor database into a warehouse, through its REST API v2.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Bloomerang's API documentation, in the shape it documents. This source has **not been run against a real Bloomerang account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-bloomerang-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Bloomerang**, and fill in the form.

## Signing in

**Private API key**: in Bloomerang, an administrator opens **Settings → Integrations → API Keys** and makes a private key. It is sent in the `X-API-KEY` header.

**Test source** counts the funds. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Private API key | required | Kept in Studio's keystore. A private API key: Settings → Integrations → API Keys in Bloomerang (an administrator makes it). |
| Start date | none | Read constituents and interactions changed since this day, and transactions dated from it (YYYY-MM-DD). Empty for all of them. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `constituents` | `id` | `last_modified_date` | People and organizations, with their main email, phone and address |
| `transactions` | `id` | `date` | Donations, pledge payments and other transactions, with their designations |
| `funds` | `id` |  | The funds gifts go to |
| `campaigns` | `id` |  | Campaigns with their goals and dates |
| `appeals` | `id` |  | Appeals |
| `interactions` | `id` | `last_modified_date` | Calls, emails, meetings and other touches with constituents |

Constituents and interactions are read from the start date or the last saved change (`lastModified`); transactions from the last saved date (`minDate`). Funds, campaigns and appeals are read whole each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
