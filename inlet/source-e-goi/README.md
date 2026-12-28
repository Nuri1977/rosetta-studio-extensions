# Inlet source: E-goi

Reads an [E-goi](https://www.e-goi.com/) multichannel marketing account into a warehouse: the lists, every contact in them with consent and channel status, the campaigns on every channel and the tags.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from E-goi's API documentation, in the shape it documents. This source has **not been run against a real E-goi account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-e-goi-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → E-goi**, and fill in the form.

## Signing in

An **API key** sent in the Apikey header. Find it in E-goi under Account → Integrations → API key (APIv3).

**Test source** reads one list.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. An E-goi API key: Account → Integrations → API key (APIv3). |
| Start date | none | Campaigns last changed before this time are not read. Empty reads them all. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `lists` | `list_id` |  | One row per list |
| `contacts` | `list_id`, `contact_id` |  | One row per contact in each list, with custom fields in extra as JSON |
| `campaigns` | `campaign_hash` | `updated` | One row per campaign on any channel (email, SMS, push and more) |
| `tags` | `tag_id` |  | One row per tag |

Campaigns are read with updated_min set to the saved cursor, so a sync reads only campaigns changed since the last one. E-goi gives times without a time zone; they are kept as if they were UTC.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
