# Inlet source: Breeze ChMS

Reads the people, tags, events, funds and contributions of a [Breeze](https://www.breezechms.com/) church management database into a warehouse, through its API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Breeze's API documentation, in the shape it documents. This source has **not been run against a real Breeze account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-breeze-chms-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Breeze ChMS**, and fill in the form.

## Signing in

**Subdomain and API key**: an administrator finds the key under **Extensions → API** in Breeze. It is sent in the `Api-Key` header to your subdomain.

**Test source** lists the tags. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Subdomain | required | The first part of your Breeze address: acme for acme.breezechms.com. |
| API key | required | Kept in Studio's keystore. Your API key: Extensions → API in Breeze (an administrator can see it). |
| Start date | none | Read events and contributions from this day (YYYY-MM-DD). Empty for one year back. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `people` | `id` |  | Everyone in the database, with their profile fields as JSON |
| `tags` | `id` |  | Tags |
| `events` | `id` |  | Calendar events from the start date |
| `funds` | `id` |  | Giving funds |
| `contributions` | `payment_id` |  | Contributions from the start date, with the funds they went to |

People are read 500 at a time. Events and contributions are read in 90-day windows from the start date to today. Every stream is read whole each sync; pick full refresh with overwrite, or append with dedupe on the key.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
