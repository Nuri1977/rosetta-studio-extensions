# Inlet source: Messente

Reads a [Messente](https://messente.com/) messaging account into a warehouse: the phonebook's contacts and groups, which contacts are in which group, and how many messages went to each country each day and what they cost.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Messente's API documentation, in the shape it documents. This source has **not been run against a real Messente account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-messente-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Messente**, and fill in the form.

## Signing in

**Basic auth** with the **API username and password** from the API Setup page of the Messente dashboard.

**Test source** lists the phonebook groups.

## Settings

| Field | Default | Notes |
|---|---|---|
| API username | required | The API username from the API Setup page of the Messente dashboard. |
| API password | required | Kept in Studio's keystore. The API password shown beside it. |
| Start date | none | The first day of statistics to read. Empty reads the last 30 days on the first sync. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `groups` | `id` |  | One row per phonebook group, with its contact count |
| `contacts` | `phone_number` |  | One row per phonebook contact |
| `group_members` | `group_id`, `phone_number` |  | One row per contact in each group |
| `daily_statistics` | `day`, `country` | `day` | One row per day and country: messages sent and their total price |

Daily statistics are asked for one day at a time from the saved day up to today, so a sync reads the last day again; the first sync reads the last 30 days unless a start date is set.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
