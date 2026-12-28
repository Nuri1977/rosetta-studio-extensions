# Inlet source: Benchmark Email

Reads a [Benchmark Email](https://www.benchmarkemail.com/) account into a warehouse: the contact lists, every contact in them, and the emails (campaigns) with their status.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Benchmark Email's API documentation, in the shape it documents. This source has **not been run against a real Benchmark Email account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-benchmark-email-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Benchmark Email**, and fill in the form.

## Signing in

An **API key** sent in the AuthToken header. Find it in Benchmark Email under Integrations → API Key.

**Test source** reads one contact list.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. A Benchmark Email API key: Integrations → API Key (sent as the AuthToken header). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `lists` | `id` |  | One row per contact list |
| `contacts` | `list_id`, `id` |  | One row per contact in each list, with custom fields as JSON |
| `emails` | `id` |  | One row per email (campaign) |

Dates are kept as the text Benchmark Email sends, since its answers carry no time zone. Every sync reads everything again, 100 per page.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
