# Inlet source: European Parliament Open Data

Reads the current Members of the [European Parliament](https://www.europarl.europa.eu/) with their country and political group, and the meetings and plenary documents of the years you pick, into a warehouse, through the [European Parliament Open Data API](https://data.europarl.europa.eu/en/developer-corner/opendata-api).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from European Parliament's API documentation, in the shape it documents. This source has **not been run against a real European Parliament account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-europarl-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → European Parliament Open Data**, and fill in the form.

## Signing in

The Open Data API needs no account or key. List the **Years** of meetings and plenary documents, like 2025,2026, or leave it empty for this year.

**Test source** reads one meeting of the first year.

## Settings

| Field | Default | Notes |
|---|---|---|
| Years | none | Years of meetings and plenary documents separated by commas, like 2025,2026. Empty reads this year. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `meps` | `id` |  | The current Members: id, name, sort name, country they represent and political group |
| `meetings` | `id` |  | Meetings of each year you pick: id, kind (like a plenary sitting), label, day, start and end time |
| `plenary_documents` | `id` |  | Plenary documents of each year you pick: id, label, document type, title (English, else French) and date |

Everything is read whole on each sync, 50 a request. Labels and titles come in English where the API has them, else in French.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
