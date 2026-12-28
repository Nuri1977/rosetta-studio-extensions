# Inlet source: CBS Statistics Netherlands

Reads the catalog of StatLine tables of [CBS](https://www.cbs.nl/), Statistics Netherlands, the data properties (dimensions and topics) of the tables you pick and every row of those tables, into a warehouse, through the open [CBS OData API](https://www.cbs.nl/en-gb/our-services/open-data).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from CBS's API documentation, in the shape it documents. This source has **not been run against a real CBS account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-cbs-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → CBS Statistics Netherlands**, and fill in the form.

## Signing in

CBS open data needs no account or key. List the **Tables** to read by their ids, like 83625NED, and pick a **Catalog language**. The data is free to use with credit to CBS (CC BY 4.0).

**Test source** reads the first table's description.

## Settings

| Field | Default | Notes |
|---|---|---|
| Tables | required | StatLine table ids separated by commas, like 83625NED or 82235ENG, as the table's page on opendata.cbs.nl shows them. They pick the data properties and rows to read. |
| Catalog language | `all` | Which tables the catalog lists: all of them, only the Dutch ones or only the English ones. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `tables` | `identifier` |  | Every StatLine table: id, title, summary, language, period, frequency, status, row count and when it was changed (as CBS gives it, Dutch time) |
| `data_properties` | `table_id`, `key` |  | The dimensions and topics of each table you pick: key, kind, title, description, data type, unit and decimals |
| `observations` | `table_id`, `id` |  | Every row of each table you pick: the row id, the period, and all its dimensions and figures in one JSON column |

Everything is read whole on each sync, 10,000 rows a request. Each table has its own columns, so the rows keep their figures in one JSON column named by the table's data properties.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
